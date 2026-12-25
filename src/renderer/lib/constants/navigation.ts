import { ICONS } from './icons';

/** Liens du menu latéral. `icon` : tracé SVG dans un carré de 24. */
export const NAV_LINKS = [
  { to: '/', label: 'Accueil', icon: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z' },
  {
    to: '/favorites',
    label: 'Favoris',
    icon: ICONS.star,
  },
  {
    to: '/settings',
    label: 'Paramètres',
    icon: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  },
];
