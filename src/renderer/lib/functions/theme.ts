import { STORAGE_KEYS } from '../constants/storage';

type Theme = 'light' | 'dark';

/** Choix enregistré, sinon le thème de l'OS. */
export function getTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEYS.theme);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

/** Change le CSS à la racine : cf. [data-theme] dans styles/variables.css. */
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
}

/** Applique le thème et mémorise le choix. */
export function setTheme(theme: Theme): void {
  applyTheme(theme);
  localStorage.setItem(STORAGE_KEYS.theme, theme);
}
