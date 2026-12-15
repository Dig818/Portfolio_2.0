"use client";

const themes = ["Backstage", "Porcelain", "Forest", "Bordeaux", "Monochrome"];

export function ThemePreview() {
  return (
    <label className="flex flex-wrap items-center gap-2 text-sm font-medium">
      <span>Preview theme</span>
      <select
        className="foundation-control bg-surface text-ink"
        defaultValue="backstage"
        onChange={(event) => {
          document.documentElement.dataset.theme = event.currentTarget.value;
        }}
      >
        {themes.map((theme) => (
          <option key={theme} value={theme.toLowerCase()}>
            {theme}
          </option>
        ))}
      </select>
    </label>
  );
}
