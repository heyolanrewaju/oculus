import { defineConfig } from "vite-plus";

export default defineConfig({
  resolve: {
    tsconfigPaths: true
  },
  pack: {
    entry: ["src/index.ts"],
    platform: "node",
    dts: false,
    deps: {
      alwaysBundle: [/^@oculus\//],
      neverBundle: ["pino", "pino-pretty", "thread-stream", "@libsql/client", "libsql"],
      onlyBundle: false,
    },
  },
});
