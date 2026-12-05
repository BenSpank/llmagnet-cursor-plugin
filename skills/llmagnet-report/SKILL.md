---
name: llmagnet-report
description: Create an LLMagnet AI visibility report for a date range, or summarize how a website is doing in AI answers. Use when someone asks for a report, a monthly summary for a client or their team, or how their visibility changed.
---

# llmagnet-report

## Before you start

- `list_websites` gives the connected websites and their ids. Pass the id as `brandId` to every other tool. If there are several, ask which one.
- Creating a report needs the actions approved on the consent page. If `create_report` isn't available, give the summary in step 1 only, and tell the user to reconnect LLMagnet in Cursor's MCP settings and allow the actions.

## 1. Summary in the chat

Use `windowDays` 7, 30 or 90 to match the period asked:

- `get_visibility`: the visibility score, presence, citations and sentiment, against the previous period.
- `get_journey_scores`: the score for each journey stage. A stage with too few prompts is partial and has no score; say so rather than inventing one.
- `get_competitors`: quote `visibility`, `shareOfVoice` and `winRate` when comparing with competitors.
- `get_recommendations`: the top two or three fixes, so the summary ends with what to do next.

## 2. A shareable report

1. `list_reports` shows recent reports, so you don't create one that already exists.
2. `create_report` with `periodStart` and `periodEnd` as YYYY-MM-DD (UTC, both inclusive, at most 120 days). Pass `language` (for example `en`) if it should differ from the website's language.
3. It is generated in the background in about a minute. Check `list_reports` for its status and share link.
4. Tell the user that anyone with the share link can open the report.

`set_monthly_report` with `enabled: true` creates last month's report automatically at the start of each month. Offer it only if they want a regular report.
