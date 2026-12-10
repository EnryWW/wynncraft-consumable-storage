/*
 * Cấu hình Vite: plugin React, base './' để web chạy đúng trên GitHub Pages dù repo đặt tên gì.
 */
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  base: './',
})
