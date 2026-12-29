import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Chế độ "motfile" gói cả trang vào đúng một file HTML để gửi đi hoặc mở bằng cách bấm đúp.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), ...(mode === 'motfile' ? [viteSingleFile()] : [])],
  build: mode === 'motfile' ? { outDir: 'dist-motfile', assetsInlineLimit: 1e8 } : {},
}))
