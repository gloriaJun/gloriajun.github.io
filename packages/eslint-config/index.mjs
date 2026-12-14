import path from 'node:path';

import js from '@eslint/js';
import react from '@eslint-react/eslint-plugin';
import next from '@next/eslint-plugin-next';
import ts from '@typescript-eslint/eslint-plugin';
import prettier from 'eslint-config-prettier/flat';
import turbo from 'eslint-config-turbo/flat';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import { importX } from 'eslint-plugin-import-x';
import hooks from 'eslint-plugin-react-hooks';
import { configs as regexpConfigs } from 'eslint-plugin-regexp';
import globals from 'globals';

const importRules = {
  'import-x/order': [
    'error',
    {
      groups: [
        'builtin',
        'external',
        'internal',
        ['parent', 'sibling', 'index'],
        'type',
        'unknown',
      ],
      pathGroups: [
        {
          pattern: '{react*,react*/**}',
          group: 'external',
          position: 'before',
        },
        { pattern: '{@/**}', group: 'internal' },
      ],
      pathGroupsExcludedImportTypes: ['react'],
      'newlines-between': 'always',
      alphabetize: { order: 'asc', caseInsensitive: true },
    },
  ],
  'import-x/newline-after-import': 'error',
  'import-x/no-self-import': 'error',
  'import-x/no-cycle': 'error',
  'import-x/no-absolute-path': 'error',
  'import-x/no-named-as-default-member': 'error',
};

// Editors show rule violations as warnings. CI and commit hooks use --max-warnings 0.
function warnOnViolations(config) {
  if (!config.rules) return config;

  const rules = Object.fromEntries(
    Object.entries(config.rules).map(([rule, value]) => {
      const [severity, ...options] = Array.isArray(value) ? value : [value];

      return [
        rule,
        [
          severity === 'error' || severity === 2 ? 'warn' : severity,
          ...options,
        ],
      ];
    }),
  );

  return { ...config, rules };
}

export function workspaceConfig(root) {
  const apps = ['apps/devlog', 'apps-lecture/zoom-clone'];

  return [
    {
      ignores: [
        '**/node_modules/',
        '**/.next/',
        '**/dist/',
        '**/out/',
        '**/.turbo/',
        '**/.*/',
        '!**/.github/',
        '**/next-env.d.ts',
      ],
    },
    js.configs.recommended,
    ...turbo,
    regexpConfigs['flat/recommended'],
    {
      files: ['**/*.{js,cjs,mjs,jsx,ts,tsx}'],
      languageOptions: { globals: globals.node },
      plugins: { 'import-x': importX },
      rules: importRules,
    },
    ...apps.map((app) => ({
      files: [app + '/**/*.{jsx,js,ts,tsx}'],
      settings: {
        'import-x/resolver-next': [
          createTypeScriptImportResolver({
            project: path.join(root, app, 'tsconfig.json'),
          }),
        ],
      },
    })),
    ...ts.configs['flat/recommended-type-checked'].map((config) => ({
      ...config,
      files: ['**/*.{ts,tsx}'],
    })),
    {
      files: ['**/*.{ts,tsx}'],
      languageOptions: {
        parserOptions: { project: true, tsconfigRootDir: root },
      },
    },
    {
      files: ['**/*.{tsx,jsx}'],
      languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
      plugins: { '@eslint-react': react, 'react-hooks': hooks },
      rules: {
        'no-restricted-syntax': [
          'error',
          {
            selector: `JSXText[raw=/['">}]/]`,
            message: 'Escape reserved characters in JSX text.',
          },
        ],
        '@eslint-react/no-missing-key': 'error',
        '@eslint-react/jsx-no-comment-textnodes': 'error',
        '@eslint-react/jsx-no-children-prop': 'error',
        '@eslint-react/dom-no-unsafe-target-blank': 'error',
        '@eslint-react/dom-no-dangerously-set-innerhtml-with-children': 'error',
        '@eslint-react/dom-no-unknown-property': 'error',
        '@eslint-react/dom-no-render-return-value': 'error',
        '@eslint-react/dom-no-find-dom-node': 'error',
        '@eslint-react/no-direct-mutation-state': 'error',
        '@eslint-react/no-missing-component-display-name': 'error',
        '@eslint-react/no-unsafe-component-will-mount': 'error',
        '@eslint-react/no-unsafe-component-will-receive-props': 'error',
        '@eslint-react/no-unsafe-component-will-update': 'error',
        'react-hooks/rules-of-hooks': 'error',
        'react-hooks/exhaustive-deps': 'error',
      },
    },
    {
      files: ['apps/devlog/**/*.{js,jsx,ts,tsx}'],
      languageOptions: { globals: globals.browser },
      plugins: { '@next/next': next },
      settings: { next: { rootDir: path.join(root, 'apps/devlog') } },
      rules: next.configs.recommended.rules,
    },
    {
      files: ['apps-lecture/zoom-clone/src/public/**/*.{ts,js}'],
      languageOptions: { globals: globals.browser },
    },
    {
      files: ['**/*.spec.{js,jsx,ts,tsx}'],
      languageOptions: { globals: globals.jest },
    },
    prettier,
  ].map(warnOnViolations);
}
