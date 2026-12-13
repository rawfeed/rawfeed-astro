// section: [social network]
// note: if you want more, just add more "title" and "url".

export default {
  socials: {
    enable: true,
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
        title: 'Rawfeed Astro GitHub',
        url: 'https://github.com/rawfeed/rawfeed-astro/',
      },
      {
        title: 'Rawfeed Astro Issues',
        url: 'https://github.com/rawfeed/rawfeed-astro/issues/',
      },
    ],
  },
};
