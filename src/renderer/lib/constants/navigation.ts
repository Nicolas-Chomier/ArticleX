import { ICONS } from './icons';

/** Liens du menu latéral. `icon` : tracé SVG dans un carré de 24. */
export const NAV_LINKS = [
  {
    to: '/',
    label: 'Accueil',
    icon: 'M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2h-1M7 9h7M7 12h7M7 15h4',
  },
  {
    to: '/scientific-articles',
    label: 'Articles scientifiques',
    icon: 'M9 3h6M10 3v6.5L4.8 18a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 9.5V3M7.5 15h9',
  },
  {
    to: '/favorites',
    label: 'Favoris',
    icon: ICONS.star,
  },
  {
    to: '/notes',
    label: 'Mémo',
    icon: 'M6 3h9l4 4v14H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM15 3v4h4M9 12h6M9 16h6',
  },
  {
    to: '/graph',
    label: 'Graphe',
    icon: 'M8.2 7.2l7.6 1.9M7 8.3l3.4 7.3M16.6 11.2l-3.4 4.7M3.5 6.5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M15.5 9.5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M9 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
  },
  {
    to: '/settings',
    label: 'Paramètres',
    icon: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  },
];
