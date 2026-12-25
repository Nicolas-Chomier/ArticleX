import { NavLink, Outlet } from 'react-router';
import { TitleBar } from '../../components/TitleBar/TitleBar';
import { NAV_LINKS } from '../../lib/constants/navigation';
import styles from './RootLayout.module.css';

/** "Shell" de l'app : trois îlots posés sur un cadre translucide, barre de titre, navigation et page courante. */
export function RootLayout() {
  return (
    <div className={styles.shell}>
      <TitleBar title="ArticleX" />

      <div className={styles.body}>
        <nav className={styles.sidebar}>
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end className={styles.link}>
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <path d={link.icon} />
              </svg>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
