module.exports = {
  env: {
    browser: true,
    es6: true,
    jest: true,
    node: true,
  },
  extends: ["eslint:recommended", "plugin:react/recommended"],
  parserOptions: {
    ecmaFeatures: { jsx: true },
    ecmaVersion: 2018,
    sourceType: "module",
  },
  plugins: ["react"],
  settings: {
    react: { version: "16.14" },
  },
  rules: {
    "no-console": "warn",
    "react/prop-types": "warn",
    "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
  },
};
