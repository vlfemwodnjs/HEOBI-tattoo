import { Link } from 'react-router-dom';
import styles from './HomePage.module.css';

function FloralDeco() {
  return (
    <svg className={styles.floralSvg} viewBox="0 0 300 600" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      {/* Main vine stem */}
      <path d="M150 580 C148 520, 160 480, 145 420 C130 360, 165 320, 150 260 C135 200, 160 160, 148 100 C140 60, 155 30, 150 10" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round"/>
      {/* Leaves and flourishes */}
      <path d="M150 420 C130 400, 95 405, 80 385 C70 370, 85 350, 105 360 C120 368, 130 380, 145 395" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" fill="none"/>
      <path d="M150 420 C170 400, 205 405, 220 385 C230 370, 215 350, 195 360 C180 368, 170 380, 155 395" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" fill="none"/>
      {/* Upper branch left */}
      <path d="M148 280 C128 265, 100 270, 88 250 C80 235, 92 218, 110 228 C124 236, 135 252, 147 268" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" fill="none"/>
      {/* Upper branch right */}
      <path d="M150 300 C170 285, 195 290, 208 272 C216 258, 204 240, 186 250 C172 258, 162 272, 151 288" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" fill="none"/>
      {/* Small flowers */}
      <circle cx="82" cy="382" r="4" stroke="currentColor" strokeWidth="0.8" fill="none"/>
      <circle cx="82" cy="382" r="1.5" fill="currentColor" opacity="0.5"/>
      <circle cx="220" cy="382" r="4" stroke="currentColor" strokeWidth="0.8" fill="none"/>
      <circle cx="220" cy="382" r="1.5" fill="currentColor" opacity="0.5"/>
      <circle cx="86" cy="246" r="3.5" stroke="currentColor" strokeWidth="0.8" fill="none"/>
      <circle cx="86" cy="246" r="1.2" fill="currentColor" opacity="0.5"/>
      <circle cx="210" cy="268" r="3.5" stroke="currentColor" strokeWidth="0.8" fill="none"/>
      <circle cx="210" cy="268" r="1.2" fill="currentColor" opacity="0.5"/>
      {/* Top bloom */}
      <circle cx="150" cy="18" r="8" stroke="currentColor" strokeWidth="0.8" fill="none"/>
      <path d="M150 10 C146 4, 138 2, 136 8 C134 14, 142 18, 150 18 C158 18, 166 14, 164 8 C162 2, 154 4, 150 10" stroke="currentColor" strokeWidth="0.7" fill="none"/>
      {/* Tiny dots along stem */}
      <circle cx="152" cy="480" r="1.5" fill="currentColor" opacity="0.3"/>
      <circle cx="147" cy="370" r="1.5" fill="currentColor" opacity="0.3"/>
      <circle cx="151" cy="200" r="1.5" fill="currentColor" opacity="0.3"/>
      <circle cx="149" cy="130" r="1.5" fill="currentColor" opacity="0.3"/>
    </svg>
  );
}

export default function HomePage() {
  return (
    <main className={styles.main}>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <p className={styles.label}>Seoul · Hongdae</p>
          <h1 className={styles.title}>
            <span>HEOBI</span>
            <em>tattoo</em>
          </h1>
          <p className={styles.tagline}>Whimsical · Vintage · Fine Line</p>

          <nav className={styles.heroNav}>
            <Link to="/sizer" className={styles.heroNavLink}>Size &amp; Price</Link>
            <span className={styles.heroNavDot}>·</span>
            <Link to="/inquiry" className={styles.heroNavLink}>Inquiry</Link>
          </nav>
        </div>

        <div className={styles.deco}>
          <FloralDeco />
        </div>
      </section>

      <section className={styles.philosophy}>
        <div className={styles.philosophyGrid}>
          <div className={styles.philosophyText}>
            <h2 className={styles.sectionTitle}>About</h2>
            <p>
              허비(虛費)란 보통 의미 없이 낭비되는 시간을 뜻합니다.<br />
              하지만 HEOBI는 그 안에서 다른 것을 봅니다.
            </p>
            <p>
              멍하니 창문 밖을 바라보던 오후, 아무것도 하지 않았던 주말 아침—
              그 순간들이 당신을 만들어 왔습니다.
            </p>
            <p>
              타투는 그 흔적을 피부 위에 새깁니다.<br />
              의미 없어 보였던 시간의 증거로.
            </p>
          </div>
          <div className={styles.philosophyQuote}>
            <blockquote>
              "모든 순간은<br />
              지나간 후에야<br />
              의미를 얻는다"
            </blockquote>
          </div>
        </div>
      </section>

    </main>
  );
}
