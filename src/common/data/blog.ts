import type { BlogPost } from '../api/blog';
import { projects } from './portfolio';

export const categories = [
  '전체 글',
  '프로젝트',
  '백엔드 · API',
  '서버 · 인프라',
  '웹 개발',
  '데이터 분석',
  '알고리즘',
  '학습 기록',
] as const;

export type BlogCategory = (typeof categories)[number];

export const featuredProjects = ['brawl-tree', 'orsem', 'chat-laetus'].flatMap(
  (id) => projects.filter((project) => project.id === id),
);

function getTopic(title: string): BlogCategory {
  if (/프로그래머스|백준|코딩 테스트|algorithm|알고리즘/i.test(title))
    return '알고리즘';
  if (/인턴십|TIL\b/i.test(title)) return '학습 기록';
  if (/AWS|클라우드|Ubuntu|Nginx|Docker|웹 서버\(Web Server\)/i.test(title))
    return '서버 · 인프라';
  if (/NestJS|Node\.js|데이터베이스|SQL|Redis|API/i.test(title))
    return '백엔드 · API';
  if (/머신러닝|데이터 과학|데이터 분석/i.test(title)) return '데이터 분석';
  if (/javascript|typescript|웹 프로그래밍|SEO|HTML|CSS|React/i.test(title))
    return '웹 개발';
  return '학습 기록';
}

// 글에서 직접 다룬 프로젝트와 기술을 함께 쓰는 프로젝트를 구분한다.
const connections = [
  { pattern: /Redis|레디스/i, id: 'orsem', label: 'Redis 활용' },
  { pattern: /JWT/i, id: 'money-is-money', label: 'JWT 활용' },
  { pattern: /두 좌표 사이 거리/, id: 'lets-go-here', label: '거리 계산 활용' },
  { pattern: /데이터 시각화/, id: 'orsem', label: '차트 구현' },
  { pattern: /익스프레스|Express/i, id: 'chat-laetus', label: 'Express 활용' },
  { pattern: /^NestJS/i, id: 'chat-laetus', label: 'NestJS 활용' },
  { pattern: /^Typescript/i, id: 'brawl-tree', label: 'TypeScript 활용' },
];

export function describePost(post: BlogPost) {
  const title = post.title.toLowerCase();
  const direct = projects.find(
    (item) =>
      title.includes(item.title.split(' · ')[0].toLowerCase()) ||
      (item.id === 'brawl-tree' &&
        title.includes('브롤스타즈 api 전적 사이트')),
  );
  if (direct) {
    return {
      ...post,
      category: '프로젝트' as const,
      project: direct,
      connection: '관련 프로젝트',
    };
  }

  const match = connections.find(({ pattern }) => pattern.test(post.title));
  return {
    ...post,
    category: getTopic(post.title),
    project: match && projects.find(({ id }) => id === match.id),
    connection: match?.label,
  };
}
