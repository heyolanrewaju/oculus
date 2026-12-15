import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: {
    plugins: ["typescript"],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    ignorePatterns: ["**/dist/**", "**/.yarn/**"],
  },
  fmt: {
    singleQuote: false,
    singleAttributePerLine: true,
    ignorePatterns: ["**/dist/**", "**/.yarn/**", "yarn.lock"],
  },
});
