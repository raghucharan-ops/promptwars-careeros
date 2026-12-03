import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules/react') ||
            id.includes('node_modules\\react') ||
            id.includes('node_modules/lucide-react') ||
            id.includes('node_modules\\lucide-react')
          ) {
            return 'vendor';
          }
          if (id.includes('src/data/branchPathBlueprints') || id.includes('src/data/skillTestsCatalog')) {
            return 'catalog-data';
          }
          return undefined;
        },
      },
    },
  },
})

