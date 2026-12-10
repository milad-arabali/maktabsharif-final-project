import { defineConfig, transformWithEsbuild, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import fs from "fs";
import path from "path";
import tailwindcss from "@tailwindcss/vite";

const serviceWorkerPath = path.resolve(__dirname, "src/sw.ts");

const serviceWorkerPlugin = (): Plugin => ({
    name: "service-worker-ts",
    configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
            const url = req.url?.split("?")[0];
            if (url !== "/sw.js") {
                next();
                return;
            }
            const source = fs.readFileSync(serviceWorkerPath, "utf8");
            const transformed = await transformWithEsbuild(source, serviceWorkerPath, {
                loader: "ts",
                target: "es2020",
                format: "esm",
            });
            res.setHeader("Content-Type", "application/javascript; charset=utf-8");
            res.setHeader("Cache-Control", "no-cache");
            res.end(transformed.code);
        });
    },
});

export default defineConfig({
    plugins: [serviceWorkerPlugin(), react(), svgr(), tailwindcss()],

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
                sw: serviceWorkerPath,
            },
            output: {
                entryFileNames: (chunk) => (chunk.name === "sw" ? "sw.js" : "assets/[name]-[hash].js"),
                manualChunks(id) {
                    if (id.includes("/Accordion/")) {
                        return "accordion";
                    }
                },
            },
        },
    },
});
