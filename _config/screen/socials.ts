// section: [social network]
// Add links with a title, URL, and optional Font Awesome icon class.

export default {
  socials: {
    enable: true,
    icons: {
      enable: true,
      position: 'navbar', // navbar | footer | home
    },
    description: {
      text: `These are my social networks:
`,
      terminal: {
        about: {
          description: `If you want to know our other links, use the "socials" command.
`,
        },
        command: {
          description: `Click on a link and go directly to my social network:
`,
        },
      },
    },
    links: [
      {
        icon: 'fa-brands fa-github',
        title: 'Rawfeed Astro GitHub',
        url: 'https://github.com/rawfeed/rawfeed-astro/',
      },
      {
        icon: 'fa-solid fa-suitcase',
        title: 'Rawfeed Projects',
        url: 'https://rawfeed.github.io/',
      },
    ],
  },
};
