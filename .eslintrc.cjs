module.exports = {
  root: true,
  extends: ['expo', 'prettier'],
  env: {
    node: true,
  },
  overrides: [
    {
      files: ['**/__tests__/**/*.{js,jsx,ts,tsx}', '**/*.{test,spec}.{js,jsx,ts,tsx}'],
      env: {
        jest: true,
      },
    },
  ],
  rules: {
    // Keep lint helpful but non-blocking for now.
    'no-console': 'off',
  },
};
