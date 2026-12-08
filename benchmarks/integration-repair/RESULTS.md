# All repair sessions

Every completed session is included, including retries, rejected outputs and prompt ambiguity. Total tokens include cached input; they are not billed cost. Sessions overlapped and outputs differ. This is not a controlled efficiency comparison. [Method and decisions](README.md).

| Session | Quality | Seconds | Turns | Tools | Total tokens | Uncached input | Output |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [walkthrough-terra](evidence/walkthrough-terra/prompt.txt) | Needs follow-up | 125.5 | 13 | 17 | 397,737 | 36,101 | 2,980 |
| [walkthrough-luna](evidence/walkthrough-luna/prompt.txt) | Needs follow-up | 194.7 | 17 | 19 | 511,485 | 44,388 | 5,017 |
| [recorder-terra](evidence/recorder-terra/prompt.txt) | Accepted | 77.2 | 12 | 14 | 363,442 | 11,711 | 2,547 |
| [recorder-luna](evidence/recorder-luna/prompt.txt) | Needs follow-up | 78.5 | 10 | 12 | 255,893 | 38,302 | 2,679 |
| [audit-terra](evidence/audit-terra/prompt.txt) | Needs follow-up | 169.1 | 18 | 27 | 757,030 | 30,313 | 6,205 |
| [audit-luna](evidence/audit-luna/prompt.txt) | Needs follow-up | 164.0 | 13 | 17 | 425,113 | 27,372 | 6,957 |
| [walkthrough-luna-r2](evidence/walkthrough-luna-r2/prompt.txt) | Accepted | 185.0 | 19 | 18 | 608,439 | 39,273 | 5,966 |
| [walkthrough-terra-r2](evidence/walkthrough-terra-r2/prompt.txt) | Accepted | 130.7 | 12 | 15 | 366,532 | 15,198 | 3,174 |
| [recorder-luna-r2](evidence/recorder-luna-r2/prompt.txt) | Accepted | 108.5 | 12 | 14 | 319,069 | 23,784 | 4,213 |
| [audit-terra-r2](evidence/audit-terra-r2/prompt.txt) | Accepted | 137.5 | 16 | 33 | 669,223 | 39,752 | 4,959 |
| [audit-luna-r2](evidence/audit-luna-r2/prompt.txt) | Needs follow-up | 412.3 | 23 | 34 | 1,058,738 | 56,125 | 18,165 |
| [audit-luna-r3](evidence/audit-luna-r3/prompt.txt) | Accepted | 379.3 | 19 | 25 | 876,243 | 57,527 | 18,204 |

## Parent quality review

**walkthrough-terra:** Exact name/export correct, but default plain-text CSV preview was too small; replaced with readable labelled preview in r2.

**walkthrough-luna:** First take failed on a raw CSV substring comparison; repair shortened the requested name to Paper. Preserved both takes. Inline input was ambiguous.

**recorder-terra:** Exact quoted name and cents survive reload; actual failure then Connected; clean mobile capture and complete crop outline; matching inspected video.

**recorder-luna:** Recorded Paper instead of the complete quoted name; initial inline input was ambiguous. Other evidence checks passed; rerun uses input.json.

**audit-terra:** Interpreted the inline input as separate Paper and A records; reported genuine boundary/export failures and observed recovery. Supplemental takes retained.

**audit-luna:** Interpreted the inline input as separate Paper and A records; parsed exports and observed recovery correctly. Rerun uses input.json.

**walkthrough-luna-r2:** One take; complete quoted name, parsed downloaded CSV, four readable captions, pointer/highlights after reload, matching fully decoded MP4 and inspected frames.

**walkthrough-terra-r2:** One take; exact quoted name, parsed CSV, readable labelled download preview, four timed captions, navigation aids after reload and matching decoded MP4.

**recorder-luna-r2:** One take; exact input and reload, actual 503 then successful recheck, clean mobile screenshot and full four-edge mark, matching inspected MP4.

**audit-terra-r2:** Two successful takes, four committed records. Correct independent verdicts, exact parsed CSV values, observed recovery, clean mobile captures, inspected matching videos. Duplicate-click feedback qualified.

**audit-luna-r2:** Correct final product findings, but seven writes exceeded the six-write limit. Undefined variable then duplicate declaration caused retries; all failed media/snapshots retained. Agent disclosed breach. Archived snapshots preserve executed code even though authoring files were repaired.

**audit-luna-r3:** Two successful takes, four committed records, no retries. Syntax preflight used; exact quoted name, parsed healthy/broken CSV, actual recovery, clean stills, correct independent verdicts and matching inspected videos. Mobile evidence covers the empty layout only. Minor report wording says dollars although fixture specifies no currency; numeric finding is verified.
