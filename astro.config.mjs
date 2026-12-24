import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

const EXCLUDE = [
  "/404/",
  "/en/404/",
];

export default defineConfig({
  site: "https://bernardin.com.ar",
  i18n: { defaultLocale: "es", locales: ["es", "en"] },
  integrations: [
    sitemap({
      filter: (page) => !EXCLUDE.some((ex) => page.endsWith(ex)),
      serialize: (item) => ({
        ...item,
        changefreq: item.url.includes("/noticias/") ? "weekly" : "monthly",
        priority:
          item.url === "https://bernardin.com.ar/" ||
          item.url === "https://bernardin.com.ar/en/"
            ? 1.0
            : item.url.includes("/productos/") && !item.url.includes("/categoria/")
            ? 0.8
            : 0.6,
      }),
      i18n: {
        defaultLocale: "es",
        locales: { es: "es-AR", en: "en" },
      },
    }),
  ],
});
