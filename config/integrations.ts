// Astro integrations and the third-party services of the site.
import type { AstroIntegration } from 'astro';
import type { ServicesConfig } from './types.ts';

export const integrations: AstroIntegration[] = [];

export const services: ServicesConfig = {
  // Content-Security-Policy.
  // IMPORTANT!!! If you use any external script from any website in your posts that is not on this
  //              list, you must put it here.
  //              --- If you don't use it, don't remove what's already there. ---
  csp: {
    'frame-src': [
      'https://www.google.com',
      'https://www.youtube.com',
      'https://www.youtube-nocookie.com',
      'https://player.vimeo.com',
      'https://www.dailymotion.com',
      'https://geo.dailymotion.com',
      'https://giscus.app',
      'https://disqus.com',
    ],
    // Video and audio files linked from your posts. "https:" allows any secure address.
    'media-src': ['https:'],
    'connect-src': [
      'https://www.google.com',
      'https://api.github.com',
      'https://script.google.com',
      'https://script.googleusercontent.com',
    ],
    'img-src': [
      'https://www.google.com',
      'https://media0.giphy.com',
      'https://media4.giphy.com',
      'https://media.giphy.com',
      'https://github.githubassets.com',
    ],
    // Scripts: keep this list short. Every host here can run code on every page.
    // Chart.js and the other libraries are served from this site (assets/vendors).
    'script-src': [
      'https://www.google.com',
      'https://www.gstatic.com',
      'https://cdnjs.cloudflare.com',
      'https://giscus.app',
      'https://disqus.com',
    ],
    // Fonts and icons are served from this site, so Google Fonts and cdnjs are not listed for
    // style-src and font-src. Add a host here only if your own posts load styles or fonts from it.
    'style-src': ['https://cdn.jsdelivr.net', 'https://giscus.app', 'https://disqus.com'],
    'font-src': [],
  },
  google: {
    site_verification: '',
    analytics: { enable: false, id: '' }, // tracking id, e.g. "UA-200341029-1"
    apps_script: { url: '' }, // Web app URL, e.g. "https://script.google.com/macros/s/AKfy.../exec"
    // DEPRECATED (v1.1.0): use `captcha` below. Still honored when `captcha.provider` is empty
    // (old reCAPTCHA v2 checkbox).
    recaptcha: { pubkey: '' },
  },
  // Privacy-friendly analytics, production builds only. The script host is added to the CSP by itself.
  // Each one needs `enable: true` and its id. Set `host` only if you self-host it (https://host, no path).
  plausible: {
    enable: false,
    domain: '', // the site as registered in Plausible, e.g. example.com
    host: '', // default https://plausible.io
  },
  umami: {
    enable: false,
    website_id: '', // Website ID from Umami
    host: '', // default https://cloud.umami.is
  },
  goatcounter: {
    enable: false,
    code: '', // your site code: https://CODE.goatcounter.com
    host: '', // only for a self-hosted GoatCounter, e.g. https://stats.example.com
  },
  // Anti-robot verification of the contact form (/contact/).
  // The tutorial is shown on /contact/ while this is not configured.
  captcha: {
    provider: '', // "fraud_defense" | "turnstile" | "" (form disabled)
    // Google Cloud Fraud Defense (formerly reCAPTCHA)
    fraud_defense: {
      site_key: '', // Key ID (console.cloud.google.com/security/recaptcha)
      type: 'score', // "score" (invisible, recommended) | "checkbox"
      action: 'contact', // must match EXPECTED_ACTION in the Apps Script
    },
    // Cloudflare Turnstile
    turnstile: {
      site_key: '', // Site Key (dash.cloudflare.com > Turnstile)
      theme: 'auto', // "auto" | "light" | "dark"
      action: 'contact', // must match EXPECTED_ACTION in the Apps Script
    },
  },
};
