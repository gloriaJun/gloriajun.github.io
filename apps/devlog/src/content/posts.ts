import fs from 'node:fs';
import path from 'node:path';

import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';

import type { FrontMatter, PostContentData, PostListItem } from './post-types';

const postsDirectory = path.join(process.cwd(), '../../content/posts');

const markdownExtension = '.md';

type MarkdownNode = {
  type: string;
  url?: string;
  children?: MarkdownNode[];
};

function resolvePostImages(node: MarkdownNode, publicDirectory: string) {
  if (node.type === 'image' && node.url?.startsWith('./images/')) {
    node.url = `${publicDirectory}${node.url.slice(1)}`;
  }

  node.children?.forEach((child) => resolvePostImages(child, publicDirectory));
}

const getMarkdownContent = ((file) => {
  // Read markdown file as string
  const fullPath = path.join(postsDirectory, file);
  const fileContents = fs.readFileSync(fullPath, 'utf8');

  // Use gray-matter to parse the post metadata section
  const { data, ...matterResult } = matter(fileContents);

  return {
    data: data as FrontMatter,
    ...matterResult,
  };
}) satisfies (
  file: string,
) => Omit<ReturnType<typeof matter>, 'data'> & { data: FrontMatter };

export const getAllPostData = (() => {
  // Get file names under the post root directory
  const fileList = fs.readdirSync(postsDirectory, { recursive: true });

  const allPostsData = fileList.reduce((result: Array<PostListItem>, file) => {
    if (typeof file === 'string' && markdownExtension === path.extname(file)) {
      // Remove ".md" from file name to get id
      const id = file.replace(new RegExp(`${markdownExtension}$`), '');
      const matterResult = getMarkdownContent(file);

      result.push({
        id,
        ...matterResult.data,
      });
    }

    return result;
  }, []);

  // Sort posts by date
  return allPostsData.sort((a, b) => {
    if (a.createdAt < b.createdAt) {
      return 1;
    } else {
      return -1;
    }
  });
}) satisfies () => Array<PostListItem>;

export const getPostData = (async (ids) => {
  const id = ids.join('/');
  const matterResult = getMarkdownContent(`${id}${markdownExtension}`);

  const publicDirectory = path.posix.join(
    '/post-images',
    ...ids.slice(0, -1).map(encodeURIComponent),
  );

  // Use remark to convert markdown into HTML string
  const processedContent = await remark()
    .use(() => (tree) => {
      resolvePostImages(tree, publicDirectory);
    })
    .use(html)
    .process(matterResult.content);

  return {
    ...matterResult.data,
    id,
    content: processedContent.toString(),
  };
}) satisfies (ids: string[]) => Promise<PostContentData>;
