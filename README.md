# LLMagnet for Cursor

LLMagnet finds what holds your website back in AI answers (ChatGPT, Claude, Gemini, Perplexity, Google AI Overviews), and prepares the fixes and helps carry them out, with your approval. Each fix it records gets a receipt that shows what changed.

This plugin brings that into Cursor. Ask why AI engines leave your brand out, and Cursor reads LLMagnet's findings, ranks the fixes, and prepares them: in this repository when it holds your site's code, or as exact steps and drafts for your CMS or store. It works with any website platform: Shopify, Webflow, Wix, WordPress and custom sites.

## What's inside

| | |
|---|---|
| **MCP server** | `llmagnet`, at `https://app.llmagnet.com/mcp` (OAuth sign-in, nothing to paste) |
| **Skills** | `llmagnet-fix-plan` (what to fix first, prepared for approval), `llmagnet-site-audit` (can AI crawlers reach the site?), `llmagnet-setup` (brand, competitors, questions, first scan), `llmagnet-content-brief` (briefs and article drafts, never published), `llmagnet-report` (a report for a date range) |
| **Rule** | `llmagnet`, which Cursor applies when a task is about how the site shows up in AI answers or whether AI bots can crawl it |
| **Commands** | `/llmagnet-fixes`, `/llmagnet-audit` |

## Before you connect

You need an LLMagnet account with your website added, and you must be an owner or admin of that website's workspace. Sign up and add your website at [app.llmagnet.com](https://app.llmagnet.com).

The plugin is free and open source (MIT). The data and actions come from your LLMagnet account:

- MCP access is included in every LLMagnet plan, the Starter free trial included.
- Scans, site health scans, content briefs and articles use your plan's scans and AI credits. The skills say so and ask before running one.
- When a trial ends without a paid plan, Cursor can still read your data, but actions such as scans stop with a message that says the trial has ended.

## Connect

1. Install the plugin.
2. In Cursor Settings, open MCP and click **Connect** next to `llmagnet`.
3. LLMagnet opens in your browser. Sign in if you need to, choose the websites Cursor may use, check the permissions, and click **Allow**.

The consent page lists every permission. Reads show an eye, and actions that change data or spend credits (running scans, adding prompts or competitors, writing content, creating reports) show a pencil. If the connection is approved read-only, the action skills say so. Reconnect and allow the actions to use them.

To disconnect, open LLMagnet, go to **Integrations**, then **MCP Connector**.

## What Cursor can see and do

- It reads only the websites you chose on the consent page.
- Every action asks you first. Cursor also asks before it runs an MCP tool, unless you've allowed it.
- Nothing goes live from the plugin. Articles are saved as drafts, either in LLMagnet or in your connected WordPress, Shopify or Webflow site, and you publish them yourself. Edits to this repository are shown as a diff, and Cursor doesn't commit, push or deploy unless you ask.
- Report share links can be opened by anyone who has the link.

### Main tools

- `get_recommendations`: the open Action Center recommendations, with the evidence from AI answers
- `get_technical_health`, `run_crawlability_check`: whether AI crawlers can reach the site, and what blocks them
- `get_prompt_gaps`: questions where AI engines name competitors instead of you
- `get_site_health`, `run_site_health_scan`: the site health score and its gaps
- `generate_content_brief`, `write_article`, `save_article_to_cms`: briefs and drafts for the pages that fill a gap
- `update_insight_status`, `resolve_technical_issue`: record a fix, so LLMagnet measures it and shows its receipt
- `create_report`, `list_reports`: reports for a date range

The server has more tools (journey stages, competitors, prompts, personas, products, traffic). Cursor lists them all once you connect.

## Privacy and terms

- Privacy policy: [llmagnet.com/privacy](https://llmagnet.com/privacy)
- Terms of service: [llmagnet.com/terms](https://llmagnet.com/terms)

## Support

Email [hello@llmagnet.com](mailto:hello@llmagnet.com). Report problems with the plugin itself in [the plugin's repository](https://github.com/BenSpank/llmagnet-cursor-plugin/issues).

## Development

`node scripts/validate.mjs` checks the manifest, `mcp.json`, the frontmatter of every skill, rule and command, and that every tool they name is in `scripts/mcp-tools.json`, the LLMagnet MCP server's tool list.

## License

MIT
