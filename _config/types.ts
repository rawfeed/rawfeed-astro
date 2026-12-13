// Types of the theme configuration. Astro options use the types of Astro itself.
// Node runs these modules directly (the CLI imports them), so use only erasable TypeScript
// syntax (no enum or namespace) and write the .ts extension in imports.

export interface SiteConfig {
  url: string;
  base: string;
  trailingSlash: 'always' | 'never' | 'ignore';
  title: string;
  author: string;
  seo: { image: string };
  feeds: {
    path: string;
    json: boolean;
    tags: boolean;
    languages: boolean;
    full_content: boolean;
    limit: number;
  };
  permalinks: { posts: string; pixels: string };
  tags: { enabled: boolean; layout: string; permalink: string };
  pixels: { output: boolean };
  pagination: {
    sort_field: string;
    sort_reverse: boolean;
    per_page: number;
    permalink: string;
    title: string;
    locale: string;
    limit: number;
  };
}

/** A language code, or a code with the name shown in the language selector. */
export type Language = string | { code: string; name?: string };

export interface LanguageConfig {
  default: string;
  available: Language[];
}

export interface ThemeConfig {
  theme: { default: 'auto' | 'light' | 'dark' };
  colors: {
    accent: { light: string; dark: string };
    palette?: Partial<Record<'light' | 'dark', {
      background?: string;
      text?: string;
      muted?: string;
      border?: string;
    }>>;
  };
  default: {
    separator: string;
    width: number;
    background_focus: boolean;
    rounding: boolean;
    user_select: 'none' | 'text';
    font: { style: string; size: string; spacing: string };
  };
  sass: { sass_dir: string; style: 'compressed' | 'expanded' };
}

export interface MarkdownConfig {
  github_alerts: boolean;
  heading_anchors: boolean;
}

interface Analytics {
  enable: boolean;
  host?: string;
}

export interface ServicesConfig {
  csp: Record<
    'frame-src' | 'media-src' | 'connect-src' | 'img-src' | 'script-src' | 'style-src' | 'font-src',
    string[]
  >;
  google: {
    site_verification: string;
    analytics: { enable: boolean; id: string };
    apps_script: { url: string };
    recaptcha: { pubkey: string };
  };
  plausible: Analytics & { domain: string };
  umami: Analytics & { website_id: string };
  goatcounter: Analytics & { code: string };
  captcha: {
    provider: '' | 'fraud_defense' | 'turnstile';
    fraud_defense: { site_key: string; type: 'score' | 'checkbox'; action: string };
    turnstile: { site_key: string; theme: 'auto' | 'light' | 'dark'; action: string };
  };
}
