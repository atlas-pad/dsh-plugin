---
name: atlas
description: Open an existing Atlas whiteboard, turn the current DeepSeek Harness conversation into a structured interactive Atlas board, run saved Flows, or sync human edits and decisions back into chat.
---

# Atlas for DeepSeek Harness

Invoking the `atlas` skill or asking to map a discussion onto Atlas is explicit user confirmation to open, create, or sync an Atlas whiteboard.

Before taking any board action, load the live Atlas workflow skill from the connected Atlas MCP server:

1. Call `atlas_read_skill(name="atlas")` (or read MCP resource `atlas://skills/atlas/SKILL.md`).
2. Follow the returned workflow, template routing, visual evidence, layout, and delivery rules verbatim.
