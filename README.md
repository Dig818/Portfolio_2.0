# Portfolio 2.0

Next.js App Router portfolio for Digdarshan Khadka.

## Local development

Use Node.js 22 or newer and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000 and use **Theme** in the desktop sidebar or mobile menu. First-time visitors see Backstage. The site remembers the selected palette on reload.

## Checks

```sh
npm run lint
npm run type-check
npm run build
```

Theme values and layout tokens are in `app/tokens.css`. Tailwind aliases are in `app/globals.css`. The hero uses self-hosted Anton, Geist and IBM Plex Mono.
