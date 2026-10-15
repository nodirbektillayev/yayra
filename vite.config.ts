import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

function buildProxy(apiUrl: string) {
  try {
    const url = new URL(apiUrl);
    const path = url.pathname.replace(/\/+$/, "") || "/api";
    return {
      [path]: {
        target: url.origin,
        changeOrigin: true,
        secure: false,
      },
    };
  } catch {
    return undefined;
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const useProxy = env.VITE_USE_PROXY === "true" && !!env.VITE_API_URL;

  return {
    plugins: [
      tailwindcss(),
      react(),
      babel({ presets: [reactCompilerPreset()] }),
    ],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      proxy: useProxy ? buildProxy(env.VITE_API_URL) : undefined,
    },
    build: {
      rolldownOptions: {
        output: {
          advancedChunks: {
            groups: [
              { name: "react", test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
              { name: "antd", test: /node_modules[\\/](antd|@ant-design|rc-)[\\/]/ },
              { name: "icons", test: /node_modules[\\/]@?lucide[\\/]/ },
            ],
          },
        },
      },
    },
  };
});