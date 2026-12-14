# DevLog

The blog uses the Next.js Pages Router and React. It reads Markdown files from `content/posts` and exports static pages for GitHub Pages.

Follow the [root setup instructions](../../README.md#local-setup), then run these commands from the repository root:

```sh
pnpm --filter devlog dev
pnpm --filter devlog typecheck
pnpm --filter devlog build
```

Open [localhost:3001](http://localhost:3001) during development. The production build writes to `apps/devlog/out` and serves posts under `/posts/`.

Keep local post images in an `images/` directory next to the Markdown files and link to them with `./images/<filename>`. The dev and build commands copy these files to the generated `public/post-images/` directory.
