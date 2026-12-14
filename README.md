<p align="center"><img src=".github/assets/banner.svg" alt="CollegeStat: find universities, compare options and plan applications with sourced data" width="100%"></p>

<p align="center">
  <a href="https://collegestat.xyz"><img src="https://img.shields.io/badge/open-collegestat.xyz-0061fc" alt="open collegestat.xyz"></a>
  <a href="https://github.com/britexstudy-gif/CollegeStat/issues/new/choose"><img src="https://img.shields.io/badge/help-fix%20or%20add%20data-0061fc" alt="help fix or add data"></a>
  <a href="https://github.com/britexstudy-gif/CollegeStat/actions/workflows/checks.yml"><img src="https://github.com/britexstudy-gif/CollegeStat/actions/workflows/checks.yml/badge.svg" alt="checks"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-070d22" alt="MIT license"></a>
</p>

# CollegeStat

**Choosing a university is hard when the numbers are scattered and nobody shows where they came from.**
CollegeStat puts universities, rankings, costs, scholarships and deadlines in one place,
and every number links to its source.

👉 **Use it at [collegestat.xyz](https://collegestat.xyz).** Nothing to install.

## What you can do

- **Search** 14,003 universities in 212 countries by country, subject, cost and admission rules.
- **Compare** up to five universities side by side, with charts and a CSV export.
- **Find money:** scholarships and funding linked to each university.
- **Plan your application:** deadlines, checklists, a writing desk for personal statements, and practice questions.
- **Save** your list and plan with an account.

## Help make it better

CollegeStat is only as good as its data, and you can help.

| You found... | Do this |
|---|---|
| a wrong or old number | [Report wrong data](https://github.com/britexstudy-gif/CollegeStat/issues/new?template=wrong-data.yml) with a link to the official source |
| a missing university, scholarship or deadline | [Suggest something to add](https://github.com/britexstudy-gif/CollegeStat/issues/new?template=add-data.yml) |
| something broken on the site | [Report a bug](https://github.com/britexstudy-gif/CollegeStat/issues/new?template=bug.yml) |
| an idea to make it more useful | [Share an idea](https://github.com/britexstudy-gif/CollegeStat/issues/new?template=idea.yml) |
| you want to write code | read [CONTRIBUTING.md](CONTRIBUTING.md) and pick a [good first issue](https://github.com/britexstudy-gif/CollegeStat/labels/good%20first%20issue) |

No GitHub account? Use **Report a problem** or **Contact us** on the site.

## How we treat data

1. **Every number has a source.** Official websites and public datasets (like IPEDS, QS, THE, ARWU), with the year.
2. **Unknown is not zero.** If we don't know a number, we say so instead of guessing.
3. **People check before it goes live.** New data is reviewed before it is published.

## For developers

The app is React 19 and TypeScript on Vinext (Vite) with Supabase (PostgreSQL), hosted on Cloudflare.
[CONTRIBUTING.md](CONTRIBUTING.md) explains how to run it and send a change. The full technical notes
(data pipeline, staff tools, security, history) are in [docs/PROJECT-DETAILS.md](docs/PROJECT-DETAILS.md).

## License

[MIT](LICENSE). Data keeps the license of its source; each source is linked next to its data.
