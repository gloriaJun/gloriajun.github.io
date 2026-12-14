import { PostArticle } from '@/components/post-article';
import { getAllPostData, getPostData } from '@/content/posts';

import type { PostContentData } from '@/content/post-types';
import type {
  GetStaticPaths,
  GetStaticProps,
  InferGetStaticPropsType,
} from 'next';

type PostParams = { id: string[] };

export const getStaticPaths = (() => ({
  paths: getAllPostData().map(({ id }) => ({
    params: { id: id.split('/') },
  })),
  fallback: false,
})) satisfies GetStaticPaths<PostParams>;

export const getStaticProps: GetStaticProps<
  { post: PostContentData },
  PostParams
> = async ({ params }) => {
  if (!params?.id.length) {
    return { notFound: true };
  }

  return { props: { post: await getPostData(params.id) } };
};

export default function Post({
  post,
}: InferGetStaticPropsType<typeof getStaticProps>) {
  return <PostArticle post={post} />;
}
