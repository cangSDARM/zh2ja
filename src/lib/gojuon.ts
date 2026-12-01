/** 五十音图数据（结构与原站一致：按“行 period”分组，格内平/片/罗马音） */

export type KanaType = "seion" | "dakuon" | "handakuon" | "yoon";

export interface KanaEntry {
  hiragana: string;
  katakana: string;
  romaji: string;
  type: KanaType;
  /** 行：1-10 清音（あ行~わ行），11-12 拗音 */
  period: number;
}

const k = (
  hiragana: string,
  katakana: string,
  romaji: string,
  type: KanaType,
  period: number,
): KanaEntry => ({ hiragana, katakana, romaji, type, period });

export const kanaList: KanaEntry[] = [
  // 1 あ行
  k("あ", "ア", "a", "seion", 1),
  k("い", "イ", "i", "seion", 1),
  k("う", "ウ", "u", "seion", 1),
  k("え", "エ", "e", "seion", 1),
  k("お", "オ", "o", "seion", 1),
  // 2 か行 / が行
  k("か", "カ", "ka", "seion", 2),
  k("き", "キ", "ki", "seion", 2),
  k("く", "ク", "ku", "seion", 2),
  k("け", "ケ", "ke", "seion", 2),
  k("こ", "コ", "ko", "seion", 2),
  k("が", "ガ", "ga", "dakuon", 2),
  k("ぎ", "ギ", "gi", "dakuon", 2),
  k("ぐ", "グ", "gu", "dakuon", 2),
  k("げ", "ゲ", "ge", "dakuon", 2),
  k("ご", "ゴ", "go", "dakuon", 2),
  // 3 さ行 / ざ行
  k("さ", "サ", "sa", "seion", 3),
  k("し", "シ", "shi", "seion", 3),
  k("す", "ス", "su", "seion", 3),
  k("せ", "セ", "se", "seion", 3),
  k("そ", "ソ", "so", "seion", 3),
  k("ざ", "ザ", "za", "dakuon", 3),
  k("じ", "ジ", "ji", "dakuon", 3),
  k("ず", "ズ", "zu", "dakuon", 3),
  k("ぜ", "ゼ", "ze", "dakuon", 3),
  k("ぞ", "ゾ", "zo", "dakuon", 3),
  // 4 た行 / だ行
  k("た", "タ", "ta", "seion", 4),
  k("ち", "チ", "chi", "seion", 4),
  k("つ", "ツ", "tsu", "seion", 4),
  k("て", "テ", "te", "seion", 4),
  k("と", "ト", "to", "seion", 4),
  k("だ", "ダ", "da", "dakuon", 4),
  k("ぢ", "ヂ", "ji", "dakuon", 4),
  k("づ", "ヅ", "zu", "dakuon", 4),
  k("で", "デ", "de", "dakuon", 4),
  k("ど", "ド", "do", "dakuon", 4),
  // 5 な行
  k("な", "ナ", "na", "seion", 5),
  k("に", "ニ", "ni", "seion", 5),
  k("ぬ", "ヌ", "nu", "seion", 5),
  k("ね", "ネ", "ne", "seion", 5),
  k("の", "ノ", "no", "seion", 5),
  // 6 は行 / ば行 / ぱ行
  k("は", "ハ", "ha", "seion", 6),
  k("ひ", "ヒ", "hi", "seion", 6),
  k("ふ", "フ", "fu", "seion", 6),
  k("へ", "ヘ", "he", "seion", 6),
  k("ほ", "ホ", "ho", "seion", 6),
  k("ば", "バ", "ba", "dakuon", 6),
  k("び", "ビ", "bi", "dakuon", 6),
  k("ぶ", "ブ", "bu", "dakuon", 6),
  k("べ", "ベ", "be", "dakuon", 6),
  k("ぼ", "ボ", "bo", "dakuon", 6),
  k("ぱ", "パ", "pa", "handakuon", 6),
  k("ぴ", "ピ", "pi", "handakuon", 6),
  k("ぷ", "プ", "pu", "handakuon", 6),
  k("ぺ", "ペ", "pe", "handakuon", 6),
  k("ぽ", "ポ", "po", "handakuon", 6),
  // 7 ま行
  k("ま", "マ", "ma", "seion", 7),
  k("み", "ミ", "mi", "seion", 7),
  k("む", "ム", "mu", "seion", 7),
  k("め", "メ", "me", "seion", 7),
  k("も", "モ", "mo", "seion", 7),
  // 8 や行（い段/え段为空位）
  k("や", "ヤ", "ya", "seion", 8),
  k("ゆ", "ユ", "yu", "seion", 8),
  k("よ", "ヨ", "yo", "seion", 8),
  // 9 ら行
  k("ら", "ラ", "ra", "seion", 9),
  k("り", "リ", "ri", "seion", 9),
  k("る", "ル", "ru", "seion", 9),
  k("れ", "レ", "re", "seion", 9),
  k("ろ", "ロ", "ro", "seion", 9),
  // 10 わ行（わ を ん）
  k("わ", "ワ", "wa", "seion", 10),
  k("を", "ヲ", "wo", "seion", 10),
  k("ん", "ン", "n", "seion", 10),
  // 11 拗音 (1)
  k("きゃ", "キャ", "kya", "yoon", 11),
  k("きゅ", "キュ", "kyu", "yoon", 11),
  k("きょ", "キョ", "kyo", "yoon", 11),
  k("しゃ", "シャ", "sha", "yoon", 11),
  k("しゅ", "シュ", "shu", "yoon", 11),
  k("しょ", "ショ", "sho", "yoon", 11),
  k("ちゃ", "チャ", "cha", "yoon", 11),
  k("ちゅ", "チュ", "chu", "yoon", 11),
  k("ちょ", "チョ", "cho", "yoon", 11),
  k("ぎゃ", "ギャ", "gya", "yoon", 11),
  k("ぎゅ", "ギュ", "gyu", "yoon", 11),
  k("ぎょ", "ギョ", "gyo", "yoon", 11),
  // 12 拗音 (2)
  k("にゃ", "ニャ", "nya", "yoon", 12),
  k("にゅ", "ニュ", "nyu", "yoon", 12),
  k("にょ", "ニョ", "nyo", "yoon", 12),
  k("ひゃ", "ヒャ", "hya", "yoon", 12),
  k("ひゅ", "ヒュ", "hyu", "yoon", 12),
  k("ひょ", "ヒョ", "hyo", "yoon", 12),
  k("みゃ", "ミャ", "mya", "yoon", 12),
  k("みゅ", "ミュ", "myu", "yoon", 12),
  k("みょ", "ミョ", "myo", "yoon", 12),
  k("りゃ", "リャ", "rya", "yoon", 12),
  k("りゅ", "リュ", "ryu", "yoon", 12),
  k("りょ", "リョ", "ryo", "yoon", 12),
  k("びゃ", "ビャ", "bya", "yoon", 12),
  k("びゅ", "ビュ", "byu", "yoon", 12),
  k("びょ", "ビョ", "byo", "yoon", 12),
  k("ぴゃ", "ピャ", "pya", "yoon", 12),
  k("ぴゅ", "ピュ", "pyu", "yoon", 12),
  k("ぴょ", "ピョ", "pyo", "yoon", 12),
];

/** 各周期内格子的“段”位置（あ段=0 … お段=4），用于带空位的网格 */
const VOWEL_ORDER = ["a", "i", "u", "e", "o"];

function cellColumn(entry: KanaEntry): number {
  // 拗音：ゃ/ゅ/ょ → 0/1/2
  if (entry.type === "yoon") {
    const last = entry.romaji.slice(-1);
    return last === "a" ? 0 : last === "u" ? 1 : 2;
  }
  // わ行特殊位置（与原站一致：わ あ段、を う段、ん お段）
  if (entry.romaji === "wo") return 2;
  if (entry.romaji === "n") return 4;
  const vowel = entry.romaji.slice(-1);
  const idx = VOWEL_ORDER.indexOf(vowel);
  return idx >= 0 ? idx : 0;
}

export interface KanaSubgroup {
  title?: string;
  cells: (KanaEntry | null)[];
  columns: number;
}

export interface KanaGroup {
  title: string;
  subgroups: KanaSubgroup[];
}

export type GojuonTab = "seion" | "dakuon" | "yoon";

const SEION_TITLES: Record<number, string> = {
  1: "あ行", 2: "か行", 3: "さ行", 4: "た行", 5: "な行",
  6: "は行", 7: "ま行", 8: "や行", 9: "ら行", 10: "わ行",
};

const DAKUON_TITLES: Record<number, string> = {
  2: "が行", 3: "ざ行", 4: "だ行", 6: "ば行 / ぱ行",
};

/** 按标签页构造分组（每格带空位，5 列或拗音 3 列） */
export function buildGroups(tab: GojuonTab): KanaGroup[] {
  const inTab = (e: KanaEntry) =>
    tab === "seion"
      ? e.type === "seion" && e.period <= 10
      : tab === "dakuon"
        ? e.type === "dakuon" || e.type === "handakuon"
        : e.type === "yoon";

  const periods = Array.from(new Set(kanaList.filter(inTab).map((e) => e.period))).sort(
    (a, b) => a - b,
  );

  return periods.map((period) => {
    const entries = kanaList.filter((e) => inTab(e) && e.period === period);

    if (tab === "yoon") {
      // 拗音：每组按行（きゃ行…）拆成 3 列小行
      const rows: (KanaEntry | null)[][] = [];
      for (let i = 0; i < entries.length; i += 3) {
        rows.push(entries.slice(i, i + 3));
      }
      return {
        title: period === 11 ? "拗音 (1)" : "拗音 (2)",
        subgroups: rows.map((cells) => ({ cells, columns: 3 })),
      };
    }

    if (tab === "dakuon" && period === 6) {
      // ば行 / ぱ行：拆「浊音」「半浊音」两个子组
      const make = (type: KanaType, title: string): KanaSubgroup => {
        const cells: (KanaEntry | null)[] = [null, null, null, null, null];
        entries.filter((e) => e.type === type).forEach((e) => {
          cells[cellColumn(e)] = e;
        });
        return { title, cells, columns: 5 };
      };
      return {
        title: DAKUON_TITLES[period],
        subgroups: [make("dakuon", "浊音"), make("handakuon", "半浊音")],
      };
    }

    const cells: (KanaEntry | null)[] = [null, null, null, null, null];
    entries.forEach((e) => {
      cells[cellColumn(e)] = e;
    });
    const title =
      tab === "seion" ? SEION_TITLES[period] : DAKUON_TITLES[period];
    return { title, subgroups: [{ cells, columns: 5 }] };
  });
}

export const KANA_TYPE_LABEL: Record<KanaType, string> = {
  seion: "清音",
  dakuon: "浊音",
  handakuon: "半浊音",
  yoon: "拗音",
};

/** 笔顺 GIF（引用原站静态资源） */
export function strokeGifUrl(entry: KanaEntry, script: "hiragana" | "katakana"): string {
  const prefix = script === "katakana" ? "pian" : "ping";
  return `https://zh2ja.whoops.space/gif/${prefix}_gif_${entry.romaji}.gif`;
}
