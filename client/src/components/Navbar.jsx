import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import styles from './Navbar.module.css';

const links = [
  { to: '/', label: 'Home' },
  { to: '/sizer', label: 'Size & Price' },
  { to: '/inquiry', label: 'Inquiry' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className={styles.header}>
      <NavLink to="/" className={styles.logo}>
        HEOBI<span>tattoo</span>
      </NavLink>

      <nav className={`${styles.nav} ${open ? styles.navOpen : ''}`}>
        {links.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              [styles.link, isActive ? styles.active : ''].join(' ')
            }
            onClick={() => setOpen(false)}
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <button
        className={styles.burger}
        onClick={() => setOpen((v) => !v)}
        aria-label="메뉴 열기"
      >
        <span className={open ? styles.burgerLineTop : ''} />
        <span className={open ? styles.burgerLineMid : ''} />
        <span className={open ? styles.burgerLineBot : ''} />
      </button>
    </header>
  );
}
