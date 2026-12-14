import { copyFileSync, globSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const postsDirectory = fileURLToPath(
  new URL('../../../content/posts/', import.meta.url),
);
const publicImagesDirectory = fileURLToPath(
  new URL('../public/post-images/', import.meta.url),
);

rmSync(publicImagesDirectory, { force: true, recursive: true });

const images = globSync('**/images/**/*.{avif,gif,jpeg,jpg,png,svg,webp}', {
  cwd: postsDirectory,
  withFileTypes: true,
});

for (const image of images) {
  if (!image.isFile()) {
    continue;
  }

  const source = path.join(image.parentPath, image.name);
  const destination = path.join(
    publicImagesDirectory,
    path.relative(postsDirectory, source),
  );
  mkdirSync(path.dirname(destination), { recursive: true });
  copyFileSync(source, destination);
}
