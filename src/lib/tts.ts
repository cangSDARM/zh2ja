/**
 * 日语语音朗读
 *
 * 优先使用浏览器本地 TTS（Web Speech API / speechSynthesis），
 * 无可用日语语音时回退到 Google TTS（见 api/google.ts）。
 */
import { getTtsUrls, playTts } from "@/api/google";

let voicesPromise: Promise<SpeechSynthesisVoice[]> | null = null;

/** 加载语音列表（首次调用时语音可能尚未就绪，等待 voiceschanged） */
function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!voicesPromise) {
    voicesPromise = new Promise((resolve) => {
      const ready = speechSynthesis.getVoices();
      if (ready.length > 0) return resolve(ready);
      const timer = setTimeout(() => resolve(speechSynthesis.getVoices()), 1500);
      speechSynthesis.addEventListener(
        "voiceschanged",
        () => {
          clearTimeout(timer);
          resolve(speechSynthesis.getVoices());
        },
        { once: true },
      );
    });
  }
  return voicesPromise;
}

/** 挑选日语语音：优先本地语音，其次任意日语语音 */
function pickJapaneseVoice(
  voices: SpeechSynthesisVoice[],
): SpeechSynthesisVoice | null {
  const ja = voices.filter((v) => v.lang.toLowerCase().startsWith("ja"));
  return ja.find((v) => v.localService) ?? ja[0] ?? null;
}

/**
 * 朗读日文文本，返回停止函数。
 * onEnded 在自然播完或出错时回调（手动停止不触发）。
 */
export function speakJapanese(text: string, onEnded?: () => void): () => void {
  let cancelled = false;
  let innerStop: (() => void) | null = null;

  if (!text.trim()) {
    onEnded?.();
    return () => {};
  }

  const start = async () => {
    // 1. 浏览器本地 TTS
    if ("speechSynthesis" in window) {
      const voice = pickJapaneseVoice(await loadVoices());
      if (cancelled) return;
      if (voice) {
        const utter = new SpeechSynthesisUtterance(text);
        utter.voice = voice;
        utter.lang = voice.lang;
        utter.onend = () => {
          if (!cancelled) onEnded?.();
        };
        utter.onerror = () => {
          if (!cancelled) onEnded?.();
        };
        speechSynthesis.cancel(); // 打断上一段朗读
        speechSynthesis.speak(utter);
        innerStop = () => speechSynthesis.cancel();
        return;
      }
    }
    // 2. 回退：Google TTS
    if (cancelled) return;
    const urls = getTtsUrls(text);
    if (urls.length === 0) {
      onEnded?.();
      return;
    }
    innerStop = playTts(urls, () => {
      if (!cancelled) onEnded?.();
    });
  };
  void start();

  return () => {
    cancelled = true;
    innerStop?.();
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  };
}
