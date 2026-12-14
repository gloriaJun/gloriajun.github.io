# @repo/eslint-config

The root ESLint flat config applies the shared rules to both apps. The blog also uses the Next.js and React rules. Run `pnpm lint` from the repository root to check both apps.

The apps use TypeScript 7 for type checking and builds. The shared config installs TypeScript 6.0.3 for the type-aware ESLint parser. When upgrading the parser, check its TypeScript peer range and run lint and type checking for both apps.
