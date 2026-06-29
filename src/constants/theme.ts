import type { ColorSchemeName } from 'react-native';

export const palette = {
  dark: {
    background: '#1A1A1A',
    surface: '#25241F',
    elevated: '#302F29',
    text: '#F5F3ED',
    muted: '#AAA79E',
    primary: '#D7A928',
    primaryInk: '#241D08',
    savings: '#61B987',
    danger: '#E36D5C',
    divider: '#3A3933',
  },
  light: {
    background: '#FFFFFF',
    surface: '#F5F4F0',
    elevated: '#EAE8E1',
    text: '#29261F',
    muted: '#6A665D',
    primary: '#A87900',
    primaryInk: '#FFFFFF',
    savings: '#248153',
    danger: '#B74334',
    divider: '#DAD7CF',
  },
} as const;

export type AppTheme = { [K in keyof (typeof palette)['dark']]: string };
export const getTheme = (scheme: ColorSchemeName): AppTheme =>
  palette[scheme === 'light' ? 'light' : 'dark'];

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 8, md: 12, lg: 16, full: 999 } as const;
export const touchTarget = 48;
export const maxContentWidth = 720;

export const currencies = ['USD', 'EUR', 'GBP', 'INR', 'AUD', 'CAD', 'JPY'] as const;
export const databaseName = 'onetap.db';
