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

## Why the email stays

It is scrapeable, in plain text, seven times over, and that is the correct
trade. A recruiter who opens the portfolio at eleven at night has to be able to
reach him without a form. The same address is on every resume he has handed
across a table this season. Removing it from the site protects nothing that is
not already out, and costs the one thing the site is for.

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

This is not hypothetical here. The script that removes his phone number from the
public resume matched the number as a literal string, so the number it exists to
delete was published in plain text in the script. Fixed on 2026-09-23 to match
by shape instead, but the earlier commits still contain it and always will
unless the history is rewritten.

If he wants it gone from the history, that is a filter-repo pass and a force
push, and both are his to run. If he decides it is not worth it, the reasoning
is that the number was already on forty-five paper resumes handed to strangers;
the only new exposure is to automated scrapers.

The rule for anything after this: nothing sensitive enters a file in this
repository, not even temporarily, not even in a comment, not even in a script
that exists to remove it. There is no staging area in a public repository.

## Before publishing anything new

Four questions, in order.

Is every fact on the new page already public at this level of detail, or does it
come from the fact bank at resume level? Does it name anyone other than him?
Does it contain a contact route other than the email and the two profile links?
Would he be comfortable with a recruiter, a professor and a competitor reading
it, since all three can?

If any answer is uncertain, ask him. A page can be published a day later. It
cannot be unpublished.
