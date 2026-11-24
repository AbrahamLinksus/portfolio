---
title: How this blog works
date: 2026-11-24
summary: One Markdown file per post. How to add, edit, schedule and delete them.
tags: [Meta, Astro]
cover: /images/blog/how-this-blog-works-cover.svg
draft: false
---

Every post on this site is one Markdown file. There is no dashboard and no database, so writing a post feels like writing a note and saving it. This post is the sample, and it shows everything a post can do.

## Adding a post

Create a file in `src/content/blog/`. The file name becomes the address, so `how-this-blog-works.md` lives at `/blog/how-this-blog-works`. Start the file with a small block of details, then write.

```yaml
---
title: How this blog works
date: 2026-11-24
summary: One file per post. Here is how.
tags: [Meta, Astro]
status: Spark
draft: false
---

Your post starts here.
```

## Frontmatter fields

| Field | Needed | What it does |
| --- | --- | --- |
| `title` | Yes | The heading, and the title in link previews |
| `date` | Yes | Published date, shown as 24 Nov 2026 |
| `summary` | Yes | One or two lines for the card and the link preview |
| `tags` | No | Labels used by the tag filter |
| `updated` | No | Adds an "Updated" date when you edit a post later |
| `cover` | No | An image shown above the post |
| `status` | No | Spark, Exploring, Building or Shipped, shown on the card |
| `draft` | No | `true` keeps the post hidden everywhere |

## Drafts and scheduling

- Set `draft: true` and the post stays off the site, the feed and the sitemap.
- Give it a future `date` and it stays hidden until that day.
- Links, images, lists and tables work the way any [Markdown guide](https://commonmark.org/help/) says.

> A scheduled post appears on the first site rebuild on or after its date.

![A file called slug.md goes through the build and becomes the page /blog/slug](/images/blog/how-this-blog-works-flow.svg)

## Editing and deleting

Edit the file and save it. Add an `updated` date if you want readers to see that it changed.

### Deleting

Delete the file. The page, its card, its feed entry and its sitemap line all go with it.
