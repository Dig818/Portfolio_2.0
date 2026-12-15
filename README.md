# Portfolio 2.0

Next.js App Router foundation for Digdarshan Khadka’s portfolio.

## Local development

Use Node.js 22 or newer and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000 and use **Preview theme** to compare the five approved palettes. The preview starts in Backstage on a fresh load.

## Checks

```sh
npm run lint
npm run type-check
npm run build
```

Theme values and layout tokens are in `app/tokens.css`. Tailwind aliases are in `app/globals.css`. The preview uses self-hosted Anton, Geist and IBM Plex Mono.
