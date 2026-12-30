# The Atlas (website)

Live at https://the-atlas-one.vercel.app

Static site: no build step. Hosted on Vercel, logins, saving and live play on Supabase.

## Setup
1. Supabase: create a project, then SQL Editor -> paste `schema.sql` (with the real emails) -> Run.
2. Supabase -> Authentication -> URL Configuration: set Site URL to the Vercel address.
3. Put the Project URL and the anon public key in `config.js`. Never the service_role key.
4. Vercel: Add New -> Project -> import this repo -> Framework "Other" -> Deploy.

## Files
- `claude-shim.js` gives the app the small `window.claude.use('db'|'user'|'room')` API it was written for, backed by Supabase.
- `live-room.js` is the live play behind `room`: small circles of players, one channel per race, quiz or duel, so a class fits the free plan. `node tools/live/class.mjs 30 lesson` counts the messages.
- `web.js` locks each game profile to the email that owns it (table `members`).
- `nikol-*.js` are the game; `vendor/` holds three.js r128 and supabase-js.
- `runograd/` is a second game with a page of its own. `runograd/atlas.js` connects it: login, saved game (`data/users/<id>/runograd`, never `kids/...`) and the lessons from `nikol-lessons.js`.
