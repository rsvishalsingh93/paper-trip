# paper-trip

Agent skill: plan a trip and output it as a pop-up paper world page. Instructions: [SKILL.md](SKILL.md).

- `template/` — Papertrails engine (MIT, by xikhar) with our authored-trip layer. Its own README explains the trip JSON.
- `art/` — our art sheets (4 x 3 grids), their item lists and the style reference.
- `examples/south-india/` — a finished trip and its contact sheet.

Install for Claude Code: `ln -s "$PWD" ~/.claude/skills/paper-trip`
