"""Build the web copy of the resume from the Sandbox source.

Three transforms, each verified here rather than trusted:
  1. remove the phone number from the contact line
  2. move the EDUCATION section to the top, above WORK EXPERIENCE
  3. add T1 font encoding, so the entry separator survives extraction

Nothing else changes. The script asserts that the set of non-empty lines is
identical before and after the move, so a reorder can never silently become
an edit.
"""
import pathlib, re, shutil, sys

SRC = pathlib.Path(r"C:/Users/Joshua/My_Docs/Purdue Career/Resume Sandbox/Resume Sandbox/applications/ir-general/Joshua_Resume_Irgeneral.tex")
OUT = pathlib.Path(__file__).resolve().parent / "resume_web.tex"

# Matched by shape, never spelled out, so this file can sit in a public repo
# without republishing the number it exists to remove.
PHONE = r"\d{3}-\d{3}-\d{4}"

shutil.copyfile(SRC, OUT)
s = OUT.read_text(encoding="utf-8")

before = s
s = re.sub(PHONE + r"\s*\\,\\textbar\\,\s*", "", s)
if s == before:
    print("FAILED: no phone-shaped string found in the contact line")
    sys.exit(1)
if re.search(PHONE, s):
    print("FAILED: a phone-shaped string is still present")
    sys.exit(1)

lines_before = sorted(l for l in s.splitlines() if l.strip())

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

s = re.sub(r"\n{4,}", "\n\n\n", s)

lines_after = sorted(l for l in s.splitlines() if l.strip())
if lines_before != lines_after:
    print("FAILED: the move changed content, not just order")
    print("  lost :", [l for l in lines_before if l not in lines_after][:3])
    print("  added:", [l for l in lines_after if l not in lines_before][:3])
    sys.exit(1)

# Without T1, \textbar under mathptmx renders correctly and extracts as a pipe
# followed by a stray U+2190, so a parser reads the whole entry line as one
# field and has to guess the employer. Measured on this page before the fix:
# 4 of 6 entries came out SINGLE FIELD, TASA among them.
if "fontenc" not in s:
    mathptmx = r"\usepackage{mathptmx}"
    if mathptmx not in s:
        print("FAILED: no mathptmx line to anchor fontenc to")
        sys.exit(1)
    s = s.replace(mathptmx, mathptmx + "\n" + r"\usepackage[T1]{fontenc}", 1)
if "fontenc" not in s:
    print("FAILED: fontenc not added")
    sys.exit(1)

OUT.write_text(s, encoding="utf-8")

print("section order:", " -> ".join(re.findall(r"\\section\{([A-Z ]+)\}", s)))
print("content lines identical before and after the move:", len(lines_after))
print("wrote", OUT)
print("OK")
