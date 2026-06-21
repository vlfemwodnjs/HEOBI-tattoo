import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <p className={styles.brand}>HEOBI tattoo</p>
      <p className={styles.tagline}>흘려보내는 시간도, 그대로 의미가 있다</p>
      <p className={styles.copy}>© {new Date().getFullYear()} HEOBI tattoo. All rights reserved.</p>
    </footer>
  );
}
