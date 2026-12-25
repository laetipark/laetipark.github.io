import styles from '../../assets/styles/components/page-banner.module.css';

type PageBannerProps = {
  headingId: string;
  title: string;
  description: string;
};

export const PageBanner = ({
  headingId,
  title,
  description,
}: PageBannerProps) => (
  <section className={styles.banner} aria-labelledby={headingId}>
    <h1 id={headingId}>{title}</h1>
    <p>{description}</p>
  </section>
);
