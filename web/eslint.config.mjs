import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // public/games/: game builds made by other tools (Unity's minified loader), not our code.
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "public/games/**"]),
]);
