---
name: llmagnet-content-brief
description: Turn the questions where AI engines leave a brand out into content briefs and article drafts with LLMagnet. Drafts only, nothing is ever published. Use when someone asks what to write to show up in AI answers, wants a brief for a page, or wants a draft article.
---

# llmagnet-content-brief

## Before you start

- `list_websites` gives the connected websites and their ids. Pass the id as `brandId` to every other tool. If there are several, ask which one.
- Briefs and articles need the actions approved on the consent page. If a tool named here isn't available, tell the user to reconnect LLMagnet in Cursor's MCP settings and allow the actions.
- Nothing in this skill publishes anything. Never claim a page is live.

## 1. Pick the gap

1. `get_prompt_gaps` lists the questions where the brand is missing from an engine's answer, and the competitors named instead.
2. `get_recommendations` shows which of them already have an Action Center recommendation that targets the prompt.
3. `get_content` shows the content ideas, the articles already written and their status, so you don't duplicate one.

Suggest one to three pieces, each tied to the question it should win.

## 2. Write the brief

- For a recommendation that targets a prompt: `generate_content_brief` with its `insightId`. It uses AI and saves the brief on the recommendation: the page to publish, its title, angle, outline, FAQs, entities to mention and differentiators.
- For a topic of the user's own: `add_content_idea` with the `title` and the `targetQuery` the page should win.

## 3. Draft the article, if the user wants one

1. Ask first: `write_article` costs AI credits and takes about 2 to 4 minutes. Pass an `ideaId` from `get_content` or a `targetQuery`.
2. `get_article` shows the progress, then the draft with its numbered sections.
3. Edits: `rewrite_article_section` rewrites one section, and `update_article` changes the title, slug, SEO fields or body. Every edit is kept as a version.
4. Where it goes:
   - A connected WordPress, Shopify or Webflow site: `save_article_to_cms` saves it there as a draft. The user reviews and publishes it in the CMS.
   - The site's content lives in this repository (Markdown or MDX files): offer to add the draft as a new file. Don't commit, push or deploy unless the user asks you to.
   - Wix or another platform: give the user the Markdown to paste.

Only after the user says the page is live, and gives its address, set it with `update_article`, `status: PUBLISHED` and `publishedUrl`. That starts LLMagnet measuring its effect. Don't say it worked until LLMagnet's measurement shows it.
