# Contributing

Thank you for helping. Two kinds of contribution are welcome: challenges to a published prediction, and fixes to the site, scripts or sources.

## Challenge a prediction

If you think a prediction's probability, an assumption or its resolution rule is wrong, file a [challenge](https://github.com/ibrahimkarakira/horizon-arch/issues/new?template=challenge.yml). The form asks for the prediction id, the assumption you dispute and a public evidence URL. The critics guide (`src/content/docs/critics.mdx`, served at `/critics/`) says what counts as a valid challenge, what happens in the 48 hours after you file it, and how a revision that comes from your challenge credits you.

## Change the site or the scripts

1. Open an issue first, so the change is agreed before the work.
2. Install with `npm ci` (the Node version in `package.json` `engines`), then make the change on a branch.
3. Run `npm run check` locally. It runs lint, build, tests, the prediction validator, the source check and the internal link check, and must exit 0. There is no CI; paste the command and its output into the pull request.
4. Every factual statement on a page needs a footnote with its URL and access date (`docs/sourcing-policy.md`).

Code is licensed Apache-2.0 (`LICENSE`).
