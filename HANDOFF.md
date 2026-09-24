# Read this first, whichever assistant you are

Written 2026-09-23, when this work moved to a different model. Nothing in this
repository depends on a particular assistant: it is plain HTML, CSS and
JavaScript with no build step. This file exists so a new one does not have to
infer the rules from the code, and does not undo a decision by accident.

Read this, then `PRIVACY.md`, then `INJECTION.md`. `README.md` is the reference
for layout, commands and the data categories, and it is still accurate.

## What the site is for

It is the link Joshua spends. It goes in every LinkedIn follow up and in any
form field named portfolio, website or additional links. A recruiter opens it
on a phone and gives it about ninety seconds.

The brief it was built from asked for one thing: a stranger should leave
knowing what he built, and should have enjoyed finding out. That is the
standard for any change. A page that is accurate and takes four minutes to
reach a point has failed at the thing the site is for.

## The nine decisions that are not yours to reverse

Each one is here because reversing it costs something specific.

**1. No build step, no dependencies, no framework.** GitHub Pages serves this
branch as it is. A bundler adds a build that can break between his push and the
live site, and a dependency tree that can serve someone else's code from his
domain. Verified 2026-09-23: the site loads no off-site script, stylesheet or
font. Every interactive is canvas 2D over the helpers in `shared/site.js`.

**2. The project cards on the home page are static HTML.** `projects/manifest.js`
supplies only the canvas preview function. With JavaScript disabled the site is
still a working, readable portfolio. Generate the cards from the manifest and it
becomes a blank page for anyone whose scripts are blocked, which includes some
corporate networks.

**3. Light is the default theme, regardless of the system setting.** His call on
2026-09-15. Dark is available from the header button and remembered in
`localStorage`. Do not make it follow `prefers-color-scheme`.

**4. Every internal link ends in `index.html`.** He opens the repository from
the file system as well as from the web, and there a folder link shows a
directory listing. `.nojekyll`, `404.html` and the redirect at
`projects/index.html` exist for the same reason.

**5. Every number on a project page is labeled measured, simulation or
illustrative**, on the page, next to the thing itself. Nothing illustrative is
ever written as though it were measured. The definitions are in `README.md`.
This is the difference between a portfolio and a claim he cannot defend when an
engineer asks about it.

**6. Both checkers stay green.** `node scripts/check_site.mjs` and
`node scripts/check_a11y.mjs`. They are the only automatic defense against a
broken link, an unlabeled canvas, a missing sitemap entry or a contrast
regression. Do not relax a threshold to make a page pass; change the page.

**7. The word is "resume", never the accented spelling.** The accented form
reads as machine writing to him, and `check_site.mjs` fails on it.

**8. Every interaction has a keyboard equivalent, and animation respects
`prefers-reduced-motion`.** Nothing essential is hover-only or drag-only. Where
a canvas takes a drag, the same variable has a slider or buttons beside it.
Charts separate series by dash pattern and marker as well as color.

**9. Never push.** He pushes over SSH himself when he judges it ready. Commit
locally and tell him what is waiting. He has said this directly, and it is not a
preference to work around. It is also one of the three controls in
`INJECTION.md`, so relaxing it costs more than convenience.

## The resume on the site

`resume.pdf` is the Industrial Roundtable general variant from the private
pipeline repository, rebuilt for the web by `scripts/build_web_resume.py`. It
makes three changes to the source and asserts each one, then stops:

1. removes the phone number, because this copy is public and crawlable
2. moves `EDUCATION` above `WORK EXPERIENCE`, which is where it belongs on
   every version
3. adds `\usepackage[T1]{fontenc}`, without which the entry separator extracts
   as a pipe followed by U+2190 and a parser reads the whole entry line as one
   field

Rebuild it after the source variant changes:

```
python scripts/build_web_resume.py
pdflatex -interaction=nonstopmode scripts/resume_web.tex
```

Then check the result against the consumer, not against your own eye. A machine
reads this page before a person does. From the pipeline repository:

```
python scripts/parse_check.py resume.pdf
```

Three things have to be true. One page. No phone-shaped string and no U+2190 in
the text layer. Every entry resolving to a title and an organization rather than
`SINGLE FIELD`. On 2026-09-23 the live copy failed the last two: sixteen stray
arrows, and four of six entries including Taiwan Space Agency coming out as one
undifferentiated field. It looked perfect on screen the whole time.

Then open the PDF and look at it, every time, for stretched spacing, a stranded
entry title, or a heading with nothing under it. No check can see the page.

## Running the checks

```
node scripts/check_site.mjs
node scripts/check_a11y.mjs
```

The first walks every page: local links and assets resolve to a file that
exists and is not a directory, every manifest slug has a page and a card, the
sitemap matches, ids are unique, images have alt text, canvases are labeled or
marked decorative, and the head carries a title, description and canonical.

The second computes contrast ratios from the CSS tokens against WCAG AA, finds
controls with no accessible name and click handlers on elements that cannot take
focus, and confirms the focus and reduced-motion rules exist. It is a floor, not
an audit. For the full thing, serve the site and run axe:

```
python -m http.server 8000
npx @axe-core/cli http://localhost:8000/index.html
```

## Adding a project

`README.md` has the six steps. The part worth repeating here is that a card in
`index.html` and an entry in `projects/manifest.js` are two separate edits by
design, because of decision 2 above, and `check_site.mjs` fails if they drift.

## Pending, and dated

**The graduation date changes to May 2028 in mid-October 2026**, his call on
2026-09-22. It is senior standing by credit and it is what will actually be
true. The timing is deliberate: it waits on decisions in progress, so that
nothing on the site contradicts a document already in front of someone.

The private repository lists the places to change and does not list this site,
which is the gap worth closing on the day. Here it is seven strings across two
files: `index.html` at the facts chip and in the about paragraph, and
`about/index.html` in the description, the og and twitter descriptions, the
byline and the body. `resume.pdf` follows automatically once the source variant
changes, because the build script copies the contact and education blocks
verbatim.

Do not make this change early. The date on the page has to match the date on the
resumes already submitted until those are resolved.

## What is verified, and what is not

Verified: every page and asset resolves, both checkers pass, no horizontal
overflow at 320, 375 and 430 px on eleven pages, the SoCET emulator reproduces
the real RTL on three test matrices, and the resume extracts cleanly.

Not verified: how any specific ATS renders the PDF, how the site performs on a
slow connection, and whether the illustrative values on the TASA and Lunabotics
pages resemble the real ones. Those carry marked hooks in the source saying what
real data would replace them. Leave the hooks; they are how the next person
knows the number is a placeholder.
