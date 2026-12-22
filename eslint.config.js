import tseslint from "typescript-eslint";
export default tseslint.config(
  {
    ignores: ["dist/**", "installers/**", "node_modules/**", ".venv/**", "test-results/**"],
  },
  ...tseslint.configs.recommended,
  { rules: { "@typescript-eslint/no-require-imports": "off" } },
);
