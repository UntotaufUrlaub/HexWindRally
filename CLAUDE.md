# Claude instructions for this repository

Read `NOTES.md` first: it holds the design rules, the chapter design, the code architecture of `world/index.html`, the multiplayer and Firebase setup, and how to test without internet.

- The main game is `world/index.html` (single file, no build). `index.html` is the older racer.
- Keep the designer's four design rules (NOTES.md) in mind for every change; ask what purpose a new element serves.
- Test changes with the offline stand-ins in `tools/test/` and headless Chrome before pushing; never commit the `window.__t` debug hook.
- No pull requests: commit to `main` (goes live via GitHub Pages), but ask the designer in the chat for permission before each commit and push.
- Reply to the designer in English, concise and mobile-friendly.
