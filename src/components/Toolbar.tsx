import { Languages, MoonStar, Settings, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSettings } from "@/hooks/use-settings";
import { cn } from "@/lib/utils";

interface ToolbarProps {
  onShowGojuon: () => void;
  onShowSettings: () => void;
  hidden?: boolean;
}

interface ToolbarButtonProps {
  title: string;
  description: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

function ToolbarButton({
  title,
  description,
  active,
  onClick,
  children,
}: ToolbarButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClick}
          className={cn(
            "h-9 w-9 rounded-lg",
            active && "bg-accent text-accent-foreground",
          )}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        <div className="font-medium">{title}</div>
        <div className="text-xs text-muted-foreground">{description}</div>
      </TooltipContent>
    </Tooltip>
  );
}

/** 顶部固定工具栏 */
export function Toolbar({
  onShowGojuon,
  onShowSettings,
  hidden,
}: ToolbarProps) {
  const { settings, updateSettings } = useSettings();

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === "light" ? "dark" : "light" });
  };

  return (
    <div
      className={cn(
        "fixed inset-x-0 top-3 z-40 flex justify-center transition-transform duration-300",
        hidden && "-translate-y-20",
      )}
    >
      <div className="flex items-center gap-1 rounded-full border bg-card px-2 py-1.5 shadow-lg">
        <ToolbarButton
          title="日语标注"
          description="输入日语，显示假名和罗马音"
          active={settings.annotateOnly}
          onClick={() =>
            updateSettings({ annotateOnly: !settings.annotateOnly })
          }
        >
          <span className="text-sm font-medium">注</span>
        </ToolbarButton>

        <Separator orientation="vertical" className="mx-1 h-5" />

        <ToolbarButton
          title="假名标注"
          description="显示或隐藏汉字的假名读音"
          active={settings.showFurigana}
          onClick={() =>
            updateSettings({ showFurigana: !settings.showFurigana })
          }
        >
          <span className="text-base font-medium">あ</span>
        </ToolbarButton>

        <ToolbarButton
          title="罗马音标注"
          description="显示或隐藏日语的罗马音拼写"
          active={settings.showRomaji}
          onClick={() => updateSettings({ showRomaji: !settings.showRomaji })}
        >
          <span className="text-sm font-medium">A</span>
        </ToolbarButton>

        <ToolbarButton
          title="繁体中文"
          description="显示或隐藏繁体中文翻译"
          active={settings.showTraditional}
          onClick={() =>
            updateSettings({ showTraditional: !settings.showTraditional })
          }
        >
          <span className="text-sm font-medium">繁</span>
        </ToolbarButton>

        <Separator orientation="vertical" className="mx-1 h-5" />

        <ToolbarButton
          title="五十音图"
          description="查看日语五十音图"
          onClick={onShowGojuon}
        >
          <span className="text-sm font-medium">音</span>
        </ToolbarButton>

        <ToolbarButton
          title={
            settings.theme === "light" ? "切换到暗色模式" : "切换到亮色模式"
          }
          description="切换深色/浅色主题"
          onClick={toggleTheme}
        >
          {settings.theme === "light" ? (
            <MoonStar className="h-5 w-5" />
          ) : (
            <Sun className="h-5 w-5" />
          )}
        </ToolbarButton>

        <ToolbarButton
          title="设置"
          description="打开设置面板"
          onClick={onShowSettings}
        >
          <Settings className="h-5 w-5" />
        </ToolbarButton>

        <Separator orientation="vertical" className="mx-1 h-5" />

        {/* 翻译服务（仅 Google 翻译） */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex h-9 cursor-default items-center gap-1.5 rounded-lg px-3 text-sm font-medium">
              <Languages className="h-4 w-4 text-primary" />
              <span className="hidden sm:inline">Google 翻译</span>
            </div>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <div className="font-medium">翻译服务</div>
            <div className="text-xs text-muted-foreground">
              谷歌提供的翻译服务
            </div>
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
