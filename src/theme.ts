import { Platform } from 'react-native';

export const C = {
  bg: '#160F35',
  bg2: '#211852',
  card: '#2E2370',
  cardHi: '#3D2F92',
  line: '#4A3DA8',
  text: '#FFFFFF',
  sub: '#C9C3F5',
  dim: '#8A82C4',
  yes: '#2DD881',
  yesDark: '#1A9E5C',
  no: '#FF5A6E',
  noDark: '#C2364A',
  gold: '#FFD23F',
  goldDark: '#C99A00',
  pip: '#5EE6C8',
  pipDark: '#2BB59A',
  ink: '#1B1440',
  white: '#FFFFFF',
};

export const R = { s: 12, m: 20, l: 28, xl: 40 };

/** Native driver is unavailable on web; avoid the warning there. */
export const ND = Platform.OS !== 'web';

/** ZoomikoKids Baby: bright, soft colours with big shapes for little hands. */
export const B = {
  bg: '#FFF4DE',
  card: '#FFFFFF',
  ink: '#3A2E5C',
  sub: '#7C6F9E',
  sky: '#BFE9FF',
  grass: '#9BE07A',
  sun: '#FFD84D',
  red: '#FF6B6B',
  orange: '#FFA94D',
  yellow: '#FFE066',
  green: '#69DB7C',
  blue: '#4DABF7',
  purple: '#B197FC',
  pink: '#FFA8D2',
  night: '#2B2D6E',
  water: '#7FD3F7',
};

export const TILES = ['#FFD6E0', '#D6F5FF', '#E2F7D4', '#FFF0C2', '#E9E0FF', '#FFE1CC', '#D4F5EC'];
