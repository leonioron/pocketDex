import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.dexpocket.pokedex',
  appName: 'DexPocket',
  webDir: 'dist',
  backgroundColor: '#090D14',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#090D14',
  },
};

export default config;
