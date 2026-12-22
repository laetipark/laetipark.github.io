import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { faTerminal } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { activities, educationItems, profile } from './common/data/portfolio';
import { ThemeToggle } from './components/common/theme-toggle';
import { AppShell } from './components/layout/app-shell';
import { ProfileHero } from './components/profile/profile-hero';
import { ProjectSection } from './components/projects/project-section';
import { SkillSection } from './components/skills/skill-section';
import { SummarySection } from './components/summary/summary-section';
import { TimelineSection } from './components/timeline/timeline-section';
import { BlogPage } from './pages/blog/blog-page';
import { ChatLaetusPage } from './pages/chatlaetus/chatlaetus-page';
import styles from './assets/styles/app.module.css';

const routes = {
  '/': '블로그',
  '/portfolio': '포트폴리오',
  '/chat': 'Chat Laetus',
} as const;
type RoutePath = keyof typeof routes;

function currentRoute(): RoutePath {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/chat' || path === '/portfolio') return path;
  if (
    path === '/' &&
    /^#(projects|about|skills|history)$/.test(window.location.hash)
  ) {
    return '/portfolio';
  }
  return '/';
}

const PortfolioPage = ({ onOpenChat }: { onOpenChat: () => void }) => (
  <>
    <ProfileHero onOpenChat={onOpenChat} />
    <ProjectSection onOpenChat={onOpenChat} />
    <SummarySection />
    <SkillSection />
    <div className={styles.history} id="history">
      <TimelineSection title="학력" items={educationItems} />
      <TimelineSection title="자격 · 활동" items={activities} />
    </div>
  </>
);

const App = () => {
  const [route, setRoute] = useState(currentRoute);

  useEffect(() => {
    const handlePopState = () => setRoute(currentRoute());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    document.title =
      route === '/'
        ? '박동훈의 개발 블로그 · Laetipark'
        : routes[route] + ' · Laetipark';
    if (route === '/portfolio' && window.location.hash) {
      if (window.location.pathname === '/') {
        window.history.replaceState(
          null,
          '',
          route + window.location.search + window.location.hash,
        );
      }
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    }
  }, [route]);

  const navigate = useCallback((path: RoutePath) => {
    if (window.location.pathname !== path || window.location.hash) {
      window.history.pushState({ from: currentRoute() }, '', path);
    }
    setRoute(path);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const follow = (event: MouseEvent<HTMLAnchorElement>, path: RoutePath) => {
    if (
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    event.preventDefault();
    navigate(path);
  };
  const chatOrigin =
    window.history.state?.from === '/portfolio' ? '/portfolio' : '/';
  const openChat = () => navigate('/chat');

  return (
    <>
      {route === '/chat' ? (
        <ChatLaetusPage
          homeLabel={routes[chatOrigin]}
          onNavigateHome={() => navigate(chatOrigin)}
        />
      ) : (
        <AppShell variant={route === '/' ? 'blog' : 'portfolio'}>
          <header className={styles.masthead}>
            <a
              className={styles.brand}
              href="/"
              onClick={(event) => follow(event, '/')}
            >
              <span>
                <FontAwesomeIcon icon={faTerminal} />
              </span>
              Laetipark
            </a>
            <nav aria-label="주요 메뉴">
              {(Object.keys(routes) as RoutePath[]).map((path) => (
                <a
                  key={path}
                  href={path}
                  aria-current={path === route ? 'page' : undefined}
                  onClick={(event) => follow(event, path)}
                >
                  {routes[path]}
                </a>
              ))}
            </nav>
          </header>
          {route === '/' ? (
            <BlogPage onOpenChat={openChat} />
          ) : (
            <PortfolioPage onOpenChat={openChat} />
          )}
          <footer className={styles.footer}>
            <span>박동훈 · Laetipark</span>
            <nav className={styles.footerLinks} aria-label="연락처">
              {profile.contacts.map((contact) => (
                <a
                  href={contact.href}
                  key={contact.href}
                  target={contact.external ? '_blank' : undefined}
                  rel={contact.external ? 'noreferrer' : undefined}
                >
                  {contact.label}
                </a>
              ))}
            </nav>
          </footer>
        </AppShell>
      )}
      <ThemeToggle />
    </>
  );
};

export default App;
