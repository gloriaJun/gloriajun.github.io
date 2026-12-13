# My development diary that I want to memory

> I did...and I learned...I tried and failed...

## Local setup

Use the Node.js version in `.nvmrc` and the pnpm version in the root `packageManager` field. For example, with nvm and npm:

```sh
nvm install
npm install --global pnpm@12.29.0
pnpm install --frozen-lockfile
```

## Run the apps

From the repository root:

```sh
pnpm --filter devlog dev
pnpm --filter zoom-clone dev
```

The blog runs on port 3001. The lecture app runs on port 3000 and watches its client and server sources.

## Check and build

```sh
pnpm lint
pnpm build
```

Turborepo builds both apps. The blog exports static pages to `apps/devlog/out`. Webpack writes the lecture app bundles and views to `apps-lecture/zoom-clone/dist`.

## Manage packages

Update dependencies in the workspace that owns them, then commit its manifest and the root lockfile together. For example:

```sh
pnpm --filter devlog update dayjs --latest
```
