import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";
import { localCmsApi } from "./local-cms-plugin";

export default defineConfig(({ command }) => ({
  // Local development runs at the domain root. Production defaults to the
  // GitHub Pages project path; Actions sets VITE_CUSTOM_DOMAIN=true for madhudata.com.
  base: command === "serve"
    ? "/"
    : process.env.VITE_CUSTOM_DOMAIN === "true"
      ? "/"
      : "/MadhuPortfolio/",
  plugins: [react(), tailwindcss(), localCmsApi(import.meta.dirname)],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  envPrefix: "VITE_",
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    minify: "esbuild",
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom"],
          "ui-vendor": ["@radix-ui/react-accordion", "@radix-ui/react-dialog", "@radix-ui/react-dropdown-menu"],
        },
      },
    },
  },
  server: {
    port: 3000,
    strictPort: false,
    // The content-writing API is bound to loopback, not the local network.
    host: "127.0.0.1",
    allowedHosts: ["localhost", "127.0.0.1"],
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
  preview: {
    port: 3000,
    host: "127.0.0.1",
  },
}));
