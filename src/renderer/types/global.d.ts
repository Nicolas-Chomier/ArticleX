import type { Api } from '../../shared/ipc';

declare global {
  interface Window {
    /** API exposée par le preload (src/preload/index.ts). */
    api: Api;
  }
}

declare module 'react' {
  interface CSSProperties {
    /** Couleur d'un site d'actualité (cf. NewsCard). */
    '--feed-color'?: string;
    /** Couleur du groupe d'une fiche (cf. NotePanel). */
    '--group-color'?: string;
  }
}
