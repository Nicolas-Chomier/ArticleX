import { NavLink, Outlet } from 'react-router';
import { TitleBar } from '../../components/TitleBar/TitleBar';
import styles from './RootLayout.module.css';

const links = [
  { to: '/', label: 'Accueil' },
  { to: '/settings', label: 'Paramètres' },
];

/** "Shell" de l'app : fenêtre arrondie + barre de titre + navigation + page courante. */
export function RootLayout() {
  return (
    <div className={styles.shell}>
      <TitleBar title="ArticleX" />

      <div className={styles.body}>
        <nav className={styles.sidebar}>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end className={styles.link}>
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
