/**
 * 日语变形引擎：根据 kuromoji 的词形信息生成常用变形
 * 覆盖：五段/一段/サ変/カ変动词、い形容词
 */
import type { WordInfo } from "./japanese";

export interface Conjugation {
  form: string;
  value: string;
}

type VerbClass = "godan" | "ichidan" | "suru" | "kuru";

/** 五段动词词尾变化表 */
const GODAN: Record<string, { i: string; a: string; e: string; o: string; te: string }> = {
  う: { i: "い", a: "わ", e: "え", o: "お", te: "って" },
  く: { i: "き", a: "か", e: "け", o: "こ", te: "いて" },
  ぐ: { i: "ぎ", a: "が", e: "げ", o: "ご", te: "いで" },
  す: { i: "し", a: "さ", e: "せ", o: "そ", te: "して" },
  つ: { i: "ち", a: "た", e: "て", o: "と", te: "って" },
  ぬ: { i: "に", a: "な", e: "ね", o: "の", te: "んで" },
  ぶ: { i: "び", a: "ば", e: "べ", o: "ぼ", te: "んで" },
  む: { i: "み", a: "ま", e: "め", o: "も", te: "んで" },
  る: { i: "り", a: "ら", e: "れ", o: "ろ", te: "って" },
};

function classifyVerb(basic: string, conjugatedType?: string): VerbClass {
  if (conjugatedType?.startsWith("サ変") || basic === "する" || basic.endsWith("する"))
    return "suru";
  if (conjugatedType?.startsWith("カ変") || basic === "来る" || basic === "くる")
    return "kuru";
  if (conjugatedType?.startsWith("一段")) return "ichidan";
  return "godan";
}

function verbForms(basic: string, cls: VerbClass): Conjugation[] {
  let masu: string, te: string, nai: string, potential: string, volitional: string,
    conditional: string, imperative: string, passive: string, causative: string;

  if (cls === "suru") {
    const p = basic.endsWith("する") ? basic.slice(0, -2) : "";
    masu = `${p}します`; te = `${p}して`; nai = `${p}しない`;
    potential = `${p}できる`; volitional = `${p}しよう`; conditional = `${p}すれば`;
    imperative = `${p}しろ`; passive = `${p}される`; causative = `${p}させる`;
  } else if (cls === "kuru") {
    masu = "きます"; te = "きて"; nai = "こない";
    potential = "こられる"; volitional = "こよう"; conditional = "くれば";
    imperative = "こい"; passive = "こられる"; causative = "こさせる";
  } else if (cls === "ichidan") {
    const s = basic.slice(0, -1);
    masu = `${s}ます`; te = `${s}て`; nai = `${s}ない`;
    potential = `${s}られる`; volitional = `${s}よう`; conditional = `${s}れば`;
    imperative = `${s}ろ`; passive = `${s}られる`; causative = `${s}させる`;
  } else {
    const end = basic.slice(-1);
    const g = GODAN[end];
    if (!g) return [];
    const s = basic.slice(0, -1);
    masu = `${s}${g.i}ます`;
    // 行く 的て形是特例（行って）
    te = basic === "行く" ? "行って" : `${s}${g.te}`;
    // ある 的否定是特例（ない）
    nai = basic === "ある" ? "ない" : `${s}${g.a}ない`;
    potential = `${s}${g.e}る`; volitional = `${s}${g.o}う`; conditional = `${s}${g.e}ば`;
    imperative = `${s}${g.e}`; passive = `${s}${g.a}れる`; causative = `${s}${g.a}せる`;
  }

  const ta = te.endsWith("で") ? `${te.slice(0, -1)}だ` : `${te.slice(0, -1)}た`;
  const naiStem = nai.endsWith("ない") ? nai.slice(0, -2) : nai;

  return [
    { form: "辞书形", value: basic },
    { form: "ます形", value: masu },
    { form: "て形", value: te },
    { form: "た形", value: ta },
    { form: "否定形", value: nai },
    { form: "否定过去形", value: `${naiStem}なかった` },
    { form: "条件形", value: conditional },
    { form: "たら形", value: `${ta}ら` },
    { form: "たり形", value: `${ta}り` },
    { form: "可能形", value: potential },
    { form: "意志形", value: volitional },
    { form: "命令形", value: imperative },
    { form: "被动形", value: passive },
    { form: "使役形", value: causative },
    { form: "进行形", value: `${te}いる` },
    { form: "完了形", value: `${te}しまう` },
    { form: "愿望形", value: `${masu.slice(0, -2)}たい` },
  ];
}

function adjectiveForms(basic: string): Conjugation[] {
  if (!basic.endsWith("い")) return [];
  // いい → よ 系（かっこいい → かっこよ…）
  const stem = basic.endsWith("いい")
    ? `${basic.slice(0, -2)}よ`
    : basic.slice(0, -1);
  return [
    { form: "辞书形", value: basic },
    { form: "否定形", value: `${stem}くない` },
    { form: "过去形", value: `${stem}かった` },
    { form: "否定过去形", value: `${stem}くなかった` },
    { form: "て形", value: `${stem}くて` },
    { form: "副词形", value: `${stem}く` },
    { form: "条件形", value: `${stem}ければ` },
    { form: "たら形", value: `${stem}かったら` },
    { form: "名词形", value: `${stem}さ` },
    { form: "そう形", value: `${stem}そう` },
  ];
}

/** 生成单词的变形列表（不可变形时返回空数组） */
export function getConjugations(
  word: Pick<WordInfo, "basicForm" | "pos" | "conjugatedType">,
): Conjugation[] {
  const basic = word.basicForm;
  if (!basic || basic === "*") return [];
  try {
    if (word.pos === "動詞") {
      return verbForms(basic, classifyVerb(basic, word.conjugatedType));
    }
    if (word.pos === "形容詞") {
      return adjectiveForms(basic);
    }
  } catch (e) {
    console.error("获取变形信息时出错:", e);
  }
  return [];
}
