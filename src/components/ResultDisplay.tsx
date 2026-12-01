import { useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/CopyButton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { speakJapanese } from "@/lib/tts";
import { splitOkurigana, type WordInfo } from "@/lib/japanese";
import { cn } from "@/lib/utils";

interface ResultDisplayProps {
  words: WordInfo[];
  fontSize: number;
  showFurigana: boolean;
  showRomaji: boolean;
  selectedIndex: number | null;
  onWordClick: (word: WordInfo, index: number, rect: DOMRect) => void;
}

/** 单个单词卡片：假名标注（ruby）+ 单词 + 罗马音 */
function WordCard({
  word,
  fontSize,
  showFurigana,
  showRomaji,
  selected,
  onClick,
}: {
  word: WordInfo;
  fontSize: number;
  showFurigana: boolean;
  showRomaji: boolean;
  selected: boolean;
  onClick: (rect: DOMRect) => void;
}) {
  const { furigana, okurigana } = splitOkurigana(word);
  const annotate = showFurigana && furigana;

  return (
    <button
      className={cn("word-card", selected && "selected")}
      onClick={(e) => onClick(e.currentTarget.getBoundingClientRect())}
    >
      {/* 主文本：含汉字且开启假名标注时用 ruby 排版 */}
      <span className="font-medium leading-snug" style={{ fontSize }}>
        {annotate ? (
          okurigana ? (
            <>
              <ruby>
                {word.text.charAt(0)}
                <rt>{furigana}</rt>
              </ruby>
              {okurigana}
            </>
          ) : (
            <ruby>
              {word.text}
              <rt>{furigana}</rt>
            </ruby>
          )
        ) : (
          word.text
        )}
      </span>
      {/* 罗马音 */}
      {showRomaji && (
        <span className="romaji-text">{word.romaji || "\u00a0"}</span>
      )}
    </button>
  );
}

/** 日文翻译结果：虚线容器 + 单词卡片 */
export function ResultDisplay({
  words,
  fontSize,
  showFurigana,
  showRomaji,
  selectedIndex,
  onWordClick,
}: ResultDisplayProps) {
  const fullText = words.map((w) => w.text).join("");
  const [playing, setPlaying] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => stopRef.current?.();
  }, []);

  const handlePlay = () => {
    if (playing) {
      stopRef.current?.();
      stopRef.current = null;
      setPlaying(false);
      return;
    }
    if (!fullText) return;
    setPlaying(true);
    stopRef.current = speakJapanese(fullText, () => setPlaying(false));
  };

  return (
    <div className="jp-display-container">
      {/* 右上角操作：朗读全文 / 复制全部 */}
      <div className="absolute right-3 top-2 z-10 flex gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              aria-label="播放读音"
              onClick={handlePlay}
              className={cn("h-8 w-8", playing && "text-primary")}
            >
              <Volume2 className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{playing ? "停止播放" : "播放读音"}</TooltipContent>
        </Tooltip>
        <CopyButton text={fullText} className="bg-background shadow-sm" />
      </div>

      {/* 单词卡片 */}
      <div className="flex flex-wrap items-end justify-center gap-x-1 gap-y-3 py-2">
        {words.map((word, i) =>
          word.isPunctuation ? (
            <span
              key={i}
              className="select-none leading-snug text-muted-foreground"
              style={{ fontSize: fontSize * 0.8 }}
            >
              {word.text}
            </span>
          ) : (
            <WordCard
              key={i}
              word={word}
              fontSize={fontSize}
              showFurigana={showFurigana}
              showRomaji={showRomaji}
              selected={selectedIndex === i}
              onClick={(rect) => onWordClick(word, i, rect)}
            />
          ),
        )}
      </div>
    </div>
  );
}
