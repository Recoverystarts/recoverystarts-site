# recoverystarts.com

Kept basic: what's here and how to run it.

The static website for **Recovery Starts**: a free meeting finder. Every meeting links to the
website that lists it.

Deployed by the **Cloudflare Pages ↔ GitHub integration**: every push to `main`
builds. Build command `sh scripts/pages-dist.sh`, output directory `dist`;
Pages Functions come from `functions/`. The custom domains `recoverystarts.com`
and `www.recoverystarts.com` point at the project.

The reading pages (Big Book, Steps, Traditions, Concepts, A.A. questions, daily
readings) are at https://12stepreflections.com, repo `Recoverystarts/12stepreflections`.
`_redirects` sends their old addresses there (301). No page here links to them;
`scripts/readings-moved.js` lists the folders and takes such links off.

## Structure

```
/
├── index.html              # Home
├── about/  add-meeting/  privacy/   # one folder per page, served at /<folder>/
├── <lang>/                 # translated pages (built by scripts/i18n/)
├── style.css  app.js       # shared styles and site script
├── functions/              # Pages Functions (/api/*, /bigbook/*)
├── scripts/                # page generators, checks, CI
│   └── header/             # the one header (meeting-finder's sitenav.mjs bar) and the "Download the app" spot
├── i18n/                   # translation sources
├── data/                   # reading sources the generators read (not served)
├── robots.txt  sitemap*.xml
└── assets/
```

Clean URLs: Cloudflare Pages serves `about/index.html` at `/about/`. There is
no `_redirects` SPA catch-all, so an unknown URL returns a normal 404.

`app.recoverystarts.com` is a separate `CNAME → Railway`, not part of this repo or this
Pages project; no page here links to it.
