import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/jira-proxy': {
        target: 'https://vquiver.atlassian.net',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/jira-proxy/, ''),
        secure: false,
        headers: {
          "Origin": "https://vquiver.atlassian.net",
          "Referer": "https://vquiver.atlassian.net",
          "X-Atlassian-Token": "no-check"
        }
      },
    },
  },
})
