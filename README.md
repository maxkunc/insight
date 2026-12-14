# INSIGHT — the spicy party truth game 💗

Truth or dare, minus the dares. Type everyone's name, pass the phone around, and on each turn the
holder secretly picks **who in the group** fits the question best. Then the question goes full-screen
for everyone, and a coin flip decides whether the answer gets exposed.

Every pick is stored in Supabase, so the **stats dashboard** can show who gets picked most, biggest
fans, mutual picks, category leaders, thinking time, awards and more — per game or all time.

Built for phones and tablets (React + Vite + Supabase), deployed to GitHub Pages by GitHub Actions.

## How a round works

1. **Pass** — "Pass the phone to Max". The question card is hidden.
2. **Pick** — Max taps *see question*, reads it privately and locks in a name (can skip a question).
3. **Reveal** — the question fills the screen for the group. Optionally flip a coin: heads exposes the pick.
4. **Continue** — next player, next question.

Spicy decks (216 questions in `src/questions.ts`): 🥵 Too Hot to Handle · 🍎 Love Forbidden · 🤫 Secrets · 🏝️ Love Island ·
🌶️ Extra Spicy · 🫂 Friendship Dilemmas · 💘 Love at First Sight · 🎒 Back to School · 🧸 Childhood Memories — or the 🎲 Everything Mix.

## Development

```bash
npm install
npm run dev
```

The Supabase URL and publishable key default to the project's own (see `src/config.ts`); override them with
`VITE_SUPABASE_URL` / `VITE_SUPABASE_KEY`. The schema lives in `supabase/migrations/`.
Writes are queued in `localStorage` and retried, so a bad connection never loses a round.

## Deploy

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`
(Settings → Pages → Source: **GitHub Actions**).
