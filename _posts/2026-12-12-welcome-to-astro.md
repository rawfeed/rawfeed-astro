---
layout: blog/post
title: "Welcome to Astro!"
description: "Welcome page"
author: "William Canin"
date: 2026-12-12 13:45:34 -0300
update_date: 2026-12-12 13:48:11 -0300
comments: true
tags: [welcome,astro,example]
toc:
  enable: true
---

You’ll find this post in the `_posts` directory. Edit it and save the file: the development server reloads the page with your changes.

To start the local development server on port 4321, run:

```bash
npm run dev
```

Posts are Markdown files (`.md`) stored in the `_posts` directory. Each file starts with a frontmatter written in YAML, which defines metadata such as its layout, title, description, and publication date. Files in `_drafts` are shown only while you are developing.

For example:

```yaml
---
layout: blog/post
title: "My First Post"
description: "An example blog post using rawfeed-astro."
date: 2026-12-12 10:00:00 -0300
tags: [example]
---
```

rawfeed-astro highlights code snippets. You can write code blocks directly in Markdown using backticks:

```javascript
function printHi(name) {
  console.log(`Hi, ${name}`);
}

printHi("Tom");
// prints 'Hi, Tom' to the console.
```

rawfeed-astro is built with Astro, which generates a static site: fast and flexible websites with no server to maintain.

Check out the [Astro documentation](https://docs.astro.build/) to learn more about what you can do with the framework.

You can also explore the source code and contribute on [Astro’s GitHub repository](https://github.com/withastro/astro).

If you have questions, visit the [official Astro community](https://astro.build/chat/).
