const config =
  process.env.VITEST === "true"
    ? { plugins: [] }
    : { plugins: ["@tailwindcss/postcss"] };

export default config;