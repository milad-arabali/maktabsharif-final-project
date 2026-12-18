import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import path from "path";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
    plugins: [react(), svgr(), tailwindcss()],

    resolve: {
        alias: {
            "@": path.resolve(__dirname, "src"),
        },
    },

    define: {
        global: "globalThis",
    },

    optimizeDeps: {
        include: ["sockjs-client", "@stomp/stompjs"],
    },

    build: {
        chunkSizeWarningLimit: 10000,
        rollupOptions: {
            input: {
                main: path.resolve(__dirname, "index.html"),
            },
            output: {
                entryFileNames: "assets/[name]-[hash].js",
                manualChunks(id) {
                    if (id.includes("/Accordion/")) {
                        return "accordion";
                    }
                },
            },
        },
    },
});
