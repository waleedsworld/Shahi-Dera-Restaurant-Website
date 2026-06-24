import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true
  },
  build: {
    outDir: 'dist',
    // Ship lean production bundles: no source maps and modern-browser output.
    sourcemap: false,
    target: 'es2020',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 1000,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        // Split heavy third-party code into a cacheable vendor chunk so the
        // main bundle stays small and long-term caching stays effective.
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('scheduler')) return 'react-vendor'
            if (id.includes('@radix-ui')) return 'radix-vendor'
            if (id.includes('recharts') || id.includes('d3')) return 'charts-vendor'
            return 'vendor'
          }
        }
      }
    }
  }
})
