import { useEffect, useMemo, useRef, useState } from 'react';

import { faGithub } from '@fortawesome/free-brands-svg-icons';
import {
  faChevronDown,
  faChevronLeft,
  faChevronRight,
  faClock,
  faMagnifyingGlass,
  faRss,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { loadBlogPosts } from '../../common/api/blog';
import {
  categories,
  describePost,
  type BlogCategory,
} from '../../common/data/blog';
import { profile } from '../../common/data/portfolio';
import { PageBanner } from '../../components/common/page-banner';
import avatar from '../../assets/styles/components/profile-avatar.module.css';
import styles from '../../assets/styles/pages/blog-page.module.css';

const pageSize = 10;
const postDate = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});
const author = 'https://blex.me/@laetipark';
const topicCovers: Record<BlogCategory, string> = {
  '전체 글': styles.notes,
  프로젝트: styles.town,
  '백엔드 · API': styles.server,
  '서버 · 인프라': styles.server,
  '웹 개발': styles.code,
  '데이터 분석': styles.chart,
  알고리즘: styles.tree,
  '학습 기록': styles.notes,
};

function PostCover({ post }: { post: ReturnType<typeof describePost> }) {
  const cover = /SEO/i.test(post.title)
    ? styles.searchCover
    : /프로그래머스/.test(post.title)
      ? styles.code
      : /백준|교과서/.test(post.title)
        ? styles.books
        : topicCovers[post.category];
  return (
    <span className={`${styles.cover} ${cover}`} aria-hidden="true">
      {post.imageUrl && (
        <img
          key={post.imageUrl}
          referrerPolicy="no-referrer"
          src={post.imageUrl}
          alt=""
          loading="lazy"
          onError={(event) => {
            event.currentTarget.hidden = true;
          }}
        />
      )}
    </span>
  );
}

function PostRow({ post }: { post: ReturnType<typeof describePost> }) {
  return (
    <article className={styles.post}>
      <a
        className={styles.postLink}
        href={post.url}
        target="_blank"
        rel="noreferrer"
      >
        <h3>{post.title}</h3>
        {post.summary && <p>{post.summary}</p>}
        <PostCover post={post} />
        <div className={styles.meta}>
          <span className={styles.topic}>{post.category}</span>
          <time dateTime={post.publishedAt}>
            {postDate.format(new Date(post.publishedAt))}
          </time>
          {post.readTime !== null && (
            <span>
              <FontAwesomeIcon icon={faClock} /> {post.readTime}분
            </span>
          )}
        </div>
      </a>
    </article>
  );
}

function Pagination({
  page,
  pages,
  changePage,
}: {
  page: number;
  pages: number;
  changePage: (next: number) => void;
}) {
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const mobileStart = Math.max(1, Math.min(page - 1, pages - 2));
  return (
    <nav aria-label="글 목록 페이지" className={styles.pagination}>
      <button
        type="button"
        disabled={page === 1}
        aria-label="이전 페이지"
        onClick={() => changePage(page - 1)}
      >
        <FontAwesomeIcon icon={faChevronLeft} />
      </button>
      {Array.from({ length: Math.min(5, pages) }, (_, index) => (
        <button
          key={start + index}
          className={
            start + index < mobileStart || start + index > mobileStart + 2
              ? styles.extraPage
              : undefined
          }
          type="button"
          aria-current={page === start + index ? 'page' : undefined}
          onClick={() => changePage(start + index)}
        >
          {start + index}
        </button>
      ))}
      <button
        type="button"
        disabled={page === pages}
        aria-label="다음 페이지"
        onClick={() => changePage(page + 1)}
      >
        <FontAwesomeIcon icon={faChevronRight} />
      </button>
    </nav>
  );
}

type Feed = Awaited<ReturnType<typeof loadBlogPosts>>;

export const BlogPage = () => {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [category, setCategory] = useState<BlogCategory>('전체 글');
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const heading = useRef<HTMLHeadingElement>(null);
  const categoryToggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    loadBlogPosts(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setFeed(data);
      },
      () => {
        if (!controller.signal.aborted) setFailed(true);
      },
    );
    return () => controller.abort();
  }, [attempt]);

  const posts = useMemo(() => feed?.posts.map(describePost) ?? [], [feed]);
  const term = query.trim().toLowerCase();
  const results = posts.filter(
    (post) =>
      (category === '전체 글' || post.category === category) &&
      [post.title, post.summary, post.project?.title, post.connection].some(
        (field) => field?.toLowerCase().includes(term),
      ),
  );
  const pages = Math.ceil(results.length / pageSize);
  const visiblePosts = results.slice((page - 1) * pageSize, page * pageSize);

  function changePage(next: number) {
    setPage(next);
    const target = categoryToggle.current?.getClientRects().length
      ? categoryToggle.current
      : heading.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start' });
  }

  function retry() {
    setPage(1);
    setFeed(null);
    setFailed(false);
    setAttempt((previous) => previous + 1);
  }

  return (
    <>
      <PageBanner
        headingId="blog-heading"
        title={`${profile.name}의 개발 블로그`}
        description={profile.blogIntro}
      />
      <div className={styles.layout}>
        <aside aria-label="글쓴이와 카테고리">
          <div className={styles.profile}>
            <div className={styles.identity}>
              <span className={avatar.image} aria-hidden="true" />
              <strong>{profile.name}</strong>
            </div>
            <p className={styles.bio}>{profile.bio}</p>
            <div className={styles.social}>
              <a
                href="https://github.com/laetipark"
                target="_blank"
                rel="noreferrer"
              >
                <FontAwesomeIcon icon={faGithub} /> GitHub
              </a>
              <a href={author} target="_blank" rel="noreferrer">
                <FontAwesomeIcon icon={faRss} /> BLEX
              </a>
            </div>
          </div>
          <h2 className={styles.categoryTitle}>카테고리</h2>
          <button
            ref={categoryToggle}
            type="button"
            className={styles.categoryToggle}
            aria-label={`카테고리 · ${category}`}
            aria-expanded={expanded}
            aria-controls="blog-categories"
            onClick={() => setExpanded(!expanded)}
          >
            <span>{category}</span>
            {feed && <span className={styles.count}>{results.length}</span>}
            <FontAwesomeIcon icon={faChevronDown} />
          </button>
          <div
            id="blog-categories"
            className={styles.categories}
            data-open={expanded}
          >
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                aria-controls="blog-posts"
                onClick={() => {
                  setCategory(item);
                  setPage(1);
                  if (expanded) {
                    setExpanded(false);
                    categoryToggle.current?.focus();
                  }
                }}
              >
                {item}
                <span>
                  {feed &&
                    (item === '전체 글'
                      ? posts.length
                      : posts.filter((post) => post.category === item).length)}
                </span>
              </button>
            ))}
          </div>
        </aside>
        <section aria-labelledby="post-heading">
          <div className={styles.toolbar}>
            <h2
              ref={heading}
              id="post-heading"
              tabIndex={-1}
              aria-live="polite"
              aria-atomic="true"
            >
              {term ? '검색 결과' : category}{' '}
              {feed && <span>{results.length}</span>}
            </h2>
            <label className={styles.search}>
              <FontAwesomeIcon icon={faMagnifyingGlass} />
              <input
                type="search"
                aria-label="글 제목, 요약, 프로젝트 검색"
                placeholder="글 검색"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
              />
            </label>
          </div>
          {!feed && !failed && (
            <p className={styles.empty} role="status">
              글을 불러오고 있습니다.
            </p>
          )}
          {failed && (
            <div className={styles.notice} role="alert">
              글을 불러오지 못했습니다.
              <button type="button" onClick={retry}>
                다시 시도
              </button>
              <a href={author + '/posts'} target="_blank" rel="noreferrer">
                BLEX에서 보기
              </a>
            </div>
          )}
          {feed?.source === 'cached' && (
            <div className={styles.notice} role="status">
              최신 글을 불러오지 못해 저장된 목록을 표시합니다.
              <button type="button" onClick={retry}>
                다시 시도
              </button>
            </div>
          )}
          <div id="blog-posts">
            {visiblePosts.map((post) => (
              <PostRow key={post.url} post={post} />
            ))}
          </div>
          {feed && !results.length && (
            <div role="status" className={styles.empty}>
              {posts.length ? (
                <>
                  <p>조건에 맞는 글이 없습니다.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setCategory('전체 글');
                      setPage(1);
                    }}
                  >
                    전체 글 보기
                  </button>
                </>
              ) : (
                '아직 공개된 글이 없습니다.'
              )}
            </div>
          )}
          {pages > 1 && (
            <Pagination page={page} pages={pages} changePage={changePage} />
          )}
          {feed?.source === 'static' && (
            <p className={styles.source} role="status">
              저장된 글 목록입니다.{' '}
              <a href={author + '/posts'} target="_blank" rel="noreferrer">
                BLEX에서 최신 글 보기
              </a>
            </p>
          )}
        </section>
      </div>
    </>
  );
};
