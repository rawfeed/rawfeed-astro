// Look of the theme.
import type { ThemeConfig } from '../types.ts';

export const themeConfig: ThemeConfig = {
  // Theme of a visitor who has not chosen one with the theme button. "auto": the visitor's system
  // preference (light when it has none). "light" or "dark": that theme for everyone. A choice made
  // with the button is kept in the visitor's browser and wins over this setting.
  theme: { default: 'auto' },
  // Accent color: links, buttons, the focus outline and the card hover. One hex value per theme.
  colors: {
    accent: { light: '#9D272A', dark: '#F2A99D' },
    palette: {
      light: {}, // Optional hex values for background, text, muted, and border.
      dark: {},
    },
  },
  default: {
    // Some compatible separators: ⨟∫⦁;⬨⬖︙︰𐄛🢝
    separator: '⨟',
    width: 920, // default: 920
    background_focus: false,
    rounding: false,
    user_select: 'text', // none | text
    font: {
      // Choose a local font stack or one of the bundled font families:
      // "'Ubuntu', sans-serif", "'Inconsolata', monospace", "'JetBrains Mono', monospace",
      // "'Roboto Mono', monospace", "'Open Sans', sans-serif"
      style: '"IBM Plex Mono", "DejaVu Sans Mono", Consolas, monospace',
      size: '16px',
      spacing: 'normal',
    },
  },
  sass: { sass_dir: 'src/styles', style: 'compressed' },
};
