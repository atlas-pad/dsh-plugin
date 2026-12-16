---
name: atlas
description: Open an existing Atlas whiteboard, turn the current DeepSeek Harness conversation into a structured interactive Atlas board, run saved Flows, or sync human edits and decisions back into chat.
---

# Atlas for DeepSeek Harness

Turn the current DeepSeek Harness conversation into a clean, spatial local Atlas whiteboard that the user can inspect, edit, comment on, and collaborate around.

## Core Principles

- **Zero-friction creation.** Invoking the `atlas` skill or asking to map a discussion onto Atlas is explicit confirmation to create or update a board. Do not ask for extra confirmation before calling `board_create` unless deleting content or changing sharing permissions.
- **One conversation, one board.** Reuse the same Atlas board URL across repeated updates in the same session unless the user asks for a new board.
- **Preserve human edits.** Before updating an existing board, read its live state with `canvas_search(result_mode="overview")`, `canvas_read_as_svg`, and `comment_list_comments(resolved=false)`, then apply incremental diffs with `canvas_update_from_svg`. Never overwrite the user's manual edits or comments unless requested.
- **Use native Atlas formats.** Always load `canvas_get_canvas_composer_skill` before authoring, and `canvas_load_format_skill` before creating high-level formats: `diagram` (Mermaid by default) for flows/architectures/ERDs/sequences, `table`/`kanban`/`timeline` for plans and comparisons, `slide_container` for decks, `prototyping_container` for interactive UI screens, and `doc` for long specs.
- **Anchor decisions on the board.** When proposing options, reviews, or open questions, attach yellow decision comments via `comment_create(color="yellow", decision={...})` (using `decision.options` for 2-4 concrete choices) directly on the relevant `widget_id`, `widget_id + row_id`, or `area`.
- **Run matching saved Flows.** Check `flow_read` on existing or template-created boards. When a saved Flow matches the user's request, execute it through `flow_prepare` and `flow_submit` instead of writing directly to Canvas as a substitute.

## Layout & Language

- Match the user's conversation language for all generated board content.
- For frame headings and subtitles, set an explicit `textArea` width spanning the frame's inner margins so CJK text does not wrap onto neighboring cards.
- After creating or updating a local board in DeepSeek Harness, share the board title, a concise summary of what changed, and the local board URL so the user can open it in their browser or the DeepSeek Harness Desktop right-sidebar browser panel.
