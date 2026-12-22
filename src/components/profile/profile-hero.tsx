import {
  faArrowDown,
  faArrowUpRightFromSquare,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { profile } from '../../common/data/portfolio';
import styles from '../../assets/styles/components/profile-hero.module.css';

export const ProfileHero = () => (
  <header className={styles.header}>
    <div className={styles.topbar}>
      <nav className={styles.navigation} aria-label={'포트폴리오 섹션'}>
        <a href={'#projects'}>프로젝트</a>
        <a href={'#about'}>소개</a>
        <a href={'#skills'}>기술</a>
        <a href={'#history'}>이력</a>
      </nav>
    </div>
    <div className={styles.hero} id={'top'}>
      <div className={styles.introduction}>
        <p className={styles.eyebrow}>DEVELOPER</p>
        <h1 className={styles.name}>{profile.name}</h1>
        <p className={styles.headline}>{profile.headline}</p>
        <a className={styles.projectLink} href={'#projects'}>
          프로젝트 보기 <FontAwesomeIcon icon={faArrowDown} />
        </a>
      </div>
      <address className={styles.contacts}>
        <p className={styles.contactHeading}>기록과 연결</p>
        {profile.contacts.map((contact) => (
          <a
            className={styles.contactLink}
            href={contact.href}
            key={contact.href}
            target={contact.external ? '_blank' : undefined}
            rel={contact.external ? 'noreferrer' : undefined}
          >
            <span>
              <FontAwesomeIcon icon={contact.icon} aria-hidden={'true'} />{' '}
              {contact.label}
            </span>
            <span className={styles.contactValue}>{contact.value}</span>
            {contact.external && (
              <FontAwesomeIcon
                className={styles.externalIcon}
                icon={faArrowUpRightFromSquare}
                aria-hidden={'true'}
              />
            )}
          </a>
        ))}
      </address>
    </div>
  </header>
);
