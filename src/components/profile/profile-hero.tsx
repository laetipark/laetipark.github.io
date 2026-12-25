import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { profile } from '../../common/data/portfolio';
import avatar from '../../assets/styles/components/profile-avatar.module.css';
import styles from '../../assets/styles/components/profile-hero.module.css';

export const ProfileHero = () => (
  <header id="top" className={styles.header}>
    <div className={styles.hero}>
      <span className={avatar.image} aria-hidden="true" />
      <h1 className={styles.name}>{profile.name}</h1>
      <p className={styles.headline}>{profile.headline}</p>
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
    <nav className={styles.navigation} aria-label="포트폴리오 섹션">
      <a href="#projects">프로젝트</a>
      <a href="#about">소개</a>
      <a href="#skills">기술</a>
      <a href="#history">이력</a>
    </nav>
  </header>
);
