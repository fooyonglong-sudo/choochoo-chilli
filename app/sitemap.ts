import type { MetadataRoute } from "next";

const routes = ["", "/products", "/menu", "/catering", "/cart", "/reviews"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `https://www.choochoochilli.com${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
