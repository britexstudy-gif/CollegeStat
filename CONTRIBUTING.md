# Contributing to CollegeStat

Thanks for helping. You don't need to code to make CollegeStat better.

## Without code

- **Wrong or old data:** open a [wrong data report](https://github.com/britexstudy-gif/CollegeStat/issues/new?template=wrong-data.yml).
  Include a link to the official page. We can't change a number without a source.
- **Missing university, scholarship or deadline:** [suggest it](https://github.com/britexstudy-gif/CollegeStat/issues/new?template=add-data.yml).
- **Bugs and ideas:** [open an issue](https://github.com/britexstudy-gif/CollegeStat/issues/new/choose).

## With code

### 1. Run it on your computer

You need Node.js 22.13 or newer.

```sh
git clone https://github.com/britexstudy-gif/CollegeStat.git
cd CollegeStat
npm ci
cp .env.example .env.local
npm run dev -- --hostname 127.0.0.1
```

Open http://127.0.0.1:5173. It runs on the built-in catalogue, so you don't need a database to start.
Accounts and saving need a Supabase project: see [docs/LOCAL-SETUP.md](docs/LOCAL-SETUP.md).

### 2. Find something to do

Start with a [good first issue](https://github.com/britexstudy-gif/CollegeStat/labels/good%20first%20issue)
or a [help wanted](https://github.com/britexstudy-gif/CollegeStat/labels/help%20wanted) issue. Comment on it so nobody does the same work twice.

### 3. Check your change

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

### 4. Send a pull request

Keep it small and about one thing. Say what you changed and how you checked it. Add a screenshot for UI changes.

## Where things are

| Folder | What's inside |
|---|---|
| `app/` | pages, routes and API entry points |
| `pages-ui/` | page views |
| `components/college/` | shared UI |
| `lib/` | search, filters and data rules |
| `server/`, `services/` | data loading and private services |
| `supabase/` | database migrations and policies |
| `data/published/` | reviewed public data, with sources |
| `scripts/ingestion/` | scripts that fetch and clean source data |
| `tests/` | tests |

## Rules for data

- Every value needs a source link and the year it describes.
- Never fill a gap with a guess, an average or a zero.
- Keep a ranking's own bands and ties (for example "201–250").
- Only use images you may reuse, and credit them.

## Rules for code

- Never commit keys, tokens or `.env` files.
- Server-only secrets never get a `NEXT_PUBLIC_` or `VITE_` prefix.
- Be kind in reviews and issues.

Questions? Open an issue with the `question` label.
