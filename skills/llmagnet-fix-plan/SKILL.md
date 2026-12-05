---
name: llmagnet-fix-plan
description: Find what holds a website back in AI answers and turn it into a ranked fix plan, then prepare and carry out the fixes with the user's approval. Use when someone asks why AI engines skip their site, what to fix first, or to work through LLMagnet's recommendations.
---

# llmagnet-fix-plan

## Before you start

- `list_websites` gives the connected websites and their ids. Pass the id as `brandId` to every other tool. If there are several, ask which one.
- If a tool named here isn't available, the connection was approved read-only. Say so, and tell the user to reconnect LLMagnet in Cursor's MCP settings and allow the actions on the consent page.

## 1. Find what holds the site back

Read these together:

- `get_recommendations`: the open Action Center recommendations, highest priority first, each with the evidence from recent AI answers. `impactScore` is a priority from 0 to 100, not a predicted score change. Never present it as one.
- `get_technical_health`: whether AI crawlers can reach the site, which AI bots robots.txt blocks, and the open technical issues.
- `get_prompt_gaps` with `limit` 10: the questions where the brand is missing from an engine's answer, and who is named instead.
- `get_site_health` with `gapLimit` 10: the latest site health checks that still have gaps, with the fix for each.

If the recommendations look stale (the user says they already fixed things, or the site changed), offer `refresh_recommendations`. It rebuilds them from the current data and uses no AI credits.

## 2. Rank the plan

Give at most five fixes, in order. For each one:

- What is wrong, with the evidence (the prompt, the engine, the competitor named, the blocked bot).
- The change that fixes it, and where it is made: this repository, the site's CMS or store admin, or somewhere off the site (listings, reviews, PR).
- Who carries it out: you in this repository, LLMagnet, or the user.

Crawl blocks come first: no content fix helps while AI bots can't read the site.

## 3. Prepare and carry out the fixes, with approval

Ask before every change. Nothing goes live without the user saying so.

- **The site's code is in this repository** (a robots.txt, a sitemap, page templates or content files): prepare the edit and show the diff. `run_crawlability_check` returns a recommended robots.txt when AI bots are blocked. Typical fixes are robots.txt rules, structured data (JSON-LD), FAQ sections, page titles and descriptions, and internal links. Don't commit, push or deploy unless the user asks you to.
- **The site runs on a platform** (Shopify, Webflow, Wix, WordPress or another CMS): give the exact steps in that platform's admin, with the text to paste. For a new page or article, use the llmagnet-content-brief skill: LLMagnet can save the article as a draft in a connected WordPress, Shopify or Webflow site.
- **A fix that needs content**: `generate_content_brief` with the recommendation's `insightId` writes the brief (it uses AI). Then hand off to llmagnet-content-brief.
- **A fix that isn't on the list yet**: `create_task` adds it to the Action Center so the team can track it. Check `get_recommendations` first so it isn't a duplicate.

## 4. Record the fix and wait for its receipt

- Technical issue: once the change is live, run `run_crawlability_check`. Mark the issue fixed with `resolve_technical_issue` only when the check no longer reports it.
- Recommendation: once the change is live, `update_insight_status` with `status: resolve` marks it done. LLMagnet then measures its effect over the next scans, and the receipt appears in the Action Center.
- Don't say a fix worked, or that visibility went up, until LLMagnet's receipt shows it. Until then, say what changed and that it is being measured.
