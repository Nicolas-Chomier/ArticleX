import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Domaines HTTP autorisés pour les requêtes du renderer (TanStack Query).
 * Ex. : ['https://api.mon-site.fr']
 */
const API_ORIGINS: string[] = [];

/**
 * Injecte la Content-Security-Policy dans index.html.
 * - build : stricte (aucun script ni style inline).
 * - dev   : autorise le script inline de React Refresh, les <style> injectés par Vite
 *           et le websocket HMR.
 */
function csp(): Plugin {
  let isDev = false;
  return {
    name: 'inject-csp',
    configResolved(config) {
      isDev = config.command === 'serve';
    },
    transformIndexHtml(html) {
      const inline = isDev ? ` 'unsafe-inline'` : '';
      const connect = ["'self'", ...API_ORIGINS, ...(isDev ? ['ws://localhost:*'] : [])];
      const policy = [
        `default-src 'self'`,
        `script-src 'self'${inline}`,
        `style-src 'self'${inline}`,
        `img-src 'self' data:`,
        `connect-src ${connect.join(' ')}`,
        `object-src 'none'`,
        `base-uri 'none'`,
        `form-action 'none'`,
      ].join('; ');
      return html.replace('%CSP%', policy);
    },
  };
}

// https://vitejs.dev/config
export default defineConfig({
  plugins: [react(), csp()],
  css: {
    modules: {
      // `styles.myClass` dans le code pour une classe `.my-class` en CSS.
      localsConvention: 'camelCaseOnly',
    },
  },
});
