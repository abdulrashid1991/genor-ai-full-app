import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import path from "path";
import dynamicImport from "vite-plugin-dynamic-import";
import tailwindcss from "@tailwindcss/vite";
import { componentHierarchyValidator } from "./vite-plugin-component-hierarchy";

export default defineConfig({
  base: "/kovai/admindashboard/",
  define: {
    global: "window",
  },
  resolve: {
    alias: {
      "@app": path.resolve(__dirname, "./src"),
      "@types": path.resolve(__dirname, "./src/types"),
    },
  },
  // build: {
  //   cssMinify: "lightningcss",
  //   cssCodeSplit: true,
  //   commonjsOptions: {
  //     strictRequires: true,
  //   },
  // chunkSizeWarningLimit: 800,
  // rollupOptions: {
  //   output: {
  //     manualChunks(id) {
  //       if (id.includes("node_modules")) {
  //         if (id.includes("react")) return "react-vendor";
  //         return "vendor";
  //       }
  //     },
  //   },
  // },
  // },
  plugins: [
    componentHierarchyValidator(), // Run BEFORE React plugin
    react({
      babel: {
        plugins: [["babel-plugin-react-compiler"]],
      },
    }),
    dynamicImport(),
    tailwindcss(),
  ],
  envDir: "./env",
  server: { port: 5173, strictPort: true },
});
