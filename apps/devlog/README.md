# DevLog

The blog uses the Next.js Pages Router and React. It reads Markdown files from `content/posts` and exports static pages for GitHub Pages.

Follow the [root setup instructions](../../README.md#local-setup), then run these commands from the repository root:

```sh
pnpm --filter devlog dev
pnpm --filter devlog typecheck
pnpm --filter devlog build
```

Open [localhost:3001](http://localhost:3001) during development. The production build writes to `apps/devlog/out` and uses the `/gloria-devlog` base path.
