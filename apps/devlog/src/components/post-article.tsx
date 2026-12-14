import dayjs from 'dayjs';
import htmlParse from 'html-react-parser';

import type { PostContentData } from '@/content/post-types';

export function PostArticle({ post }: { post: PostContentData }) {
  return (
    <section>
      <h2>{post.title}</h2>
      <p>
        <span>{dayjs(post.createdAt).format()}</span>
        <span>{dayjs(post.updatedAt).format()}</span>
      </p>
      <div>{htmlParse(post.content)}</div>
    </section>
  );
}
