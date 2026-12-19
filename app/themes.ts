export const themes = [
  { id: "backstage", label: "Backstage", swatch: "#ff5e3a" },
  { id: "porcelain", label: "Porcelain", swatch: "#2855e7" },
  { id: "forest", label: "Forest", swatch: "#ffe45c" },
  { id: "bordeaux", label: "Bordeaux", swatch: "#ad2850" },
  { id: "monochrome", label: "Monochrome", swatch: "#ffffff" },
] as const;
export type Theme = (typeof themes)[number]["id"];
export const themeCookieName = "portfolio-theme";

export function resolveTheme(value: string | undefined): Theme {
  return themes.find(({ id }) => id === value)?.id ?? "backstage";
}
