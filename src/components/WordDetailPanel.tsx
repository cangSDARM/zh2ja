import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Volume2,
  X,
} from "lucide-react";

import { CopyButton } from "@/components/CopyButton";
import { speakJapanese } from "@/lib/tts";
import { getConjugations } from "@/lib/conjugate";
import type { WordInfo } from "@/lib/japanese";
import { cn } from "@/lib/utils";

interface WordDetailPanelProps {
  word: WordInfo | null;
  /** 被点击单词的位置（用于卡片定位） */
  anchor: DOMRect | null;
  onClose: () => void;
}

const CARD_W = 360;
const CARD_H = 500;
const MARGIN = 20;

/** 计算卡片初始位置（优先结果区右侧，其次左侧，最后居中；与原站一致） */
function calcPosition(anchor: DOMRect | null): { x: number; y: number } {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const container = document
    .querySelector(".jp-display-container")
    ?.getBoundingClientRect();
  let x: number;
  if (container && vw - container.right >= CARD_W + MARGIN) {
    x = container.right + MARGIN;
  } else if (container && container.left >= CARD_W + MARGIN) {
    x = container.left - CARD_W - MARGIN;
  } else {
    x = vw - CARD_W - MARGIN;
  }
  let y = anchor ? anchor.top : vh / 2 - CARD_H / 2;
  y = Math.max(MARGIN, Math.min(y, vh - CARD_H - MARGIN));
  return { x, y };
}

function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const check = () => setMobile(window.innerWidth <= 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  return mobile;
}

/** 信息行（值为空时不渲染，与原站一致） */
function InfoRow({ label, value }: { label: string; value?: string }) {
  if (!value || value === "*") return null;
  return (
    <div className="info-row">
      <span className="info-label">{label}</span>
      <span className="info-value">{value}</span>
    </div>
  );
}

/** 单词详情浮动卡片：基本 / 变形 / 汉字 / 词典 */
export function WordDetailPanel({
  word,
  anchor,
  onClose,
}: WordDetailPanelProps) {
  const isMobile = useIsMobile();
  const [tabIndex, setTabIndex] = useState(0);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [playing, setPlaying] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{
    startX: number;
    startY: number;
    baseX: number;
    baseY: number;
  } | null>(null);
  const hasDragged = useRef(false);

  const conjugations = useMemo(
    () => (word ? getConjugations(word) : []),
    [word],
  );

  /* 位置：新选词且未拖动过时重新计算 */
  useEffect(() => {
    if (word && !isMobile && !hasDragged.current) {
      setPos(calcPosition(anchor));
    }
  }, [word, anchor, isMobile]);

  /* 换词时重置状态 */
  useEffect(() => {
    setTabIndex(0);
    deckRef.current?.scrollTo({ left: 0 });
    setPlaying(false);
    stopRef.current?.();
    stopRef.current = null;
  }, [word]);

  /* 关闭时重置拖动标记 */
  useEffect(() => {
    if (!word) hasDragged.current = false;
  }, [word]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => () => stopRef.current?.(), []);

  /* 拖拽（仅 PC，按在头部区域） */
  const onDragStart = useCallback(
    (e: React.PointerEvent) => {
      if (isMobile || !pos) return;
      if ((e.target as HTMLElement).closest("button, a")) return;
      dragState.current = {
        startX: e.clientX,
        startY: e.clientY,
        baseX: pos.x,
        baseY: pos.y,
      };
      const onMove = (ev: PointerEvent) => {
        const d = dragState.current;
        if (!d) return;
        hasDragged.current = true;
        setPos({
          x: Math.max(
            0,
            Math.min(
              d.baseX + ev.clientX - d.startX,
              window.innerWidth - CARD_W,
            ),
          ),
          y: Math.max(
            0,
            Math.min(d.baseY + ev.clientY - d.startY, window.innerHeight - 80),
          ),
        });
      };
      const onUp = () => {
        dragState.current = null;
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    },
    [isMobile, pos],
  );

  if (!word) return null;

  const handlePlay = () => {
    if (playing) {
      stopRef.current?.();
      stopRef.current = null;
      setPlaying(false);
      return;
    }
    setPlaying(true);
    stopRef.current = speakJapanese(word.text, () => setPlaying(false));
  };

  /* 标签页 */
  const tabs: { id: string; title: string; content: React.ReactNode }[] = [];
  tabs.push({
    id: "basic",
    title: "基本",
    content: (
      <div className="slide-content">
        <div className="info-grid">
          <InfoRow label="原形" value={word.text} />
          <InfoRow label="読み" value={word.reading} />
          <InfoRow label="発音" value={word.pronunciation} />
          <InfoRow label="ローマ字" value={word.romaji} />
          <InfoRow label="品詞" value={word.pos} />
          <InfoRow label="品詞詳細1" value={word.posDetail1} />
          <InfoRow label="品詞詳細2" value={word.posDetail2} />
          <InfoRow label="基本形" value={word.basicForm} />
          <InfoRow label="活用型" value={word.conjugatedType} />
          <InfoRow label="活用形" value={word.conjugatedForm} />
        </div>
        <a
          href={`https://jisho.org/search/${word.text}`}
          target="_blank"
          rel="noreferrer"
          className="dict-link"
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          <span className="truncate">https://jisho.org/search/{word.text}</span>
        </a>
      </div>
    ),
  });
  if (conjugations.length > 0) {
    tabs.push({
      id: "conjugations",
      title: "变形",
      content: (
        <div className="slide-content">
          <h3 className="section-title">Conjugations</h3>
          <div className="conjugations-grid">
            {conjugations.map((c) => (
              <div key={c.form} className="conjugation-cell">
                <span className="conjugation-form">{c.form}</span>
                <span className="conjugation-value">{c.value}</span>
              </div>
            ))}
          </div>
        </div>
      ),
    });
  }
  if (word.isKanjiWord && word.kanjis.length > 0) {
    tabs.push({
      id: "kanji",
      title: "汉字",
      content: (
        <div className="slide-content">
          <h3 className="section-title">Kanji</h3>
          <div className="kanji-grid">
            {word.kanjis.map((k, i) => (
              <div key={i} className="kanji-cell">
                <span className="kanji-char">{k.kanji}</span>
                <span className="kanji-reading">{k.reading}</span>
              </div>
            ))}
          </div>
        </div>
      ),
    });
  }

  const scrollToTab = (i: number) => {
    const deck = deckRef.current;
    if (deck) deck.scrollTo({ left: deck.clientWidth * i, behavior: "smooth" });
  };
  const onDeckScroll = () => {
    const deck = deckRef.current;
    if (deck) setTabIndex(Math.round(deck.scrollLeft / deck.clientWidth));
  };

  return (
    <div
      className={cn(
        "word-detail-popover fixed z-50",
        isMobile && "inset-x-0 bottom-0",
      )}
      style={!isMobile && pos ? { left: pos.x, top: pos.y } : undefined}
    >
      <div
        className="details-card"
        onPointerDown={onDragStart}
        style={isMobile ? undefined : { width: CARD_W }}
      >
        {/* 移动端拖动把手 */}
        {isMobile && <div className="sheet-handle" />}

        <button className="close-button" onClick={onClose} aria-label="关闭">
          <X className="h-4 w-4" />
        </button>

        {/* 头部：单词 + 操作 + 罗马音 */}
        <div className="details-header">
          <div className="flex items-center justify-center gap-2">
            <span className="details-title">{word.text}</span>
            <span className="flex shrink-0 gap-1">
              <button
                aria-label="播放读音"
                onClick={handlePlay}
                className={cn("header-icon-btn", playing && "text-primary")}
              >
                <Volume2 className="h-4 w-4" />
              </button>
              <CopyButton
                text={word.text}
                className="header-icon-btn border-none shadow-none"
                size={16}
              />
            </span>
          </div>
          {word.romaji && <div className="details-subtitle">{word.romaji}</div>}
        </div>

        {/* 标签页 */}
        <div className="tabs-container">
          {tabs.map((t, i) => (
            <button
              key={t.id}
              className={cn("tab-button", i === tabIndex && "active")}
              onClick={() => scrollToTab(i)}
            >
              {t.title}
            </button>
          ))}
        </div>

        {/* 轮播内容 */}
        <div className="deck-wrapper">
          <button
            className={cn("nav-arrow left", tabIndex === 0 && "disabled")}
            onClick={() => scrollToTab(tabIndex - 1)}
            disabled={tabIndex === 0}
            aria-label="上一个"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="deck-container" ref={deckRef} onScroll={onDeckScroll}>
            {tabs.map((t) => (
              <div key={t.id} className="deck-slide">
                {t.content}
              </div>
            ))}
          </div>
          <button
            className={cn(
              "nav-arrow right",
              tabIndex === tabs.length - 1 && "disabled",
            )}
            onClick={() => scrollToTab(tabIndex + 1)}
            disabled={tabIndex === tabs.length - 1}
            aria-label="下一个"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
