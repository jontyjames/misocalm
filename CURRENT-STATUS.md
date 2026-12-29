# MisoCalm Current Status

Checked against the code on 2026-12-30. If another note disagrees with this one, this one is newer.
Notes with a date in their name (audits, checkups) are records of that day, not a to-do list.

## Working

- Sign-up in six steps with an emailed code, no password. It asks people to confirm they are 13 or older
- Dashboard, breathing practices, regulation toolkit, journal, check-ins, "go a little deeper", support page, profile
- Six guided experiences: Alive, Focus, Grounding, Impermanence, Mandala, Pulse
- The quiz and its guides, without an account or an email address
- Helplines at `/resources`, without an account, and on the offline page (`public/offline.html`)
- Export of your own data from the profile page
- Installable as a web app, with an offline page

## Closed or not built

- Paid plan: closed (`PAID_PLAN_OPEN` in `src/lib/constants.js`) until a test payment has gone all the way through. While it is closed, the chat, journal patterns and boundary scripts are closed too
- Chat: built and unit tested, uses `claude-haiku-5-5`, not yet tried with a live reply
- Soundscapes: a holding page that says so, with links to things that work
- Deleting your own account: done by email request, not yet from inside the app
- Content Security Policy: not set
- iPhone and Android store versions: not started

## Things worth knowing

- The count of finished practices is kept on the device
- `src/context/AuthContext.jsx`: never await a database call inside the auth callback. The library holds a lock while it runs, so every other call waits until it times out
- `supabase/migrations` does not match the live database exactly. Check the live tables before relying on it

## Checks

- `npm run test:run`
- `npm run build`
