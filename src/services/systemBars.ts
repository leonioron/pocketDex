import { Capacitor, registerPlugin } from '@capacitor/core';
import type { AppTheme } from '../types/pokemon';

interface SystemBarsPlugin {
  setStyle(options: { color: string; lightAppearance: boolean }): Promise<void>;
}

const SystemBars = registerPlugin<SystemBarsPlugin>('SystemBars');

export const THEME_SYSTEM_BARS: Record<
  AppTheme,
  { color: string; lightAppearance: boolean }
> = {
  light: { color: '#F4EEBC', lightAppearance: true },
  dark: { color: '#22201A', lightAppearance: false },
  pokedex: { color: '#B02430', lightAppearance: false },
};

export function syncSystemBarsTheme(theme: AppTheme): void {
  const style = THEME_SYSTEM_BARS[theme];

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', style.color);
  }

  if (Capacitor.isNativePlatform()) {
    SystemBars.setStyle(style).catch(() => {
      // Ignore if native bridge plugin is unavailable
    });
  }
}
