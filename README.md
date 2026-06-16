# 学中文 · Chinese Practice

A small, no-setup web app for learning Chinese vocabulary and practicing
English → hanzi translation. Everything runs in your browser and your data is
saved locally (nothing leaves your machine).

## Features

- **Vocabulary** — add, edit, delete, and search words. Each word can have
  hanzi, pinyin, English meaning, and a notes field.
- **Flashcards** — review your saved words. Choose which side shows first
  (English / hanzi / pinyin), flip the card, and self-grade as "knew it" or
  "need practice". The app tracks how often you've seen and known each word.
- **Translate** — read an English sentence, type the hanzi, then reveal the
  expected answer (with pinyin) and grade yourself. Add your own sentence pairs
  to build a personalized practice set.
- **Export / Import** — back up all your words and sentences to a JSON file, or
  restore from one (handy for moving between devices).

## Running it

No build step, no dependencies. Just open the app:

```sh
# easiest: open the file directly
open index.html        # macOS
xdg-open index.html    # Linux

# or serve it (so refreshes feel like a real app)
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Files

| File         | Purpose                                          |
|--------------|--------------------------------------------------|
| `index.html` | Page structure and the three tabs                |
| `styles.css` | Styling                                          |
| `app.js`     | App logic + `localStorage` persistence           |

## Notes

- Data is stored under the `localStorage` key `chinese-practice-v1`. Clearing
  your browser data for this site will remove your words — use **Export** to
  keep a backup.
- The app ships with a few starter words and sentences so it's usable right
  away; delete them once you've added your own.
