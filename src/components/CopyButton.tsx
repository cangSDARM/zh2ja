import { useState } from "react";
import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface CopyButtonProps {
  text: string;
  className?: string;
  size?: number;
}

/** 复制按钮：点击后短暂显示对勾 */
export function CopyButton({ text, className, size = 16 }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("复制失败:", err);
    }
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label="复制内容"
          onClick={handleCopy}
          className={cn("h-8 w-8", copied && "text-primary", className)}
        >
          {copied ? (
            <Check style={{ width: size, height: size }} />
          ) : (
            <Copy style={{ width: size, height: size }} />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{copied ? "已复制" : "点击复制内容"}</TooltipContent>
    </Tooltip>
  );
}
