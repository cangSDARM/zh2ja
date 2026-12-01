import { useCallback, useEffect, useState } from "react";

import { Toolbar } from "@/components/Toolbar";
import { ResultDisplay } from "@/components/ResultDisplay";
import { WordDetailPanel } from "@/components/WordDetailPanel";
import { GojuonDialog } from "@/components/GojuonDialog";
import { SettingsDialog } from "@/components/SettingsDialog";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/textarea";
import { translateText } from "@/api/google";
import { analyzeJapanese, type WordInfo } from "@/lib/japanese";
import { useSettings } from "@/hooks/use-settings";

/** 简转繁转换器（opencc-js 按需懒加载） */
let toTraditional: ((text: string) => string) | null = null;
async function convertTraditional(text: string): Promise<string> {
  if (!toTraditional) {
    const OpenCC = await import("opencc-js");
    toTraditional = OpenCC.Converter({ from: "cn", to: "tw" });
  }
  return toTraditional(text);
}

function App() {
  const { settings } = useSettings();

  const [input, setInput] = useState("");
  const [translating, setTranslating] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [words, setWords] = useState<WordInfo[]>([]);
  const [original, setOriginal] = useState("");
  const [traditional, setTraditional] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);
  const [showGojuon, setShowGojuon] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // 开启“显示繁体中文”时，若已有原文则补转换（仅标注模式下原文是日语，不转换）
  useEffect(() => {
    if (
      settings.showTraditional &&
      !settings.annotateOnly &&
      original &&
      !traditional
    ) {
      convertTraditional(original)
        .then(setTraditional)
        .catch((e) => console.error("繁体转换失败:", e));
    }
  }, [settings.showTraditional, settings.annotateOnly, original, traditional]);

  const handleTranslate = useCallback(async () => {
    const text = input.trim();
    if (!text || translating) return;

    setTranslating(true);
    setError(null);
    setSelected(null);
    setWords([]);
    setOriginal(text);
    setTraditional("");

    try {
      let japanese: string;
      if (settings.annotateOnly) {
        // 仅标注模式：输入即日语，跳过翻译
        japanese = text;
      } else {
        setStatus("正在翻译中文...");
        japanese = await translateText(text);
      }
      const infos = await analyzeJapanese(japanese, setStatus);
      setWords(infos);
    } catch (e) {
      console.error("Translation error:", e);
      setError(e instanceof Error ? e.message : "翻译过程中出现错误");
    } finally {
      setTranslating(false);
      setStatus("");
    }
  }, [input, translating, settings.annotateOnly]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // 回车翻译，Shift+回车换行；输入法组合中不触发
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void handleTranslate();
    }
  };

  const selectedWord = selected !== null ? (words[selected] ?? null) : null;

  // 开启“显示繁体中文”时，原文直接替换为繁体（本地 opencc-js 转换，不经过翻译服务）
  const showTraditionalText = settings.showTraditional && !!traditional;
  const displayOriginal = showTraditionalText ? traditional : original;

  return (
    <div className="min-h-screen">
      <Toolbar
        onShowGojuon={() => setShowGojuon(true)}
        onShowSettings={() => setShowSettings(true)}
      />

      <main className="mx-auto w-full max-w-3xl px-4 pb-40 pt-24">
        <h1 className="mb-2 text-center text-3xl font-bold">
          {settings.annotateOnly ? "日语注音" : "中日文翻译"}
        </h1>
        <p className="mb-8 text-center text-sm text-muted-foreground">
          {settings.annotateOnly
            ? "输入日语，直接显示假名和罗马音标注"
            : "输入中文，自动翻译为日语并显示假名和罗马音"}
        </p>

        {/* 输入区 */}
        <div className="mb-6">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              settings.annotateOnly
                ? "请输入日语文本，按回车标注..."
                : "请输入中文文本，按回车翻译..."
            }
            className="min-h-[4em] resize-y bg-card text-base"
            disabled={translating}
          />
        </div>

        {/* 进度 */}
        {translating && (
          <div className="mb-6 space-y-2">
            <div className="relative h-1 overflow-hidden rounded-full bg-secondary">
              <div className="progress-indeterminate" />
            </div>
            <p className="text-center text-sm text-muted-foreground">
              {status || "正在翻译中文..."}
            </p>
          </div>
        )}

        {/* 错误提示 */}
        {error && (
          <div className="mb-6 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            翻译失败：{error}
          </div>
        )}

        {/* 翻译结果 */}
        {words.length > 0 && (
          <div className="space-y-6">
            <ResultDisplay
              words={words}
              fontSize={settings.fontSize}
              showFurigana={settings.showFurigana}
              showRomaji={settings.showRomaji}
              selectedIndex={selected}
              onWordClick={(_, i, rect) => {
                setAnchorRect(rect);
                setSelected((prev) => (prev === i ? null : i));
              }}
            />

            {/* 原文（开启繁体时替换为繁体显示） */}
            <div className="rounded-lg border bg-card p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">
                  {showTraditionalText ? "原文（繁体）" : "原文"}
                </span>
                <CopyButton
                  text={displayOriginal}
                  className="h-7 w-7"
                  size={14}
                />
              </div>
              <p className="whitespace-pre-wrap text-base">{displayOriginal}</p>
            </div>
          </div>
        )}
      </main>

      <WordDetailPanel
        word={selectedWord}
        anchor={anchorRect}
        onClose={() => setSelected(null)}
      />

      <GojuonDialog open={showGojuon} onOpenChange={setShowGojuon} />
      <SettingsDialog open={showSettings} onOpenChange={setShowSettings} />
    </div>
  );
}

export default App;
