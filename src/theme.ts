import { MD3LightTheme, configureFonts } from 'react-native-paper';

const fontConfig = configureFonts({
  config: {
    fontFamily: 'System',
  },
});

export const paperTheme = {
  ...MD3LightTheme,
  fonts: fontConfig,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#D8688A',
    secondary: '#F5C6CF',
    tertiary: '#F8E9D6',
    background: '#FFF8F8',
    surface: '#FFFFFF',
    surfaceVariant: '#FBEFF1',
    onSurface: '#2A1F22',
    outline: '#D8B0B8',
  },
};

export type AppTheme = typeof paperTheme;
