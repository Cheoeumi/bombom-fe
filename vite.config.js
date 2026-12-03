import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // 로컬 개발: /api 요청을 로컬 Spring Boot 서버로 넘긴다 (배포에서는 vercel.json의 rewrites)
    proxy: { '/api': 'http://localhost:8080' },
  },
})
