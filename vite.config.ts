import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

export default defineConfig({
  plugins: [vue()],

  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: 'inline',
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'src/popup/popup-ui.html'),
        content: resolve(__dirname, 'src/content/content.js'),
        background: resolve(__dirname, 'src/background/background.js')
      },
      output: {
        entryFileNames: `[name].js`,
        assetFileNames: assetInfo => {
          if (assetInfo.name === "content.css") {
            return "assets/content.css";
          }
          return "assets/[name]-[hash][extname]";
        },
      }
    }
  }
})
