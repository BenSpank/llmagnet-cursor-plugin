---
name: llmagnet-site-audit
description: Check whether AI crawlers can reach a website and what its site health scan flags, then summarize the problems with their fixes. Use when someone asks if ChatGPT, Claude, Gemini or Perplexity can read their site, about robots.txt and AI bots, or for a technical audit for AI search.
---

# llmagnet-site-audit

## Before you start

- `list_websites` gives the connected websites and their ids. Pass the id as `brandId` to every other tool. If there are several, ask which one.
- If `run_crawlability_check` or `run_site_health_scan` isn't available, the connection was approved read-only. Report what the read tools show, and tell the user to reconnect LLMagnet in Cursor's MCP settings and allow the actions to run new checks.

## 1. Crawl access

1. `run_crawlability_check` re-reads the site's robots.txt and sitemaps now. It takes a few seconds and uses no AI credits. Pass `websiteId` to check a domain other than the primary one.
2. `get_technical_health` then gives the crawlability score, which AI bots robots.txt blocks, discoverability per domain, and the open technical issues, worst first, with how to fix each.

## 2. Site health

1. `get_site_health` shows the latest site health scan: the score, the grade, the category scores and the checks with gaps.
2. If there is no scan yet, or the user changed the site since the last one, offer `run_site_health_scan`. Say first that it crawls the site, uses AI credits and takes up to a minute, and that only a few can run per website per hour.

## 3. Summarize

Lead with the answer: can AI engines read the site, yes or no, and which ones can't.

Then list the problems in order, crawl blocks first. For each one, say what's wrong, why it matters for AI answers, and the fix. When the site's code is in this repository, name the file to change (robots.txt, the sitemap, the page template). When it runs on Shopify, Webflow, Wix, WordPress or another platform, say where in that platform's admin the setting is.

Offer to carry the fixes out with the llmagnet-fix-plan skill. Don't edit anything during the audit itself.
