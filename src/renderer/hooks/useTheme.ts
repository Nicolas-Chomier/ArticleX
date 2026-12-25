import { getTheme, setTheme } from '../lib/functions/theme';
import { useSetting } from './useSetting';

/** Mode nuit : état affiché et changement du thème. */
export function useTheme() {
  const [theme, changeTheme] = useSetting(getTheme, setTheme);
  return {
    isDark: theme === 'dark',
    setDarkMode: (enabled: boolean) => changeTheme(enabled ? 'dark' : 'light'),
  };
}
