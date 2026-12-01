import { useEffect, useMemo, useRef, useState } from "react";
import { Volume2, X } from "lucide-react";

import { Switch } from "@/components/ui/switch";
import { speakJapanese } from "@/lib/tts";
import {
  buildGroups,
  strokeGifUrl,
  KANA_TYPE_LABEL,
  type GojuonTab,
  type KanaEntry,
} from "@/lib/gojuon";
import { cn } from "@/lib/utils";

interface GojuonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type DisplayMode = "both" | "hiragana" | "katakana";

const TABS: { id: GojuonTab; label: string }[] = [
  { id: "seion", label: "清音" },
  { id: "dakuon", label: "浊音/半浊音" },
  { id: "yoon", label: "拗音" },
];

/** 假名详情卡（侧栏/底部抽屉共用） */
function KanaCard({
  entry,
  displayMode,
  onClose,
}: {
  entry: KanaEntry;
  displayMode: DisplayMode;
  onClose: () => void;
}) {
  const [strokeError, setStrokeError] = useState(false);
  const [playing, setPlaying] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  // 当前显示的假名以哪种文字为主（both 模式主显平假名）
  const mainIsKatakana = displayMode === "katakana";
  const mainKana = displayMode === "katakana" ? entry.katakana : entry.hiragana;
  const otherKana =
    displayMode === "katakana" ? entry.hiragana : entry.katakana;
  const otherLabel = displayMode === "katakana" ? "平假名" : "片假名";

  useEffect(() => {
    setStrokeError(false);
    setPlaying(false);
    stopRef.current?.();
    stopRef.current = null;
  }, [entry]);
  useEffect(() => () => stopRef.current?.(), []);

  const handlePlay = () => {
    if (playing) {
      stopRef.current?.();
      stopRef.current = null;
      setPlaying(false);
      return;
    }
    setPlaying(true);
    stopRef.current = speakJapanese(entry.hiragana, () => setPlaying(false));
  };

  return (
    <div className="flex h-full flex-col items-center gap-5 overflow-y-auto px-6 py-8 text-center">
      <button
        aria-label="关闭"
        onClick={onClose}
        className="absolute right-3 top-3 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>

      {/* 大假名 + 罗马音 */}
      <div className="border-b pb-4">
        <div className="bg-gradient-to-br from-foreground to-muted-foreground bg-clip-text font-serif text-7xl font-black leading-tight text-transparent">
          {mainKana}
        </div>
        <div className="mt-1 text-lg font-medium uppercase tracking-widest text-muted-foreground">
          {entry.romaji}
        </div>
      </div>

      {/* 信息格 */}
      <div className="flex justify-center gap-8">
        <div className="flex flex-col items-center gap-1">
          <span className="font-serif text-lg font-semibold">
            {entry.romaji}
          </span>
          <span className="text-xs text-muted-foreground">罗马音</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="font-serif text-lg font-semibold">{otherKana}</span>
          <span className="text-xs text-muted-foreground">{otherLabel}</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="font-serif text-lg font-semibold">
            {KANA_TYPE_LABEL[entry.type]}
          </span>
          <span className="text-xs text-muted-foreground">类型</span>
        </div>
      </div>

      {/* 笔顺 */}
      <div className="flex w-full flex-col items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground">笔顺</span>
        {strokeError ? (
          <div className="flex h-32 items-center text-sm text-muted-foreground">
            无法加载笔顺
          </div>
        ) : (
          <img
            key={entry.romaji + displayMode}
            src={strokeGifUrl(entry, mainIsKatakana ? "katakana" : "hiragana")}
            alt={`${entry.hiragana}的笔顺`}
            className="h-32 rounded-lg bg-white object-contain p-1"
            onError={() => setStrokeError(true)}
          />
        )}
      </div>

      {/* 发音 */}
      <button
        onClick={handlePlay}
        className={cn(
          "flex items-center gap-2 rounded-full border px-5 py-2 text-sm font-medium transition-colors",
          playing
            ? "border-primary bg-accent text-primary"
            : "hover:border-primary hover:text-primary",
        )}
      >
        <Volume2 className="h-4 w-4" />
        {playing ? "播放中..." : "播放读音"}
      </button>
    </div>
  );
}

/** 五十音图（布局克隆自原站：大模态 + 分组网格 + 假名详情侧栏） */
export function GojuonDialog({ open, onOpenChange }: GojuonDialogProps) {
  const [tab, setTab] = useState<GojuonTab>("seion");
  const [showRomaji, setShowRomaji] = useState(true);
  const [displayMode, setDisplayMode] = useState<DisplayMode>("both");
  const [selected, setSelected] = useState<KanaEntry | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selected) setSelected(null);
        else onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, selected, onOpenChange]);

  const groups = useMemo(() => buildGroups(tab), [tab]);

  if (!open) return null;

  const close = () => onOpenChange(false);
  const handleKanaClick = (entry: KanaEntry) =>
    setSelected((prev) => (prev?.hiragana === entry.hiragana ? null : entry));

  const cellMain = (e: KanaEntry) =>
    displayMode === "katakana" ? e.katakana : e.hiragana;

  return (
    <>
      {/* 遮罩 */}
      <div
        className="fixed inset-0 z-[60] bg-black/20 backdrop-blur-sm animate-in fade-in-0"
        onClick={close}
      />

      {/* 模态 */}
      <div
        className={cn(
          "fixed z-[61] flex flex-col overflow-hidden border bg-background shadow-2xl",
          "max-md:inset-0",
          "md:left-1/2 md:top-1/2 md:h-[88vh] md:w-[92vw] md:max-w-[1100px] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl",
        )}
      >
        {/* 头部 */}
        <div className="flex flex-col gap-4 border-b bg-card/60 px-4 py-3 md:px-8 md:py-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold tracking-tight md:text-2xl">
              五十音図
            </h2>
            <div className="flex items-center gap-3 md:gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-muted-foreground">
                <Switch
                  checked={showRomaji}
                  onCheckedChange={setShowRomaji}
                  className="scale-[0.85]"
                />
                <span className="max-md:hidden">罗马音</span>
              </label>
              <select
                value={displayMode}
                onChange={(e) => setDisplayMode(e.target.value as DisplayMode)}
                className="h-9 cursor-pointer rounded-lg border bg-background px-2.5 text-sm font-medium outline-none transition-colors hover:bg-accent"
              >
                <option value="both">平/片</option>
                <option value="hiragana">平假名</option>
                <option value="katakana">片假名</option>
              </select>
              <button
                aria-label="关闭"
                onClick={close}
                className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* 标签页 */}
          <div className="flex w-fit gap-1.5 rounded-xl bg-muted p-1 max-md:w-full">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id);
                  setSelected(null);
                }}
                className={cn(
                  "rounded-lg px-5 py-1.5 text-sm font-semibold text-muted-foreground transition-all max-md:flex-1 max-md:px-0",
                  tab === t.id && "bg-background text-primary shadow-sm",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* 内容区 */}
        <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8 md:py-8">
          <div className="mx-auto grid max-w-[56em] gap-6 grid-cols-2 max-md:grid-cols-1">
            {groups.map((group) => (
              <div key={group.title} className="flex flex-col gap-2.5">
                <h3 className="pl-1 text-[13px] font-semibold uppercase tracking-wider text-muted-foreground/80">
                  {group.title}
                </h3>
                {group.subgroups.map((sub, si) => (
                  <div key={si} className="flex flex-col gap-2">
                    {sub.title && (
                      <span className="pl-1 text-xs text-muted-foreground/70">
                        {sub.title}
                      </span>
                    )}
                    <div
                      className={cn(
                        "grid gap-2 md:gap-3 justify-items-center",
                        tab === "yoon" && "mx-12",
                      )}
                      style={{
                        gridTemplateColumns: `repeat(${sub.columns}, minmax(0, 1fr))`,
                      }}
                    >
                      {sub.cells.map((cell, ci) =>
                        cell ? (
                          <button
                            key={ci}
                            onClick={() => handleKanaClick(cell)}
                            className={cn(
                              "gojuon-cell",
                              cell.type,
                              selected?.hiragana === cell.hiragana &&
                                "selected",
                            )}
                          >
                            <span className="kana-main">{cellMain(cell)}</span>
                            {displayMode === "both" && (
                              <span className="kana-sub-left">
                                {cell.katakana}
                              </span>
                            )}
                            {showRomaji && (
                              <span className="kana-sub-right">
                                {cell.romaji}
                              </span>
                            )}
                          </button>
                        ) : (
                          <div key={ci} />
                        ),
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* PC：右侧详情栏 */}
        {!isMobile && selected && (
          <>
            <div
              className="absolute inset-0 z-[9] bg-black/10 backdrop-blur-[1px]"
              onClick={() => setSelected(null)}
            />
            <div className="absolute bottom-0 right-0 top-0 z-10 w-[380px] border-l bg-card/95 shadow-[-4px_0_24px_rgba(0,0,0,0.08)] backdrop-blur-xl animate-in slide-in-from-right duration-300 z-40">
              <KanaCard
                entry={selected}
                displayMode={displayMode}
                onClose={() => setSelected(null)}
              />
            </div>
          </>
        )}

        {/* 移动端：底部抽屉 */}
        {isMobile && selected && (
          <>
            <div
              className="fixed inset-0 z-[70] bg-black/40 backdrop-blur-sm"
              onClick={() => setSelected(null)}
            />
            <div className="fixed inset-x-0 bottom-0 z-[71] h-[60vh] rounded-t-2xl border-t bg-background shadow-[0_-4px_24px_rgba(0,0,0,0.15)] animate-in slide-in-from-bottom duration-300">
              <KanaCard
                entry={selected}
                displayMode={displayMode}
                onClose={() => setSelected(null)}
              />
            </div>
          </>
        )}
      </div>
    </>
  );
}
