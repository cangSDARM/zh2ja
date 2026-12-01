/**
 * 日语分析：kuromoji 分词 + 假名标注 + 罗马音转换
 *
 * - 分词/读音：@patdx/kuromoji（IPADIC 词典，从 CDN 按需下载，浏览器 HTTP 缓存）
 * - 假名/罗马音：wanakana（本地转换，Hepburn 式）
 * - kuromoji 初始化失败时回退到 Intl.Segmenter（无读音，仅分词）
 */
import * as kuromoji from "@patdx/kuromoji";
import type { IpadicFeatures, LoaderConfig } from "@patdx/kuromoji";
import { toHiragana, toRomaji } from "wanakana";

/* ---------------------------------- 类型 ---------------------------------- */

export interface KanjiReading {
  kanji: string;
  reading: string;
}

export interface WordInfo {
  text: string;
  /** 是否包含汉字 */
  isKanjiWord: boolean;
  /** 是否为标点符号 */
  isPunctuation: boolean;
  /** 整词平假名读音（无法获取时为空串） */
  reading: string;
  /** Hepburn 罗马音 */
  romaji: string;
  /** 逐字对齐（汉字→对应假名），供“汉字”标签页使用 */
  kanjis: KanjiReading[];
  /** 品詞 */
  pos?: string;
  /** 品詞詳細1 */
  posDetail1?: string;
  /** 品詞詳細2 */
  posDetail2?: string;
  /** 基本形（辞书形） */
  basicForm?: string;
  /** 活用型 */
  conjugatedType?: string;
  /** 活用形 */
  conjugatedForm?: string;
  /** 発音（片假名） */
  pronunciation?: string;
}

export type StatusCallback = (message: string) => void;

/* -------------------------------- 正则工具 -------------------------------- */

const KANJI_RE = /[\u4e00-\u9faf\u3400-\u4dbf]/;
const PUNCTUATION_RE = /^[。、！？…―「」『』（）［］【】〈〉《》〔〕・〜\s]+$/;

export function hasKanji(text: string): boolean {
  return KANJI_RE.test(text);
}

export function isPunctuation(text: string): boolean {
  return !text.trim() || PUNCTUATION_RE.test(text);
}

/* ------------------------------ 分词引擎初始化 ------------------------------ */

type Tokenizer = Awaited<ReturnType<kuromoji.TokenizerBuilder["build"]>>;

/** IPADIC 词典（未压缩版，CDN 传输时由 HTTP 压缩） */
const DICT_BASE = "https://cdn.jsdelivr.net/npm/@aiktb/kuromoji@1.0.2/dict/";
const DICT_FALLBACK = "https://unpkg.com/@aiktb/kuromoji@1.0.2/dict/";

async function fetchDictFile(file: string): Promise<ArrayBuffer> {
  let lastError: unknown = null;
  for (const base of [DICT_BASE, DICT_FALLBACK]) {
    try {
      const res = await fetch(base + file);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.arrayBuffer();
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("词典下载失败");
}

const dictLoader: LoaderConfig = {
  // 库内部请求的文件名以 .dat.gz 结尾，CDN 上存放的是解压后的 .dat
  loadArrayBuffer: (path: string) => fetchDictFile(path.replace(/\.gz$/, "")),
};

let tokenizerPromise: Promise<Tokenizer> | null = null;

function getTokenizer(onStatus?: StatusCallback): Promise<Tokenizer> {
  if (!tokenizerPromise) {
    onStatus?.("正在下载词典文件...");
    tokenizerPromise = new kuromoji.TokenizerBuilder({ loader: dictLoader })
      .build()
      .then((t) => {
        onStatus?.("分词引擎初始化完成");
        return t;
      });
    // 失败后允许重试
    tokenizerPromise.catch(() => {
      tokenizerPromise = null;
    });
  }
  return tokenizerPromise;
}

/* -------------------------------- LRU 缓存 -------------------------------- */

const CACHE_MAX = 500;
const wordCache = new Map<string, WordInfo>();

function cacheGet(key: string): WordInfo | undefined {
  const v = wordCache.get(key);
  if (v) {
    // 刷新插入顺序
    wordCache.delete(key);
    wordCache.set(key, v);
  }
  return v;
}

function cacheSet(key: string, value: WordInfo) {
  if (wordCache.size >= CACHE_MAX) {
    const oldest = wordCache.keys().next().value;
    if (oldest !== undefined) wordCache.delete(oldest);
  }
  wordCache.set(key, value);
}

/* -------------------------------- 单词信息 -------------------------------- */

/** 逐字对齐：词与读音按字符拆分，长度一致时一一对应（与原站逻辑一致） */
function alignKanji(word: string, reading: string): KanjiReading[] {
  if (!hasKanji(word)) return [];
  const chars = [...word];
  const kanas = [...reading];
  if (reading && chars.length === kanas.length) {
    return chars.map((c, i) => ({
      kanji: c,
      reading: hasKanji(c) ? kanas[i] : c,
    }));
  }
  // 长度不一致：每个汉字标注整词读音
  return chars.map((c) => ({
    kanji: c,
    reading: hasKanji(c) ? reading : c,
  }));
}

function pickToken(tokens: IpadicFeatures[], word: string): IpadicFeatures | null {
  if (tokens.length === 0) return null;
  if (tokens.length === 1) return tokens[0];
  return tokens.find((t) => t.surface_form === word) ?? tokens[0];
}

async function resolveWordInfo(word: string): Promise<WordInfo> {
  const cached = cacheGet(word);
  if (cached) return cached;

  let info: WordInfo;

  if (isPunctuation(word)) {
    info = { text: word, isKanjiWord: false, isPunctuation: true, reading: "", romaji: "", kanjis: [] };
  } else {
    const tokenizer = await getTokenizer();
    const token = pickToken(tokenizer.tokenize(word), word);
    const kanjiWord = hasKanji(word);

    // IPADIC 的 reading 为片假名；未知词为 undefined 或 "*"
    let reading = "";
    if (token?.reading && token.reading !== "*") {
      reading = toHiragana(token.reading);
    } else if (!kanjiWord) {
      // 纯假名词：自身即读音（片假名转平假名）
      reading = toHiragana(word);
    }

    info = {
      text: word,
      isKanjiWord: kanjiWord,
      isPunctuation: false,
      reading,
      romaji: reading ? toRomaji(reading) : "",
      kanjis: alignKanji(word, reading),
      pos: token?.pos,
      posDetail1: token?.pos_detail_1,
      posDetail2: token?.pos_detail_2,
      basicForm: token?.basic_form,
      conjugatedType: token?.conjugated_type,
      conjugatedForm: token?.conjugated_form,
      pronunciation:
        token?.pronunciation && token.pronunciation !== "*"
          ? token.pronunciation
          : undefined,
    };
  }

  cacheSet(word, info);
  return info;
}

/* -------------------------------- 整句分析 -------------------------------- */

/** Intl.Segmenter 兜底分词（kuromoji 不可用时） */
function fallbackSegment(text: string): string[] {
  const seg = new Intl.Segmenter("ja", { granularity: "word" });
  const result: string[] = [];
  for (const s of seg.segment(text)) {
    if (s.segment.trim()) result.push(s.segment);
  }
  return result;
}

/**
 * 分析日文文本：分词 + 每个词的读音/罗马音/词性。
 * onStatus 回调用于展示进度（下载词典/分词/获取读音）。
 */
export async function analyzeJapanese(
  text: string,
  onStatus?: StatusCallback,
): Promise<WordInfo[]> {
  if (!text.trim()) return [];

  let surfaces: string[];
  let hasDictionary = true;
  try {
    const tokenizer = await getTokenizer(onStatus);
    onStatus?.("正在进行分词分析...");
    surfaces = tokenizer.tokenize(text).map((t) => t.surface_form);
  } catch (e) {
    console.error("kuromoji 初始化失败，回退到 Intl.Segmenter:", e);
    hasDictionary = false;
    surfaces = fallbackSegment(text);
  }

  onStatus?.("正在获取读音和罗马音...");
  return Promise.all(
    surfaces.map(async (word): Promise<WordInfo> => {
      if (!hasDictionary) {
        // 无词典：纯假名词仍可给出罗马音
        const kanjiWord = hasKanji(word);
        const punct = isPunctuation(word);
        const reading = !punct && !kanjiWord ? toHiragana(word) : "";
        return {
          text: word,
          isKanjiWord: kanjiWord,
          isPunctuation: punct,
          reading,
          romaji: reading ? toRomaji(reading) : "",
          kanjis: alignKanji(word, reading),
        };
      }
      try {
        return await resolveWordInfo(word);
      } catch (e) {
        console.error(`获取单词信息失败: "${word}"`, e);
        return { text: word, isKanjiWord: hasKanji(word), isPunctuation: false, reading: "", romaji: "", kanjis: [] };
      }
    }),
  );
}

/**
 * 计算单词的假名标注显示：
 * 单汉字 + 送り仮名的词（食べる、泳ぎ），假名只标注汉字部分，
 * 其余情况整词标注。
 */
export function splitOkurigana(word: WordInfo): { furigana: string; okurigana: string } {
  if (!word.reading || !word.isKanjiWord) return { furigana: "", okurigana: "" };
  const kanjiCount = (word.text.match(new RegExp(KANJI_RE.source, "g")) || []).length;
  if (kanjiCount === 1 && word.text.length > 1) {
    const tail = word.text.slice(1);
    if (word.reading.length > tail.length && word.reading.endsWith(tail)) {
      return {
        furigana: word.reading.slice(0, word.reading.length - tail.length),
        okurigana: tail,
      };
    }
  }
  return { furigana: word.reading, okurigana: "" };
}
