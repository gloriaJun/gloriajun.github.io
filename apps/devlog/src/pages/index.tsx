import { PostList } from '@/components/post-list';
import { getAllPostData } from '@/content/posts';

import type { GetStaticProps, InferGetStaticPropsType } from 'next';

export const getStaticProps = (() => ({
  props: { posts: getAllPostData() },
})) satisfies GetStaticProps;

export default function Home({
  posts,
}: InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <div>
      <h1>Home</h1>
      <PostList posts={posts} />
    </div>
  );
}
