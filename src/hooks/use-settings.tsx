import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface Settings {
  /** 主题 */
  theme: "light" | "dark";
  /** 仅标注模式：输入日语，不翻译，只显示假名和罗马音 */
  annotateOnly: boolean;
  /** 显示假名标注 */
  showFurigana: boolean;
  /** 显示罗马音 */
  showRomaji: boolean;
  /** 显示繁体中文 */
  showTraditional: boolean;
  /** 结果区字体大小 (px) */
  fontSize: number;
  /** 翻译服务（当前仅支持 Google） */
  translateService: "google";
}

const DEFAULT_SETTINGS: Settings = {
  theme: "light",
  annotateOnly: false,
  showFurigana: true,
  showRomaji: true,
  showTraditional: false,
  fontSize: 28,
  translateService: "google",
};

const STORAGE_KEY = "zh2ja-settings";

interface SettingsContextValue {
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  resetSettings: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Settings>;
      return { ...DEFAULT_SETTINGS, ...parsed, translateService: "google" };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_SETTINGS };
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(loadSettings);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    document.documentElement.classList.toggle("dark", settings.theme === "dark");
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS });
  }, []);

  return (
    <SettingsContext.Provider
      value={{ settings, updateSettings, resetSettings }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}
