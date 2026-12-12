import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

/**
 * Mahak is RTL-first: components must use logical utilities (ms-*, pe-*, start-*,
 * text-start, rounded-s ...) instead of physical ones (ml-*, pr-*, left-*, text-left ...).
 * The regexes below flag physical Tailwind classes and physical CSS-in-JS properties.
 */
const PHYSICAL_CLASS = String.raw`(^|[\s:])-?(m[lr]-|p[lr]-|(left|right)-|scroll-m[lr]-|scroll-p[lr]-|border-[lr](-|\s|$)|rounded-[lr](-|\s|$)|rounded-[tb][lr](-|\s|$)|(text|float|clear)-(left|right)(\s|$))`;
const PHYSICAL_PROPERTY =
  "^(left|right|marginLeft|marginRight|paddingLeft|paddingRight|borderLeft|borderRight|borderTopLeftRadius|borderTopRightRadius|borderBottomLeftRadius|borderBottomRightRadius)$";

const rtlMessage = (what) =>
  `${what} Use logical equivalents (ms-*, me-*, ps-*, pe-*, start-*, end-*, text-start, rounded-s) — Mahak is RTL-first.`;

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/.next/**",
      "**/.turbo/**",
      "**/coverage/**",
      ".changeset/**",
      "pnpm-lock.yaml",
    ],
  },

  js.configs.recommended,
  ...tseslint.configs.strict,

  {
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: "module",
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "inline-type-imports" },
      ],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      eqeqeq: ["error", "always"],
      "no-console": ["warn", { allow: ["warn", "error"] }],
    },
  },

  {
    files: ["**/*.{jsx,tsx}"],
    ...jsxA11y.flatConfigs.recommended,
    plugins: {
      ...jsxA11y.flatConfigs.recommended.plugins,
      "react-hooks": reactHooks,
    },
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
    },
  },
  // Docs app: scrollable code and table regions are focusable on purpose.
  {
    files: ["apps/docs/**/*.{jsx,tsx}"],
    rules: {
      "jsx-a11y/no-noninteractive-tabindex": [
        "error",
        { tags: ["pre", "div", "figure"], roles: ["region", "tabpanel"] },
      ],
    },
  },
  // MDX element overrides receive their text through `children`, which the linter cannot see.
  {
    files: ["apps/docs/src/mdx-components.tsx"],
    rules: {
      "jsx-a11y/anchor-has-content": "off",
      "jsx-a11y/heading-has-content": "off",
    },
  },
  // RTL guard: only for shipped UI code and the docs app.
  {
    files: ["packages/ui/src/**/*.{ts,tsx}", "apps/docs/**/*.{ts,tsx}"],
    ignores: ["**/*.test.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: `Literal[value=/${PHYSICAL_CLASS}/]`,
          message: rtlMessage("Physical direction class detected."),
        },
        {
          selector: `TemplateElement[value.raw=/${PHYSICAL_CLASS}/]`,
          message: rtlMessage("Physical direction class detected."),
        },
        {
          selector: `Property[key.name=/${PHYSICAL_PROPERTY}/]`,
          message: rtlMessage("Physical CSS property detected."),
        },
      ],
    },
  },

  {
    files: ["**/*.{js,mjs,cjs}"],
    ...tseslint.configs.disableTypeChecked,
  },

  prettier,
);
