---
name: llmagnet-setup
description: Set up a website in LLMagnet from Cursor, one step at a time - brand details, competitors, the questions buyers ask AI engines, and the first scan. Use when someone has just connected LLMagnet, asks what is left to set up, or wants to get their first results.
---

# llmagnet-setup

## Before you start

- The website must already exist in LLMagnet: the connection only covers websites the user added at app.llmagnet.com. If `list_websites` returns none, ask them to add the website there and reconnect.
- `list_websites` gives the ids. Pass the id as `brandId` to every other tool.
- Setup changes data, so it needs the actions approved on the consent page. If a tool named here isn't available, tell the user to reconnect LLMagnet in Cursor's MCP settings and allow the actions.
- Do one step at a time, show what you're about to save, and wait for a yes.

## 1. See what's left

`get_setup_status` lists each step with its status, what's missing, and the prompts the plan has left. Start with the first step that isn't done.

## 2. Brand details

1. `get_brand_brain` shows what LLMagnet already knows.
2. If this repository is the website, read its copy (the home page, about page, README) to suggest a better description, audience and the other names people use for the brand.
3. `update_brand_profile` saves only the fields the user agreed to. Lists replace the current list.
4. `confirm_setup_step` with `step: brand` and `status: CONFIRMED` once the user is happy with it.

## 3. Competitors

1. `get_competitors` with `includeSuggestions: true` shows who is tracked, the suggestions found in AI answers, and `slotsLeft`.
2. Propose at most `slotsLeft` competitors. `add_competitor` tracks one, and `dismiss_competitor` hides a suggestion that isn't a competitor.
3. `confirm_setup_step` with `step: competitors` and `status: CONFIRMED` once the list is right.

## 4. Questions to track

1. `suggest_journey_prompts` writes buyer questions for the stages `get_setup_status` says are missing and saves them as suggestions. It uses AI. Alternatively, `discover_prompts` suggests questions without saving any.
2. Show the questions and let the user pick. Approve suggestions with `update_prompt` and `status: approve`, or track new ones with `add_prompts`, each with its journey stage. Both count against the plan's prompt limit.

## 5. First scan

1. `get_scan_status` shows whether a scan is running and how many on-demand scans the plan has left.
2. Ask before `trigger_scan`: it uses one on-demand scan and AI credits. Results arrive over the next minutes.
3. Check progress with `get_scan_status`. When answers are in, offer the llmagnet-fix-plan skill.

If a tool returns that the trial has ended or a plan limit is reached, say so plainly and point the user to Billing in LLMagnet. Don't retry.
