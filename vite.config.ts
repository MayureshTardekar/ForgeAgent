import { componentTagger } from "lovable-tagger";
import react from '@vitejs/plugin-react'
import path from 'path'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
    plugins: [
        react(),
        mode === 'development' && componentTagger(),
    ].filter(Boolean),
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    build: {
        chunkSizeWarningLimit: 600,
        rollupOptions: {
            output: {
                manualChunks: {
                    "vendor-react": ["react", "react-dom", "react-router-dom"],
                    "vendor-supabase": ["@supabase/supabase-js", "@tanstack/react-query"],
                    "vendor-animation": ["framer-motion", "gsap"],
                    "vendor-three": ["three", "@react-three/fiber", "@react-three/drei"],
                    "vendor-icons": ["lucide-react"],
                },
            },
        },
    },
    server: {
        host: "::",
        port: 8080,
    },
}));
