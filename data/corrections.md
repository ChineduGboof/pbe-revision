# Corrections applied to the website data

The untouched extraction is kept in `data/questions.original.json`. `tools/apply_corrections.py` rebuilds `data/questions.json` from it plus `data/corrections.json`, so every change is traceable and reversible.

| ID | Reference | Original wording | Corrected wording | Reason |
|---|---|---|---|---|
| AS26-Q19 | Mark 1:11 | …I amd well… | …I am well… | Typing error: "amd" for "am" (NKJV: "in whom I am well pleased") |
| AS09-Q63 | Mark 1:45 | …go his sway… | …go his way… | Typing error: "sway" for "way" (NKJV: "go your way") |
| AS02-Q53 | Mark 1:42 | …spoken to to the leper… | …spoken to the leper… | Accidentally repeated word "to" |
| AS30-Q40 | Mark 2:4 | …the for men bringing… | …the four men bringing… | Typing error: "for" for "four" (the verse describes four men carrying the paralytic) |
| AS30-Q40 | Mark 2:4 | …Jesus. why?… | …Jesus. Why?… | Missing capital letter at the start of a sentence |
| AS34-Q38 | Mark 2:22 | …if new wine it is put… | …if new wine is put… | Accidental extra word "it" (NKJV: "new wine is put into old wineskins") |
| AS01-Q24 | 1 Peter 3:2 | …[huspands...]… | …[husbands...]… | Spelling error: "huspands" for "husbands" |
| AS17-Q40 | 1 Peter 3:18 | …servants to with all fear… | …servants do with all fear… | Typing error: "to" for "do" |

## Reviewed and deliberately NOT changed
- **AS26-Q08, Mark 3:18, "Simon the Cananite"**: this is the spelling used in the NKJV, so it is not a typo (my earlier note in review-notes.md was wrong).
- Short or fragment answers (e.g. "James", "Repent,"): original wording, not errors.
- Small grammar/punctuation oddities that are not spelling or typing mistakes (e.g. "Jesus teaching" for "Jesus' teaching", Mark 1:22) were left as written.
