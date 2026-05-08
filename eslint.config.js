const { FlatCompat } = require("@eslint/eslintrc");

const compat = new FlatCompat({ baseDirectory: process.cwd() });

module.exports = [
  { ignores: ["node_modules/**", ".expo/**", "android/**", "ios/**"] },
  ...compat.extends("expo"),
];
