// rawfeed-astro - Footer & Donation Content & Texts

// section: [footer]

export default {
  footer: {
    top_button: {
      // Some compatible icons: ↑ ⇡ ▴ 🢙
      icon: '⇡',
      enable: true,
    },
    copyright: {
      title: 'rawfeed-astro',
      since: 2025,
      message: null,
    },
    licenses: {
      title: 'Licenses',
      page_url: '/licenses/',
    },
    // Optional banner: analytics (Google Analytics, Plausible, Umami, GoatCounter) loads only after the
    // visitor clicks "Accept". Off by default: with it off, analytics load as soon as they are enabled.
    consent: {
      enable: false,
      message: 'This site uses analytics to count visits.',
      accept: 'Accept',
      decline: 'Decline',
      label: 'Cookie consent',
    },
    message: `Your impactful phrase!
`,
  },
};
