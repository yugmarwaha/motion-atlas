import ts from "typescript-eslint";
export default [
  ...ts.configs.recommended,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": "warn",
      "prefer-const": "off",
    },
  },
];
