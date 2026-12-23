import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages 项目站点需要仓库名前缀；本地开发使用根路径。
const githubPages = process.env.GITHUB_PAGES === 'true'

export default defineConfig({
  plugins: [react()],
  base: githubPages ? '/MSMK7026_Survey_OTA/' : '/',
})
