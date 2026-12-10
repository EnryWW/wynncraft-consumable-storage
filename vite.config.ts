import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Đường dẫn tương đối → chạy đúng trên GitHub Pages dù repo tên gì
  base: './',
})
