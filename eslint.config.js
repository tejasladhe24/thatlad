import js from "@eslint/js"
import eslintConfigPrettier from "eslint-config-prettier"
import globals from "globals"
import reactHooks from "eslint-plugin-react-hooks"
import reactRefresh from "eslint-plugin-react-refresh"
import tseslint from "typescript-eslint"

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/.turbo/**",
      "pnpm-lock.yaml",
      "**/coverage/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx,js,mjs,cjs}"],
    languageOptions: {
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
      },
    },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "separate-type-imports" },
      ],
    },
  },
  {
    files: [
      "apps/**/*.{ts,tsx}",
      "packages/ui/**/*.{ts,tsx}",
      "framework/src/shell/**/*.{ts,tsx}",
    ],
    languageOptions: {
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // Data-fetching effects legitimately call setState after async work.
      "react-hooks/set-state-in-effect": "off",
      "react-refresh/only-export-components": "off",
    },
  },
  // Vendored shadcn AI elements use latest-ref / motion.create patterns that trip
  // React Compiler eslint rules; keep recommended rules elsewhere.
  {
    files: ["packages/ui/src/components/ai-elements/**/*.{ts,tsx}"],
    rules: {
      "react-hooks/refs": "off",
      "react-hooks/static-components": "off",
      "react-hooks/immutability": "off",
      "@typescript-eslint/no-explicit-any": "off",
      // Switch-assigned icon/emoji locals then rendered via `children ?? value`.
      "no-useless-assignment": "off",
    },
  },
  {
    files: [
      "framework/src/cli/**/*.{ts,tsx}",
      "framework/src/gateway/**/*.{ts,tsx}",
      "framework/bin/**/*.{js,mjs}",
      "framework/scripts/**/*.{ts,tsx,js,mjs}",
      "modules/**/*.{ts,tsx}",
      "packages/{auth,config,database,deployments,platform-db}/**/*.{ts,tsx}",
      "tooling/**/*.{js,mjs,cjs,ts}",
    ],
    languageOptions: {
      globals: globals.node,
    },
  },
  eslintConfigPrettier
)
