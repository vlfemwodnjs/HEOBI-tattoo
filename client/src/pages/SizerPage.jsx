import { useEffect, useRef, useState } from 'react';
import { createMannequin } from '../lib/mannequin.js';
import { PRICES } from '../data/prices.js';
import styles from './SizerPage.module.css';

function getPriceTier(cm) {
  if (cm <= 0) return null;
  if (cm <= 3) return PRICES[0];
  if (cm <= 5) return PRICES[1];
  if (cm <= 10) return PRICES[2];
  if (cm <= 15) return PRICES[3];
  return PRICES[4];
}

function formatPrice(min, max) {
  const fmt = (n) => (n / 10000).toFixed(0) + '만원';
  return max ? `${fmt(min)} ~ ${fmt(max)}` : `${fmt(min)} ~`;
}

function ContactLinks() {
  return (
    <div className={styles.contactBox}>
      <a href="tel:010-9935-1661" className={styles.contactItem}>
        <span className={styles.contactPlatform}>Tel</span>
        <span className={styles.contactHandle}>010-9935-1661</span>
      </a>
      <a href="https://instagram.com/heobi.tattoo.diary" target="_blank" rel="noreferrer" className={styles.contactItem}>
        <span className={styles.contactPlatform}>Instagram</span>
        <span className={styles.contactHandle}>@heobi.tattoo.diary</span>
      </a>
    </div>
  );
}

const MODES = [
  { key: 'length', label: '길이' },
  { key: 'circumference', label: '둘레' },
  { key: 'design', label: '도안 올리기' },
];

const isTouch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

export default function SizerPage() {
  const containerRef = useRef(null);
  const apiRef = useRef(null);
  const fileRef = useRef(null);

  const [mode, setMode] = useState('length');
  const [phase, setPhase] = useState('empty');
  const [cm, setCm] = useState(0);
  const [count, setCount] = useState(0);
  const [showContact, setShowContact] = useState(false);

  const [modelHeight, setModelHeight] = useState(170);
  const [heightEditing, setHeightEditing] = useState(false);
  const [heightDraft, setHeightDraft] = useState(170);

  const [designLoaded, setDesignLoaded] = useState(false);
  const [designPhase, setDesignPhase] = useState('empty');
  const [designSizeCm, setDesignSizeCm] = useState(8);
  const [designRotation, setDesignRotation] = useState(0);
  const [savedCircumference, setSavedCircumference] = useState(0);

  const cmRef = useRef(0);
  const prevModeRef = useRef('length');
  useEffect(() => { cmRef.current = cm; }, [cm]);

  useEffect(() => {
    if (!containerRef.current) return;
    const api = createMannequin(containerRef.current, {
      accent: '#9b7ea8',
      bodyColor: '#F0EAF5',
      shadowOpacity: 0.14,
      modelHeightCm: modelHeight,
      onUpdate: (st) => {
        if (st.mode === 'design') {
          setDesignPhase(st.phase);
          setCm(st.cm);
          return;
        }
        setPhase(st.phase);
        setCm(st.cm);
        setCount(st.count);
        if (st.phase !== 'done') setShowContact(false);
      },
    });
    apiRef.current = api;
    return () => api.dispose();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    apiRef.current?.setModelHeight(modelHeight);
  }, [modelHeight]);

  useEffect(() => {
    const api = apiRef.current; if (!api) return;
    if (mode === 'design' && prevModeRef.current === 'circumference' && cmRef.current > 0) {
      setSavedCircumference(cmRef.current);
      const data = api.getCircumferenceData();
      if (data && data.diameterCm > 0) {
        const autoSize = Math.min(30, Math.max(2, Math.round(data.diameterCm * 2) / 2));
        setDesignSizeCm(autoSize);
        api.setDecalSizeCm(autoSize);
      }
    }
    prevModeRef.current = mode;
    api.setMode(mode);
    setPhase('empty'); setCm(0); setCount(0);
    setShowContact(false); setDesignPhase('empty');
  }, [mode]);

  const onFileChange = (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      apiRef.current?.setDesignTexture(url, img.naturalHeight / img.naturalWidth);
      apiRef.current?.setDecalSizeCm(designSizeCm);
    };
    img.src = url;
    setDesignLoaded(true);
    setDesignPhase('empty');
    setShowContact(false);
  };

  const removeDesign = () => {
    setDesignLoaded(false);
    setDesignPhase('empty');
    setDesignSizeCm(8);
    setDesignRotation(0);
    setShowContact(false);
    setCm(0);
    apiRef.current?.clearDecal();
    if (fileRef.current) fileRef.current.value = '';
  };

  const confirmHeight = () => {
    const h = Math.min(210, Math.max(140, heightDraft));
    setModelHeight(h);
    setHeightDraft(h);
    setHeightEditing(false);
  };

  const tier = getPriceTier(cm);
  const isDone = mode === 'length' ? phase === 'done' : phase === 'measuring' && count >= 3;

  const measureHint = mode === 'length'
    ? (phase === 'empty' ? <>마네킹을 돌리고 <b>두 지점</b>을 탭하세요</> : <>끝점을 탭하세요</>)
    : (phase === 'empty' ? <>마네킹을 돌리고 둘레를 따라 <b>여러 지점</b>을 탭하세요</> : <><b>{count}개</b> 지점 찍힘 — 계속 탭하거나 아래에서 확인하세요</>);

  return (
    <main className={styles.main}>
      <section className={styles.header}>
        <p className={styles.label}>Tattoo Sizer</p>
        <h1 className={styles.title}>몸 위에서<br />직접 재보세요</h1>
        <p className={styles.desc}>
          마네킹을 드래그해 돌리고, 원하는 부위를 측정하면<br />사이즈와 예상 가격을 확인할 수 있습니다.
        </p>
      </section>

      <section className={styles.viewer}>
        <div className={styles.card}>

          {/* Brand + height */}
          <div className={styles.cardTop}>
            <span className={styles.brand}>HEOBI</span>
            <div className={styles.cardTopRight}>
              {heightEditing ? (
                <div className={styles.heightControl}>
                  <span className={styles.heightLabel}>키</span>
                  <input
                    type="number" min="140" max="210" step="1"
                    value={heightDraft}
                    onChange={e => setHeightDraft(Number(e.target.value))}
                    onKeyDown={e => e.key === 'Enter' && confirmHeight()}
                    className={styles.heightInput}
                    autoFocus
                  />
                  <span className={styles.heightLabel}>cm</span>
                  <button className={styles.heightConfirmBtn} onClick={confirmHeight}>확인</button>
                </div>
              ) : (
                <div className={styles.heightControl}>
                  <span className={styles.heightLabel}>키 {modelHeight}cm</span>
                  <button className={styles.heightSetBtn} onClick={() => { setHeightDraft(modelHeight); setHeightEditing(true); }}>설정</button>
                </div>
              )}
              {phase !== 'empty' && mode !== 'design' && (
                <button className={styles.resetBtn} onClick={() => { apiRef.current?.reset(); setPhase('empty'); setCm(0); setCount(0); }}>RESET</button>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className={styles.tabs}>
            {MODES.map(m => (
              <button
                key={m.key}
                className={`${styles.tab} ${mode === m.key ? styles.tabActive : ''}`}
                onClick={() => setMode(m.key)}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Mode guide */}
          <p className={styles.modeGuide}>
            {mode === 'length' && (isTouch
              ? '두 손가락으로 마네킹을 돌리고 · 두 지점을 탭해 길이를 측정'
              : '드래그로 마네킹을 돌리고 · 두 지점을 탭해 길이를 측정')}
            {mode === 'circumference' && (isTouch
              ? '두 손가락으로 마네킹을 돌리고 · 부위 둘레를 따라 점을 탭하세요'
              : '마네킹을 돌리고 · 부위 둘레를 따라 점을 탭하세요 · 3개 이상이면 면이 채워집니다')}
            {mode === 'design' && (isTouch
              ? '도안을 올리고 · 두 손가락으로 돌린 뒤 탭해서 도안을 붙이세요'
              : '도안을 올리고 · 마네킹 위를 탭해 붙여보세요')}
          </p>

          {/* 3D scene */}
          <div className={styles.sceneWrap} ref={containerRef} />

          {/* Panel */}
          <div className={styles.panel}>

            {/* Length / Circumference */}
            {mode !== 'design' && (
              <>
                <div className={styles.dataRow}>
                  <span className={styles.dataLabel}>{mode === 'length' ? '측정 길이' : '둘레'}</span>
                  <span className={styles.dataVal}>{cm > 0 ? `${cm.toFixed(1)} cm` : '—'}</span>
                </div>
                <div className={styles.dataRow}>
                  <span className={styles.dataLabel}>사이즈</span>
                  <span className={styles.dataVal}>{isDone && tier ? `${tier.labelKo} (${tier.rangeDescription})` : '—'}</span>
                </div>
                <div className={styles.dataRowTotal}>
                  <span className={styles.totalLabel}>가격 범위</span>
                  <span className={styles.totalPrice}>{isDone && tier ? formatPrice(tier.minPrice, tier.maxPrice) : '—'}</span>
                </div>
                {isDone ? (
                  <>
                    <button className={styles.ctaBtn} onClick={() => setShowContact(v => !v)}>
                      {showContact ? '닫기' : '상담 문의하기'}
                    </button>
                    {showContact && <ContactLinks />}
                  </>
                ) : (
                  <p className={styles.hint}>{measureHint}</p>
                )}
              </>
            )}

            {/* Design / Decal */}
            {mode === 'design' && (
              <div className={styles.designPanel}>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onFileChange} />

                {!designLoaded ? (
                  <button className={styles.uploadBtn} onClick={() => fileRef.current?.click()}>
                    + 도안 이미지 업로드
                  </button>
                ) : (
                  <>
                    <div className={styles.scaleRow}>
                      <span className={styles.dataLabel}>크기</span>
                      <input
                        type="range" min="2" max="30" step="0.5" value={designSizeCm}
                        onChange={e => { const v = Number(e.target.value); setDesignSizeCm(v); apiRef.current?.setDecalSizeCm(v); }}
                        className={styles.slider}
                      />
                      <span className={styles.dataVal}>{designSizeCm}cm</span>
                    </div>
                    <div className={styles.scaleRow}>
                      <span className={styles.dataLabel}>회전</span>
                      <input
                        type="range" min="0" max="360" step="1" value={designRotation}
                        onChange={e => { const v = Number(e.target.value); setDesignRotation(v); apiRef.current?.setDecalRotation(v * Math.PI / 180); }}
                        className={styles.slider}
                      />
                      <span className={styles.dataVal}>{designRotation}°</span>
                    </div>

                    {designPhase === 'empty' ? (
                      <>
                        <p className={styles.hint}>마네킹을 탭해서 위치를 지정하세요</p>
                        {savedCircumference > 0 && (
                          <button
                            className={styles.autoPlaceBtn}
                            onClick={() => {
                              const ok = apiRef.current?.placeDecalFromCircumference();
                              if (ok) setDesignPhase('placed');
                            }}
                          >
                            둘레 면에 자동 배치
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        <div className={styles.dataRow}>
                          <span className={styles.dataLabel}>도안 크기</span>
                          <span className={styles.dataVal}>{cm > 0 ? `${cm.toFixed(1)} cm` : '—'}</span>
                        </div>
                        <div className={styles.dataRow}>
                          <span className={styles.dataLabel}>사이즈</span>
                          <span className={styles.dataVal}>{tier ? `${tier.labelKo} (${tier.rangeDescription})` : '—'}</span>
                        </div>
                        {savedCircumference > 0 && (
                          <div className={styles.dataRow}>
                            <span className={styles.dataLabel}>둘레 커버리지</span>
                            <span className={styles.dataVal}>
                              {Math.min(100, (designSizeCm / savedCircumference * 100)).toFixed(0)}%
                              <span className={styles.dataValSub}> / {savedCircumference.toFixed(1)}cm</span>
                            </span>
                          </div>
                        )}
                        <div className={styles.dataRowTotal}>
                          <span className={styles.totalLabel}>가격 범위</span>
                          <span className={styles.totalPrice}>{tier ? formatPrice(tier.minPrice, tier.maxPrice) : '—'}</span>
                        </div>
                        <button className={styles.ctaBtn} onClick={() => setShowContact(v => !v)}>
                          {showContact ? '닫기' : '상담 문의하기'}
                        </button>
                        {showContact && <ContactLinks />}
                      </>
                    )}

                    <button className={styles.uploadBtn} onClick={removeDesign}>이미지 제거</button>
                  </>
                )}
              </div>
            )}

          </div>
        </div>
      </section>

      {/* Price table */}
      <section className={styles.priceSection}>
        <p className={styles.priceLabel}>Price Guide</p>
        <div className={styles.priceTable}>
          <div className={styles.priceHead}>
            <span>Size</span><span>Range</span><span>Price</span><span>Note</span>
          </div>
          {PRICES.map((p) => (
            <div key={p.size} className={styles.priceRow}>
              <div className={styles.priceSize}>
                <span className={styles.priceSizeKo}>{p.labelKo}</span>
                <span className={styles.priceSizeEn}>{p.labelEn}</span>
              </div>
              <div className={styles.priceRange}>{p.rangeDescription}</div>
              <div className={styles.priceVal}>{formatPrice(p.minPrice, p.maxPrice)}</div>
              <div className={styles.priceNote}>{p.note}</div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
