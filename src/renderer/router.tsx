import { createHashRouter } from 'react-router';
import { RootLayout } from './layouts/RootLayout/RootLayout';
import { ErrorPage } from './pages/Error/ErrorPage';
import { Favorites } from './pages/Favorites/Favorites';
import { Home } from './pages/Home/Home';
import { NotFound } from './pages/NotFound/NotFound';
import { ScientificArticles } from './pages/ScientificArticles/ScientificArticles';
import { Settings } from './pages/Settings/Settings';

/**
 * Hash router : en production l'UI est servie par `app://`, qui ne connaît que les fichiers du build.
 * Avec createBrowserRouter, recharger la page sur `/settings` donnerait une erreur 404.
 * Créé une seule fois, hors de l'arbre React (recommandation React Router).
 */
export const router = createHashRouter([
  {
    path: '/',
    Component: RootLayout,
    ErrorBoundary: ErrorPage,
    children: [
      { index: true, Component: Home },
      { path: 'favorites', Component: Favorites },
      { path: 'scientific-articles', Component: ScientificArticles },
      { path: 'settings', Component: Settings },
      { path: '*', Component: NotFound },
    ],
  },
]);
