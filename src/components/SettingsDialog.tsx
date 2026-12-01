import { useState } from "react";
import { Languages } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useSettings } from "@/hooks/use-settings";
import { cn } from "@/lib/utils";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** 设置面板 */
export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const { settings, updateSettings, resetSettings } = useSettings();
  const [confirmReset, setConfirmReset] = useState(false);

  const handleReset = () => {
    resetSettings();
    setConfirmReset(false);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>设置</DialogTitle>
            <DialogDescription>自定义翻译与显示选项</DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* 模式 */}
            <section className="space-y-3">
              <h3 className="text-sm font-medium text-muted-foreground">
                模式
              </h3>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <Label htmlFor="annotate-only">仅日语标注</Label>
                  <p className="mt-1 text-xs text-muted-foreground">
                    输入日语，不翻译，仅显示假名和罗马音标注
                  </p>
                </div>
                <Switch
                  id="annotate-only"
                  checked={settings.annotateOnly}
                  onCheckedChange={(v) => updateSettings({ annotateOnly: v })}
                />
              </div>
            </section>

            <Separator />

            {/* 显示设置 */}
            <section className="space-y-3">
              <h3 className="text-sm font-medium text-muted-foreground">
                显示设置
              </h3>
              <div className="flex items-center justify-between">
                <Label htmlFor="show-furigana">显示假名标注</Label>
                <Switch
                  id="show-furigana"
                  checked={settings.showFurigana}
                  onCheckedChange={(v) => updateSettings({ showFurigana: v })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="show-romaji">显示罗马音</Label>
                <Switch
                  id="show-romaji"
                  checked={settings.showRomaji}
                  onCheckedChange={(v) => updateSettings({ showRomaji: v })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="show-traditional">显示繁体中文</Label>
                <Switch
                  id="show-traditional"
                  checked={settings.showTraditional}
                  onCheckedChange={(v) => updateSettings({ showTraditional: v })}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>字体大小</Label>
                  <span className="text-sm text-muted-foreground">
                    {settings.fontSize}px
                  </span>
                </div>
                <Slider
                  min={16}
                  max={48}
                  step={2}
                  value={[settings.fontSize]}
                  onValueChange={([v]) => updateSettings({ fontSize: v })}
                />
              </div>
            </section>

            <Separator />

            {/* 翻译服务 */}
            <section className="space-y-3">
              <h3 className="text-sm font-medium text-muted-foreground">
                翻译服务
              </h3>
              <p className="text-xs text-muted-foreground">
                选择使用的翻译服务提供商
              </p>
              <div
                className={cn(
                  "flex items-center gap-3 rounded-lg border-2 border-primary bg-accent p-3",
                )}
              >
                <Languages className="h-5 w-5 text-primary" />
                <div className="flex-1">
                  <div className="text-sm font-medium">Google 翻译</div>
                  <div className="text-xs text-muted-foreground">
                    谷歌提供的翻译服务
                  </div>
                </div>
              </div>
            </section>

            <Separator />

            {/* 主题设置 */}
            <section className="space-y-3">
              <h3 className="text-sm font-medium text-muted-foreground">
                主题设置
              </h3>
              <div className="flex gap-2">
                <Button
                  variant={settings.theme === "light" ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => updateSettings({ theme: "light" })}
                >
                  浅色
                </Button>
                <Button
                  variant={settings.theme === "dark" ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => updateSettings({ theme: "dark" })}
                >
                  深色
                </Button>
              </div>
            </section>

            <Separator />

            <Button
              variant="destructive"
              className="w-full"
              onClick={() => setConfirmReset(true)}
            >
              重置所有设置
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 重置确认 */}
      <Dialog open={confirmReset} onOpenChange={setConfirmReset}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>重置所有设置</DialogTitle>
            <DialogDescription>
              确定要重置所有设置吗？此操作无法撤销。
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfirmReset(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleReset}>
              确定重置
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
