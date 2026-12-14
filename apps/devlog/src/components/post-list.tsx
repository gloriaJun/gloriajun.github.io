import dayjs from 'dayjs';
import Link from 'next/link';

import type { PostListItem } from '@/content/post-types';

export function PostList({ posts }: { posts: PostListItem[] }) {
  return (
    <section>
      <h2>Blog List</h2>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>
            <Link href={`/posts/${post.id}`}>
              <h4>{post.title}</h4>
            </Link>
            <p>tags: {post.tags?.toString()}</p>
            <p>date: {dayjs(post.createdAt).format()}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
