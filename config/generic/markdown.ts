// Options of the theme's Markdown renderer (marked and highlight.js, see src/site.mjs). All off by
// default, so an existing site does not change.
import type { MarkdownConfig } from '../types.ts';

export const markdownConfig: MarkdownConfig = {
  github_alerts: false, // true: "> [!NOTE]", "> [!TIP]", "> [!WARNING]"... become alert boxes
  heading_anchors: false, // true: a "#" link next to the headings (h2 to h4) of posts and pages
};
