export const themes = [
  { id: "backstage", label: "Backstage" },
  { id: "porcelain", label: "Porcelain" },
  { id: "forest", label: "Forest" },
  { id: "bordeaux", label: "Bordeaux" },
  { id: "monochrome", label: "Monochrome" },
] as const;
export type Theme = (typeof themes)[number]["id"];
export const themeCookieName = "portfolio-theme";

export function resolveTheme(value: string | undefined): Theme {
  return themes.find(({ id }) => id === value)?.id ?? "backstage";
}
