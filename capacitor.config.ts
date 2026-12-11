import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.dexpocket.pokedex',
  appName: 'DexPocket',
  webDir: 'dist',
  backgroundColor: '#B02430',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#B02430',
  },
};

export default config;
