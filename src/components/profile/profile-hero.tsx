import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { profile } from '../../common/data/portfolio';
import { PageBanner } from '../common/page-banner';
import styles from '../../assets/styles/components/profile-hero.module.css';

export const ProfileHero = () => (
  <header id="top">
    <PageBanner
      headingId="portfolio-heading"
      title={`${profile.name}의 포트폴리오`}
      description={profile.headline}
    />
    <div className={styles.toolbar}>
      <nav className={styles.navigation} aria-label="포트폴리오 섹션">
        <a href="#projects">프로젝트</a>
        <a href="#about">소개</a>
        <a href="#skills">기술</a>
        <a href="#history">이력</a>
      </nav>
      <address className={styles.contacts}>
        {profile.contacts.map((contact) => (
          <a
            href={contact.href}
            key={contact.href}
            aria-label={`${contact.label} ${contact.value}`}
            title={contact.value}
            target={contact.external ? '_blank' : undefined}
            rel={contact.external ? 'noreferrer' : undefined}
          >
            <FontAwesomeIcon icon={contact.icon} aria-hidden="true" />
            <span>{contact.label}</span>
          </a>
        ))}
      </address>
    </div>
  </header>
);
