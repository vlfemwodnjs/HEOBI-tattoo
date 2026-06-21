import styles from './InquiryPage.module.css';

const CONTACTS = [
  {
    platform: 'Tel',
    handle: '010-9935-1661',
    desc: '전화 또는 문자로 문의주세요',
    href: 'tel:010-9935-1661',
  },
  {
    platform: 'Instagram',
    handle: '@heobi.tattoo.diary',
    desc: 'DM으로 도안 이미지와 함께 문의주세요',
    href: 'https://instagram.com/heobi.tattoo.diary',
  },
];

export default function InquiryPage() {
  return (
    <main className={styles.main}>
      <section className={styles.header}>
        <p className={styles.label}>Inquiry</p>
        <h1 className={styles.title}>문의하기</h1>
        <p className={styles.desc}>
          원하시는 도안이나 스타일을 아래 채널로 편하게 연락주세요.<br />
          참고 이미지가 있으면 함께 보내주시면 더 빠르게 안내드립니다.
        </p>
      </section>

      <section className={styles.contacts}>
        {CONTACTS.map((c) => (
          <a
            key={c.platform}
            href={c.href}
            target="_blank"
            rel="noreferrer"
            className={styles.contactCard}
          >
            <div className={styles.cardTop}>
              <span className={styles.platform}>{c.platform}</span>
              <span className={styles.arrow}>↗</span>
            </div>
            <p className={styles.handle}>{c.handle}</p>
            <p className={styles.cardDesc}>{c.desc}</p>
          </a>
        ))}
      </section>

      <section className={styles.guide}>
        <h2 className={styles.guideTitle}>문의 시 안내해주시면 좋은 것들</h2>
        <ul className={styles.guideList}>
          <li>희망 도안 또는 참고 이미지</li>
          <li>원하는 사이즈 (가로 × 세로 cm)</li>
          <li>시술 부위</li>
          <li>희망 시술 시기</li>
          <li>타투에 담고 싶은 의미</li>
        </ul>
      </section>

      <section className={styles.care}>
        <h2 className={styles.guideTitle}>시술 후 관리 방법</h2>
        <ol className={styles.careList}>
          <li>
            <span className={styles.careStep}>당일</span>
            랩을 3~4시간 유지한 뒤 미온수로 부드럽게 세척하세요.
          </li>
          <li>
            <span className={styles.careStep}>보습</span>
            향료 없는 보습제를 얇게 도포하세요. 하루 2~3회, 완전히 아물 때까지 유지합니다.
          </li>
          <li>
            <span className={styles.careStep}>딱지</span>
            딱지가 생기면 뜯지 말고 자연스럽게 떨어지도록 두세요. 색이 고르지 않을 수 있습니다.
          </li>
          <li>
            <span className={styles.careStep}>수분</span>
            시술 후 2주 이내 수영·사우나·탕욕을 피해주세요.
          </li>
          <li>
            <span className={styles.careStep}>자외선</span>
            야외 활동 시 시술 부위에 자외선 차단제를 도포해 색 바램을 방지하세요.
          </li>
          <li>
            <span className={styles.careStep}>이상 반응</span>
            붓기·분비물이 2~3일 이상 지속되면 즉시 문의주세요.
          </li>
        </ol>
      </section>
    </main>
  );
}
