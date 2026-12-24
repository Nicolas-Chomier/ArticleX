import type { ForgeConfig } from '@electron-forge/shared-types';
import { MakerSquirrel } from '@electron-forge/maker-squirrel';
import { MakerZIP } from '@electron-forge/maker-zip';
import { VitePlugin } from '@electron-forge/plugin-vite';
import { FusesPlugin } from '@electron-forge/plugin-fuses';
import { AutoUnpackNativesPlugin } from '@electron-forge/plugin-auto-unpack-natives';
import { FuseV1Options, FuseVersion } from '@electron/fuses';

/**
 * Modules natifs gardés hors du bundle Vite (cf. vite.main.config.mts)
 * et copiés tels quels dans l'app packagée.
 */
const NATIVE_MODULES = ['better-sqlite3'];

/** Fichiers d'un module natif inutiles à l'exécution (sources C, binaires d'autres OS). */
const NATIVE_JUNK = /^\/node_modules\/better-sqlite3\/(deps|src|binding\.gyp)/;
const currentPrebuild = `${process.platform}-${process.arch}.node`;

const config: ForgeConfig = {
  packagerConfig: {
    asar: true,
    icon: './assets/icon', // l'extension est ajoutée selon l'OS (.ico sous Windows)
    // Le plugin Vite n'embarque que `.vite/` : on y ajoute les modules natifs.
    ignore: (file: string) => {
      if (!file) return false;
      if (file.startsWith('/.vite') || file === '/package.json') return false;
      if (file === '/node_modules') return false;
      if (NATIVE_JUNK.test(file)) return true;
      if (file.includes('/prebuilds/') && !file.endsWith(currentPrebuild)) return true;
      return !NATIVE_MODULES.some(
        (m) => file === `/node_modules/${m}` || file.startsWith(`/node_modules/${m}/`),
      );
    },
  },
  // better-sqlite3 fournit des binaires N-API précompilés (ABI stable) : pas de recompilation.
  rebuildConfig: { ignoreModules: NATIVE_MODULES },
  makers: [new MakerSquirrel({ setupIcon: './assets/icon.ico' }), new MakerZIP({}, ['darwin'])],
  plugins: [
    // Sort les fichiers .node de l'archive asar (obligatoire pour les charger).
    new AutoUnpackNativesPlugin({}),
    new VitePlugin({
      build: [
        {
          entry: { main: 'src/main/index.ts' },
          config: 'vite.main.config.mts',
          target: 'main',
        },
        {
          entry: { preload: 'src/preload/index.ts' },
          config: 'vite.preload.config.mts',
          target: 'preload',
        },
      ],
      renderer: [
        {
          name: 'main_window',
          config: 'vite.renderer.config.mts',
        },
      ],
    }),
    // Durcit le binaire Electron au moment du packaging.
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
      // L'UI est servie par le protocole app:// : file:// n'a pas besoin de droits étendus.
      [FuseV1Options.GrantFileProtocolExtraPrivileges]: false,
    }),
  ],
};

export default config;
