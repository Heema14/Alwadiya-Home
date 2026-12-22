<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Documentation and Graphify upkeep

After every project change, update `README.md` so it describes any changed routes, features, setup steps, database schema, or required migrations.

After every project change, regenerate all three Graphify artifacts in `graphify-out/` (`graph.json`, `graph.html`, and `GRAPH_REPORT.md`) with the Graphify generator when it is available. Do not hand-edit generated graph data to imply a fresh analysis. If the generator is unavailable, update the report with the current documented changes and clearly mark the graph and HTML as needing regeneration.

For local Graphify refreshes, use the project command `npm run graphify:update` after every implementation or documentation change. It requires the Graphify CLI (`uv tool install graphifyy`) on the developer machine. Keep `graphify-out/` ignored by Git. If the command is unavailable, update the README and report the blocker without presenting the old graph as refreshed.
