/*
 * Cấu hình Vite: plugin React, base './' để web chạy đúng trên GitHub Pages dù repo đặt tên gì.
 * Khi build, gắn Content Security Policy vào index.html: chỉ cho chạy code của chính web (kèm mã băm của đoạn script
 * đặt nền / ngôn ngữ) và bộ đọc chữ Tesseract từ cdn.jsdelivr.net, font từ Google Fonts; chặn mọi nguồn khác.
 * Chế độ dev không gắn để Vite chạy bình thường.
 */
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { defineConfig, type Plugin } from 'vite'

const CDN = 'https://cdn.jsdelivr.net'

function contentSecurityPolicy(): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
          (m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`,
        )
        const policy = [
          "default-src 'self'",
          `script-src 'self' ${inline.join(' ')} ${CDN} 'wasm-unsafe-eval'`,
          "worker-src 'self' blob:",
          `connect-src 'self' ${CDN}`,
          "img-src 'self' data: blob:",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          'font-src https://fonts.gstatic.com',
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'none'",
        ].join('; ')
        return html.replace(/(<meta charset[^>]*>)/, `$1\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`)
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), contentSecurityPolicy()],
  base: './',
})
