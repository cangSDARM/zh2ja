import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { HttpsProxyAgent } from "https-proxy-agent";

// Google Translate 免费端点不允许跨域 fetch，开发/预览时通过本地代理转发。
// 若本机访问 Google 需要科学上网代理，代理地址取自 HTTPS_PROXY / HTTP_PROXY
// 环境变量，默认尝试常见的本地代理端口。
const upstreamProxy =
  process.env.HTTPS_PROXY ||
  process.env.HTTP_PROXY ||
  "http://127.0.0.1:7897";
const agent = new HttpsProxyAgent(upstreamProxy);

const googleProxy = {
  "/google-api": {
    target: "https://clients5.google.com",
    changeOrigin: true,
    rewrite: (p: string) => p.replace(/^\/google-api/, ""),
    agent,
  },
  "/google-tts": {
    target: "https://translate.google.com",
    changeOrigin: true,
    rewrite: (p: string) => p.replace(/^\/google-tts/, "/translate_tts"),
    agent,
  },
};

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: googleProxy,
  },
  preview: {
    proxy: googleProxy,
  },
});
