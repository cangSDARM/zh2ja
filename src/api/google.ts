/**
 * Google 翻译 API（免费端点，与 Chrome 翻译扩展同源）
 *
 * - 文本翻译: clients5.google.com/translate_a/t (client=dict-chrome-ex)
 * - 语音朗读: translate.google.com/translate_tts (client=tw-ob)
 *
 * 端点不允许浏览器跨域 fetch，开发环境通过 vite.config.ts 中的代理访问。
 */

const TRANSLATE_URL = "/google-api/translate_a/t";
const TTS_URL = "/google-tts";

/** Google TTS 单次请求的最大字符数 */
const TTS_MAX_LENGTH = 200;

export interface TranslateOptions {
  /** 源语言，默认中文简体 */
  from?: string;
  /** 目标语言，默认日语 */
  to?: string;
}

/**
 * 调用 Google 翻译，将文本从中文翻译为日文。
 * 保留原文中的换行。
 */
export async function translateText(
  text: string,
  options: TranslateOptions = {},
): Promise<string> {
  const { from = "zh-CN", to = "ja" } = options;
  if (!text.trim()) return "";

  const params = new URLSearchParams({
    client: "dict-chrome-ex",
    sl: from,
    tl: to,
    q: text,
  });

  const res = await fetch(`${TRANSLATE_URL}?${params.toString()}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`翻译请求失败 (HTTP ${res.status})`);
  }

  const data: unknown = await res.json();
  return parseTranslateResponse(data);
}

/** 响应格式: ["译文"]，长文本可能拆成多段，拼接还原 */
function parseTranslateResponse(data: unknown): string {
  if (Array.isArray(data)) {
    const parts = data.filter((item): item is string => typeof item === "string");
    if (parts.length > 0) return parts.join("");
  }
  throw new Error("无效的翻译响应格式");
}

/**
 * 构造 Google TTS 音频地址（日语音频）。
 * 文本过长时按标点切分为多段，返回多个地址依次播放。
 */
export function getTtsUrls(text: string, lang = "ja"): string[] {
  const chunks = splitForTts(text.trim());
  return chunks.map((chunk) => {
    const params = new URLSearchParams({
      ie: "UTF-8",
      client: "tw-ob",
      tl: lang,
      q: chunk,
    });
    return `${TTS_URL}?${params.toString()}`;
  });
}

/** 按 TTS 长度限制切分文本，优先在句读点断开 */
function splitForTts(text: string): string[] {
  if (!text) return [];
  if (text.length <= TTS_MAX_LENGTH) return [text];

  const chunks: string[] = [];
  let rest = text;
  while (rest.length > TTS_MAX_LENGTH) {
    const slice = rest.slice(0, TTS_MAX_LENGTH);
    const breakAt = Math.max(
      slice.lastIndexOf("。"),
      slice.lastIndexOf("、"),
      slice.lastIndexOf("\n"),
      slice.lastIndexOf(" "),
    );
    const cut = breakAt > TTS_MAX_LENGTH / 2 ? breakAt + 1 : TTS_MAX_LENGTH;
    chunks.push(rest.slice(0, cut));
    rest = rest.slice(cut);
  }
  if (rest) chunks.push(rest);
  return chunks;
}

/** 依次播放一组音频地址，返回停止函数 */
export function playTts(urls: string[], onEnded?: () => void): () => void {
  let index = 0;
  let stopped = false;
  let audio: HTMLAudioElement | null = null;

  const playNext = () => {
    if (stopped || index >= urls.length) {
      if (!stopped) onEnded?.();
      return;
    }
    audio = new Audio(urls[index++]);
    audio.onended = playNext;
    audio.onerror = () => {
      if (!stopped) {
        stopped = true;
        onEnded?.();
      }
    };
    void audio.play().catch(() => {
      stopped = true;
      onEnded?.();
    });
  };
  playNext();

  return () => {
    stopped = true;
    audio?.pause();
    audio = null;
  };
}
