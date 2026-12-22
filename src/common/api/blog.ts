export type BlogPost = {
  title: string;
  url: string;
  summary: string;
  imageUrl: string | null;
  publishedAt: string;
  readTime: number | null;
};

const baseUrl = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, '');
const cacheKey = 'laetipark.blog.posts.v1';

const isPost = (value: unknown): value is BlogPost => {
  if (!value || typeof value !== 'object') return false;
  const post = value as Partial<BlogPost>;

  return (
    typeof post.title === 'string' &&
    !!post.title.trim() &&
    typeof post.url === 'string' &&
    post.url.startsWith('https://blex.me/@laetipark/') &&
    typeof post.summary === 'string' &&
    (post.imageUrl === null ||
      (typeof post.imageUrl === 'string' &&
        post.imageUrl.startsWith('https://blex.me/resources/media/'))) &&
    typeof post.publishedAt === 'string' &&
    Number.isFinite(Date.parse(post.publishedAt)) &&
    (post.readTime === null ||
      (typeof post.readTime === 'number' &&
        Number.isInteger(post.readTime) &&
        post.readTime > 0))
  );
};

const parsePosts = (value: unknown): BlogPost[] => {
  if (
    !value ||
    typeof value !== 'object' ||
    !('posts' in value) ||
    !Array.isArray(value.posts) ||
    !value.posts.every(isPost)
  ) {
    throw new Error('올바른 블로그 글 목록이 아닙니다.');
  }
  return value.posts;
};

async function requestPosts(url: string, signal: AbortSignal) {
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
  });
  if (!response.ok) throw new Error('블로그 글 목록을 불러오지 못했습니다.');
  return parsePosts(await response.json());
}

export async function loadBlogPosts(signal: AbortSignal) {
  if (baseUrl) {
    try {
      const posts = await requestPosts(baseUrl + '/blog/posts', signal);
      try {
        localStorage.setItem(cacheKey, JSON.stringify({ posts }));
      } catch {
        // 저장소가 제한된 환경에서도 API 응답을 표시한다.
      }
      return { posts, source: 'live' } as const;
    } catch (error) {
      if (signal.aborted) throw error;
      try {
        const saved = localStorage.getItem(cacheKey);
        if (saved) {
          return {
            posts: parsePosts(JSON.parse(saved)),
            source: 'cached',
          } as const;
        }
      } catch {
        // 저장된 목록을 읽지 못하면 배포본에 포함된 공개 목록을 사용한다.
      }
    }
  }
  const posts = await requestPosts('/blog-posts.json', signal);
  return { posts, source: baseUrl ? 'cached' : 'static' } as const;
}
