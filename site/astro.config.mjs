import { defineConfig } from "astro/config";

// Published at https://sztanko.github.io/solsticestreets/ (gh-pages2 branch).
export default defineConfig({
  site: "https://sztanko.github.io",
  base: "/solsticestreets",
  trailingSlash: "always",
  build: { format: "directory" },
});
