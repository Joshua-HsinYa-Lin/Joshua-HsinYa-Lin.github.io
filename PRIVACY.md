# What is public on purpose, and what is not

Written 2026-09-23. The site exists to be found, opened and remembered. Privacy
here is not obscurity, which would defeat the point. It is control over which
facts are public, made once, deliberately, and not drifted away from by a later
change nobody examined.

## Everything public, as of 2026-09-23

Checked against the working tree rather than from memory.

**In the HTML, on every page.** His name in both forms, Hsin Ya Lin and Joshua
Lin. His Purdue email, seven times across `index.html` and `about/index.html`,
plus once more in the JSON-LD `Person` block. Links to his GitHub profile and
his LinkedIn. Purdue, BS Electrical Engineering, GPA 3.98, graduating December
2028, seeking Summer 2027 internships. The projects, their figures, and the
engineering claims on each page.

**In `resume.pdf` only**, because it is the document a recruiter files rather
than a page a crawler summarizes: city and state, and US Permanent Resident.

**Not published anywhere on the site:** his phone number.

**In the contact form's markup:** the same Purdue email, as the address the
relay forwards to. It is already public in eight other places, so the form adds
no new exposure.

## Why the email stays

It is scrapeable, in plain text, seven times over, and that is the correct
trade. A recruiter who opens the portfolio at eleven at night has to be able to
reach him in one tap, and plenty of people will not fill in a form. The same
address is on every resume he has handed across a table this season. Removing
it from the site protects nothing that is not already out, and costs the one
thing the site is for.

This is a decision, not an oversight. Do not "fix" it, and do not replace it
with an image or an obfuscation script that breaks click-to-mail on a phone.

## Why the phone number does not

A phone number is the field that turns a public page into unsolicited calls and
SMS, and it is the one contact route he cannot filter. It is on the resume he
hands to a person, and it is stripped from the copy a crawler can read.
`scripts/build_web_resume.py` removes it and asserts that nothing phone-shaped
survives.

Residency stays, on the PDF, on purpose. A hardware engineer told him directly
that putting it on the page was the right call, because it saves both sides the
time when a role turns out to be citizenship-gated.

## The contact form collects other people's data

Added 2026-09-24 at his request, for recruiters who have interest. It is the
first thing on the site that handles data belonging to someone other than him,
so it is built to hold as little as possible.

**What it asks for.** Name, email, company, an optional role or team, and a
message. Nothing else, and no field is there for tracking.

**Where it goes.** Straight from the visitor's browser to FormSubmit, a free
form relay, which emails it to his Purdue address. The site stores nothing:
there is no database, no log, and no copy in either repository. FormSubmit does
see every submission in transit, and that is the cost of a form on a static
site. The note under the form says so, in one line, where the visitor reads it
before sending.

**What it never becomes.** A submission is private correspondence. It never goes
into this repository, a public file, a commit message or a page, and a
recruiter who writes through the form is never named on the site. This is the
same rule as the one below about naming people, applied to people who wrote to
him.

**Why FormSubmit and not a service with an account.** It needs no account and
no key. He activates it once by clicking the confirmation link FormSubmit emails
him after the first submission, and there is nothing for him to maintain. Any
other relay would need an account created in his name, which no assistant does.
If he ever wants to switch, the action URL in `index.html`, the endpoint in its
script, `FORM_TARGETS` in `check_site.mjs` and this section change together.

**Two quiet spam filters, and no captcha on the normal path.** A field hidden
from people that bots fill in, and a submission sooner after page load than a
person could fill four fields. Either one gets a fake success and nothing is
sent. With scripts off, FormSubmit's own reCAPTCHA page applies.

**When the relay fails**, including before he has activated it, the visitor is
handed a prefilled email with their message in it rather than an error, so what
they typed is never lost.

## What never becomes public

The private pipeline repository sits next to this one on his machine and holds
material that would damage him if it were published. Categories, not instances,
because this file is itself public:

Which companies he has applied to and at what stage. The names of recruiters and
engineers he has spoken to, and his notes on those conversations. Interview
debriefs and preparation. His own assessments of himself, his uncertainty about
direction, and his read on other people. Anything about his family.
Compensation. Anything under NDA beyond what is already public.

**That repository has no git remote, and must never be given one.** It is local
only. Adding a remote and pushing it, for any reason that sounds helpful at the
time, publishes all of the above in one action.

## The flow is one way

Engineering facts move from the private repository to this site. Nothing moves
the other way, and the process record never moves at all.

A fact qualifies for the site when it is about the work rather than about the
search, and when it is already public at that level of detail. The numbers on
this site are the numbers on his resume, which he hands to strangers. That is
the test.

Two project-level boundaries, both already stated in `README.md`, with the
reasons here.

**Taiwan Space Agency** appears at the level already public: the photographs,
the blurred poster, and the figures that are on his resume. Every simulation on
that page is generic physics with generic inertias and gains, not TASA's. The
work is under NDA and the interactives are built so that no version of them
leaks a parameter.

**Purdue SoCET** appears at architecture level. Nothing about process, tool
configuration or PDK.

## No one else is named

No teammate, classmate, mentor, manager, recruiter or professor appears
anywhere on this site. Verified 2026-09-23 by scanning every page. The FRC page
links to a public team roster; linking a public page is not naming a person.

This is the boundary most easily crossed by a well-meant sentence. "Worked with
X on the power board" credits someone who did not agree to appear on a stranger's
portfolio, and a project page is not the place to ask them.

## Git history is public too

Deleting something from a file does not delete it from the repository. Every
commit on `main` is readable by anyone, forever, and GitHub serves the full
history.

This is not hypothetical here. His phone number was published twice: in the
first `resume.pdf` committed, and in the script written to strip it from the
resume, which matched the number as a literal string and so contained it. The
script was changed on 2026-09-23 to match by shape.

**The history was rewritten on 2026-09-24, at his instruction.**
`git filter-repo --sensitive-data-removal --no-fetch` replaced the literal in
every old file and swapped that first `resume.pdf` for the next version
committed, which never had the number. Verified the same day: the current files
are byte-identical to before, all 29 commits and their messages are kept, and
neither any file nor any PDF text layer in any commit contains the number. Every
commit from the first changed one onward has a new hash, so the rewrite reached
GitHub as a force push, which he ran.

`--no-fetch` is deliberate. Without it, that mode fetches everything from GitHub
as a mirror and discards local commits that were not pushed yet, and it signs
in with his key to do it. GitHub held only `main`, with no tags, pull requests or
forks, so the local rewrite covered everything there was.

What a force push does not reach: GitHub can keep serving old commits by their
old hashes from cached views until GitHub Support purges them, and any clone
made before the rewrite still holds the old history. Such a clone is thrown away
and cloned again, never pushed.

The rule for anything after this: nothing sensitive enters a file in this
repository, not even temporarily, not even in a comment, not even in a script
that exists to remove it. There is no staging area in a public repository.

## Before publishing anything new

Four questions, in order.

Is every fact on the new page already public at this level of detail, or does it
come from the fact bank at resume level? Does it name anyone other than him?
Does it contain a contact route other than the email, the two profile links and
the contact form?
Would he be comfortable with a recruiter, a professor and a competitor reading
it, since all three can?

If any answer is uncertain, ask him. A page can be published a day later. It
cannot be unpublished.
