# personal-landing

Personal landing page for [s3ntin3l8.de](https://s3ntin3l8.de): one landing page, and a page each for Mullion,
Pocket, Runway, branchDAM, Aerie and Sanctuary.

Astro (static), plain CSS, self-hosted fonts, no client-side JavaScript, no third-party requests, no cookies.

```sh
npm install
npm run dev      # http://localhost:4321
npm run check    # astro check + prettier
npm test         # captures and headers
npm run build    # static site in dist/
npm run check:pages        # layout and controls of the built site, needs a Chromium
node scripts/make-og.mjs   # regenerate public/og.png from the built site
```

## Deploy

CI builds and signs a container image (`ghcr.io/s3ntin3l8/personal-landing`, nginx on :8080) via the shared
`docker-publish` workflow. It is deployed behind Traefik by the Ansible playbook
`ansible/playbooks/docker/personal-landing` in the homelab repo; Watchtower picks up new `edge` images (CI publishes `edge` on every push to main).

Pull requests also get a private Vercel preview (Hobby plan, Vercel Authentication on, so only the account owner or
someone with a share link can open it). `main` is never deployed there (`git.deploymentEnabled` in `vercel.json`);
production stays on the container above. The security and cache headers exist twice, in `security-headers.conf` /
`nginx.conf` and in `vercel.json`; `npm test` fails if they drift apart.

Three settings live only in the Vercel project, not in the repo, so check them if previews misbehave:

- Deployment Protection is Vercel Authentication, Standard Protection. This is the only thing keeping previews private.
- The Vercel Toolbar (and Preview Comments) should be off for previews. Its `vercel.live` script is blocked by the CSP
  (`script-src 'self'`), so while it is on, previews inject a script that only produces a console error.
- Node is 22 or newer (`engines` in `package.json` sets the floor); an older runtime fails the build.

Every non-`main` branch gets a preview, Dependabot's included. That is harmless behind the login wall but uses Hobby build quota.

## Content

- `src/data/apps.ts`: names, one-liners, links and stack of the six apps.
- `src/components/landing/<App>.astro`: an app's section on the landing page.
- `src/pages/<app>.astro`: its own page.
- `src/styles/site.css`: shared styles. Styles one app needs live in that app's components.

The tabs and buttons are inputs, labels and `:has()`; there is no script on any page. The app pieces are redrawn in HTML
so they stay readable at any size, with figures from each app's demo data. Sanctuary's case is invented.

Screenshots are never taken by hand. Each app repo captures its own from demo data (`make screenshots`) and commits them
under `docs/screenshots`. `scripts/captures.mjs` lists the ones used here; `npm run assets:sync` copies them from the
sibling checkouts' `origin/main` into `src/assets/captures/` and records the commits in `src/data/captures.json`.
`npm test` fails when the list, the files and the pages disagree. Look at the exploded views after a sync: the positions
of their parts are percentages of the capture.

## License

Copyright (C) 2026 Björn Hansen

This program is free software: you can redistribute it and/or modify it under
the terms of the GNU Affero General Public License as published by the Free
Software Foundation, either version 3 of the License, or (at your option) any
later version. See [LICENSE](LICENSE).
