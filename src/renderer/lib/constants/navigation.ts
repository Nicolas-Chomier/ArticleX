import { ICONS } from './icons';

/** Liens du menu latéral. `icon` : tracé SVG dans un carré de 24. */
export const NAV_LINKS = [
  {
    to: '/',
    label: 'Accueil',
    icon: 'M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2h-1M7 9h7M7 12h7M7 15h4',
  },
  {
    to: '/favorites',
    label: 'Favoris',
    icon: ICONS.star,
  },
  {
    to: '/scientific-articles',
    label: 'Articles scientifiques',
    icon: 'M9 3h6M10 3v6.5L4.8 18a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 9.5V3M7.5 15h9',
  },
  {
    to: '/settings',
    label: 'Paramètres',
    icon: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  },
];
