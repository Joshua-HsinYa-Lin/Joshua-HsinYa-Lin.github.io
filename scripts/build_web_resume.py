"""Build the web copy of the resume from the Sandbox source.

Two transforms, both reversible and both verified here rather than trusted:
  1. remove the phone number from the contact line
  2. move the EDUCATION section to the top, above WORK EXPERIENCE

Nothing else changes. The script asserts that the set of non-empty lines is
identical before and after the move, so a reorder can never silently become
an edit.
"""
import pathlib, re, shutil, sys

SRC = pathlib.Path(r"C:/Users/Joshua/My_Docs/Purdue Career/Resume Sandbox/Resume Sandbox/applications/ir-general/Joshua_Resume_Irgeneral.tex")
OUT = pathlib.Path(r"C:/Users/Joshua/AppData/Local/Temp/claude/C--Users-Joshua-My-Docs-Purdue-Career-Resume-Sandbox-Resume-Sandbox/58a605dd-88e0-4a77-bb60-0320f51915b5/scratchpad/resume_web/resume_web.tex")

OUT.parent.mkdir(parents=True, exist_ok=True)
shutil.copyfile(SRC, OUT)
s = OUT.read_text(encoding="utf-8")

# 1. phone number
before = s
s = re.sub(r"XXX-XXX-XXXX\s*\\,\\textbar\\,\s*", "", s)
if s == before or "925" in s:
    print("FAILED: phone not removed cleanly")
    sys.exit(1)

lines_before = sorted(l for l in s.splitlines() if l.strip())

# 2. move EDUCATION above WORK EXPERIENCE
edu = re.search(r"\\section\{EDUCATION\}.*?(?=\\section\{)", s, flags=re.S)
if not edu:
    print("FAILED: EDUCATION section not found")
    sys.exit(1)
block = edu.group(0)
s = s[:edu.start()] + s[edu.end():]

anchor = s.find(r"\section{WORK EXPERIENCE}")
if anchor < 0:
    print("FAILED: WORK EXPERIENCE anchor not found")
    sys.exit(1)
s = s[:anchor] + block + s[anchor:]

# Collapse any blank-line run left behind, so spacing stays as it was.
s = re.sub(r"\n{4,}", "\n\n\n", s)

lines_after = sorted(l for l in s.splitlines() if l.strip())
if lines_before != lines_after:
    print("FAILED: the move changed content, not just order")
    only_before = [l for l in lines_before if l not in lines_after][:3]
    only_after = [l for l in lines_after if l not in lines_before][:3]
    print("  lost :", only_before)
    print("  added:", only_after)
    sys.exit(1)

OUT.write_text(s, encoding="utf-8")

order = re.findall(r"\\section\{([A-Z ]+)\}", s)
print("section order:", " -> ".join(order))
print("content lines identical before and after the move:", len(lines_after))
print("OK")
