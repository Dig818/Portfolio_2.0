import { ThemePreview } from "./theme-preview";

const swatches = [
  { name: "Surface", color: "border-control-border bg-surface" },
  { name: "Panel", color: "border-control-border bg-panel" },
  { name: "Ink", color: "border-transparent bg-ink" },
  { name: "Accent", color: "border-transparent bg-accent" },
  { name: "Media", color: "border-transparent bg-media-slot" },
];

export default function FoundationPage() {
  return (
    <>
      <header className="border-b border-line">
        <div className="foundation-content flex min-h-20 flex-wrap items-center justify-between gap-3 py-3">
          <p className="text-sm font-semibold">Digdarshan Khadka</p>
          <ThemePreview />
        </div>
      </header>
      <main className="foundation-content grid gap-(--space-stack) py-(--space-section)">
        <h1 className="font-display text-(length:--type-display) leading-(--leading-display) uppercase">
          Portfolio foundation
        </h1>
        <p className="max-w-[55ch] text-muted">
          Preview the portfolio’s typography, color roles, and controls. Backstage is the default theme.
        </p>
        <section
          aria-labelledby="palette-title"
          className="grid gap-(--space-stack) rounded-(--panel-radius) border border-line bg-panel p-(--space-stack)"
        >
          <h2 id="palette-title" className="text-lg font-semibold">Theme palette</h2>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {swatches.map(({ name, color }) => (
              <li key={name} className="min-w-0">
                <div aria-hidden="true" className={`h-12 rounded-(--control-radius) border ${color}`} />
                <span className="mt-2 block font-mono text-xs text-muted">{name}</span>
              </li>
            ))}
          </ul>
          <p className="w-fit rounded-(--control-radius) bg-accent px-3 py-2 text-sm font-semibold text-on-accent">
            Accent text contrast
          </p>
        </section>
      </main>
    </>
  );
}
