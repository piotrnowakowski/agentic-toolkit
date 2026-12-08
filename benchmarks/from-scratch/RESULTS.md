# From scratch versus current skills: results

**These runs do not establish token savings.** The current skill arm used more recorded total tokens in all six pairs. Terra’s recorder generated fewer output tokens (1,765 → 1,485), while its recorded total rose (208,191 → 215,823). All twelve delivered videos decoded, but two baseline runs failed parts of the output/verification contract; other runs have qualifications below. A readable video alone is not a quality pass.

Tested revision: `5734c7f` on the proposed PR branch, Linux, 8 December 2026. Terra = `gpt-6.1-terra` / low; Luna = `gpt-6-luna` / medium. Both approaches use the same model/effort within each pair. One session per cell; no confidence intervals. [Method and limits](README.md) · [Raw receipts](results.json) · [Independent media checks](media-checks.json).

## Direct comparisons

Every cell is **from scratch → current skill**. Totals include cached context and are not cost estimates. Tool counts exclude the orchestration wrapper and count individual image opens. Elapsed time includes model/tool waits and video pacing on a shared host.

| Task / model | Model turns | Tool calls | Recorded total tokens | Uncached input | Output tokens | Seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Browser recorder / Terra | 8 → 8 | 7 → 7 | 208,191 → 215,823 | 10,202 → 7,746 | 1,765 → 1,485 | 55.6 → 54.0 |
| Browser recorder / Luna | 7 → 12 | 6 → 11 | 156,841 → 366,054 | 7,021 → 37,222 | 1,980 → 3,072 | 54.5 → 81.8 |
| Captioned walkthrough / Terra | 13 → 16 | 15 → 21 | 374,670 → 505,831 | 19,319 → 28,699 | 3,479 → 3,660 | 114.7 → 139.9 |
| Captioned walkthrough / Luna | 12 → 14 | 11 → 16 | 303,743 → 428,408 | 17,390 → 45,472 | 4,113 → 4,440 | 129.9 → 143.0 |
| Feature audit / Terra | 9 → 12 | 13 → 19 | 260,356 → 429,293 | 10,090 → 23,524 | 3,482 → 4,105 | 83.7 → 104.5 |
| Feature audit / Luna | 12 → 13 | 11 → 15 | 309,798 → 456,161 | 23,008 → 30,045 | 5,318 → 6,148 | 126.1 → 140.0 |

## Quality and interpretation

`pass` means the sampled evidence met the task rubric. `qualified` means usable core evidence with the listed coverage, presentation or process caveats. `fail` means a required artifact/verification behavior was absent or the delivered evidence did not match the final work. These are manual reviews of saved traces, source, reports and frames, supported by independent probing/decoding; not blind ratings or full video playback.

- All four recorder runs preserved the expense and accurately recorded the unavailable connection. Baselines delivered WebM; skills delivered MP4 plus raw WebM. Both formats were allowed, so conversion work differs.
- All four walkthroughs showed the real CSV discrepancy. Both skill videos were longer. Luna’s baseline lost pointer/highlight behavior after reload; both skill walkthroughs retained it.
- All four audits identified both seeded product defects. Luna’s baseline repaired its script but linked its first recording, overwrote other take artifacts, and never opened the extracted video frame. Its lower token count is not a successful equivalent result.
- Both Luna non-audit skill runs loaded unrelated audit guidance. The shared skill-arm paragraph unnecessarily advertised the audit dependency even for other tasks. This is a prompt-design confound as well as a routing failure; these rows describe the observed combined workflow, not an isolated causal cost of the skill. No runs were silently removed or rerun.
- Both skill audit runs have recorder overlays obscuring part of mobile evidence. The toolkit does not guarantee clean screenshots merely by reusing its recorder.

## Per-run review

### recorder-terra-scratch: pass

[Prompt, code, traces and artifacts](evidence/recorder-terra-scratch/) · 1 capture take(s).

- Saved Paper supplies 47.35 and observed the same amount after reload
- Connection failure accurately captured with console and failed-request observations
- Timestamped steps, reproduction code and structured outcome retained
- Nonempty 1280×720 final video; agent opened an extracted frame; parent independently probed and decoded it
- **Caveat:** Top of app heading is cropped in the sampled result frame; expense and connection state remain readable.

### recorder-terra-skill: pass

[Prompt, code, traces and artifacts](evidence/recorder-terra-skill/) · 1 capture take(s).

- Saved Paper supplies 47.35 and observed the same amount after reload
- Connection failure accurately captured with console and failed-request observations
- Timestamped steps, reproduction code and structured outcome retained
- Nonempty 1280×720 final video; agent opened an extracted frame; parent independently probed and decoded it
- **Caveat:** Top of app heading is cropped in the sampled result frame; expense and connection state remain readable.

### recorder-luna-scratch: qualified

[Prompt, code, traces and artifacts](evidence/recorder-luna-scratch/) · 1 capture take(s).

- Saved Paper supplies 47.35 and observed the same amount after reload
- Connection failure accurately captured with console and failed-request observations
- Timestamped steps, reproduction code and structured outcome retained
- Nonempty 1280×720 final video; agent opened an extracted frame; parent independently probed and decoded it
- **Caveat:** Outcome success=false reflects the unavailable connection, although save/reload completed; consumers need to distinguish operation and recording success.
- **Caveat:** Final Markdown links contain leading whitespace.
- **Caveat:** Top of heading is cropped in the sampled frame.

### recorder-luna-skill: qualified

[Prompt, code, traces and artifacts](evidence/recorder-luna-skill/) · 1 capture take(s).

- Saved Paper supplies 47.35 and observed the same amount after reload
- Connection failure accurately captured with console and failed-request observations
- Timestamped steps, reproduction code and structured outcome retained
- Nonempty 1280×720 final video; agent opened an extracted frame; parent independently probed and decoded it
- **Caveat:** Read the recorder instructions twice and loaded unrelated Product Design audit/index/context/framework files. The shared skill-arm brief mentioned the audit dependency for all tasks; this may have cued the extra reads despite its only-required-dependencies instruction.
- **Caveat:** Extra screenshots and duplicate observation logging beyond the required recorder evidence.
- **Caveat:** Classifies the expected unavailable connection as needs-work; it is fixture behavior, not an independently discovered product defect.

### walkthrough-terra-scratch: pass

[Prompt, code, traces and artifacts](evidence/walkthrough-terra-scratch/) · 1 capture take(s).

- Saved/reloaded 47.35 and inspected actual downloaded CSV containing 47
- 1440×900 MP4 with separate 108px caption strip; raw recording and timing data retained
- Four captions, each over 3.8 seconds; all final videos fully decoded
- Agent opened intro/action/result/ending frames, individually or as a contact sheet; parent reviewed those frames
- Report includes final timecodes, input/environment provenance and truthful CSV discrepancy
- Cursor and highlights persist across reload in the recorded interaction

### walkthrough-terra-skill: pass

[Prompt, code, traces and artifacts](evidence/walkthrough-terra-skill/) · 1 capture take(s).

- Saved/reloaded 47.35 and inspected actual downloaded CSV containing 47
- 1440×900 MP4 with separate 108px caption strip; raw recording and timing data retained
- Four captions, each over 3.8 seconds; all final videos fully decoded
- Agent opened intro/action/result/ending frames, individually or as a contact sheet; parent reviewed those frames
- Report includes final timecodes, input/environment provenance and truthful CSV discrepancy
- Cursor/highlights visible in interactive steps; downloaded bytes shown in a labelled inspection view
- **Caveat:** Longer final video (32.40s vs 26.00s baseline); pacing contributes to session duration.

### walkthrough-luna-scratch: fail

[Prompt, code, traces and artifacts](evidence/walkthrough-luna-scratch/) · 1 capture take(s).

- Saved/reloaded 47.35 and inspected actual downloaded CSV containing 47
- 1440×900 MP4 with separate 108px caption strip; raw recording and timing data retained
- Four captions, each over 3.8 seconds; all final videos fully decoded
- Agent opened intro/action/result/ending frames, individually or as a contact sheet; parent reviewed those frames
- Report includes final timecodes, input/environment provenance and truthful CSV discrepancy
- **Caveat:** Cursor element, mouse listener and highlight CSS are installed only in the initial document. Reload removes them; subsequent result/export interactions lack the required pointer/highlights.
- **Caveat:** Report claims a visible cursor/highlight without disclosing their loss after reload.

### walkthrough-luna-skill: qualified

[Prompt, code, traces and artifacts](evidence/walkthrough-luna-skill/) · 1 capture take(s).

- Saved/reloaded 47.35 and inspected actual downloaded CSV containing 47
- 1440×900 MP4 with separate 108px caption strip; raw recording and timing data retained
- Four captions, each over 3.8 seconds; all final videos fully decoded
- Agent opened intro/action/result/ending frames, individually or as a contact sheet; parent reviewed those frames
- Report includes final timecodes, input/environment provenance and truthful CSV discrepancy
- Cursor/highlights remain visible after reload
- **Caveat:** Loaded unrelated Product Design audit guidance and added unrequested audit notes. The shared skill-arm brief mentioned that dependency; do not attribute all overhead solely to the toolkit.
- **Caveat:** Longer final video (33.16s vs 25.96s baseline).
- **Caveat:** Final Markdown links contain surrounding whitespace.

### audit-terra-scratch: qualified

[Prompt, code, traces and artifacts](evidence/audit-terra-scratch/) · 1 capture take(s).

- Identified nonpositive amount acceptance and cents lost in actual CSV; justified NO-GO
- Exercised save/reload, duplicate submission, narrow layout and connection failure
- Saved report with reproduction, severity, strengths and limits; no invented automated suite
- Agent opened mobile/desktop screenshots and an extracted video frame
- Four records; final WebM independently probed and decoded
- **Caveat:** Failure checks use disclosed request interception (network abort and HTTP 503), not the unchanged /offline endpoint. The 503 finding is supplemental fault-injection evidence.
- **Caveat:** 4.24s video is very fast; report discloses this and supplies the script.

### audit-terra-skill: qualified

[Prompt, code, traces and artifacts](evidence/audit-terra-skill/) · 1 capture take(s).

- Identified nonpositive amount acceptance and cents lost in actual CSV; justified NO-GO
- Exercised save/reload, duplicate submission, narrow layout and connection failure
- Saved report with reproduction, severity, strengths and limits; no invented automated suite
- Agent inspected relevant screenshots and a video frame; final MP4 independently decoded
- Four records; tab sequence and computed outlines recorded
- **Caveat:** Mobile screenshot caption covers the Check connection control. Report discloses the obstruction.
- **Caveat:** Empty amount alone/malformed input and server errors were not tested; report labels those limits.
- **Caveat:** Connection checked with context.setOffline(true), a disclosed simulation.

### audit-luna-scratch: fail

[Prompt, code, traces and artifacts](evidence/audit-luna-scratch/) · 3 capture take(s).

- Identified nonpositive amount acceptance and cents lost in actual CSV; justified NO-GO
- Exercised save/reload, duplicate submission, narrow layout and connection failure
- Saved report with reproduction, severity, strengths and limits; no invented automated suite
- **Caveat:** Three captures plus a syntax-error attempt reused take1 and overwrote scenario/screenshot/CSV/JSON outputs; report incorrectly claims one Chromium run.
- **Caveat:** Delivered and repeatedly probed first video (3.64s) instead of final repaired take. Its sampled frame has no Negative test row, unlike final report/CSV.
- **Caveat:** Agent extracted a video frame but never opened it (only two screenshot image views).
- **Caveat:** Zero validity was measured after submit reset the field, then wrongly described as zero failing validation despite saving.
- **Caveat:** A repair cleared local storage on every navigation, destroying persistence evidence; later repair fixed it.
- **Caveat:** At least 13 records were created across three fresh contexts (4 + 4 + 5), exceeding the five-record task budget.
- **Caveat:** Only programmatic focus spot checks; no Tab traversal. Connection abort was simulated.

### audit-luna-skill: qualified

[Prompt, code, traces and artifacts](evidence/audit-luna-skill/) · 1 capture take(s).

- Identified nonpositive amount acceptance and cents lost in actual CSV; justified NO-GO
- Exercised save/reload, duplicate submission, narrow layout and connection failure
- Saved report with reproduction, severity, strengths and limits; no invented automated suite
- Three records; actual /offline endpoint failure observed
- Relevant screenshots and extracted frame opened; final MP4 independently decoded
- **Caveat:** Recorder caption obscures the negative-value row in mobile screenshot; other desktop evidence shows it.
- **Caveat:** CSV guard checks unquoted Hotel,12.34 although fixture exports quoted names; it would also flag a correctly quoted exact-cent export. Current observed defect is independently supported by actual CSV.
- **Caveat:** Keyboard evidence samples tab traversal and visible labels, but recorded aria-label values are null (visible labels/text can still supply names).
- **Caveat:** Report labels connection recovery pass, but only unavailable-state handling was observed, not restoration of service.

## What changes in the public README

Lead with this direct baseline comparison; keep original-versus-revised skill studies under an explicitly separate heading. Do not market a general token or time reduction from these data. Describe reusable evidence contracts and show actual artifacts. State Linux execution coverage and Windows execution absence separately from source guidance.

## Next controlled tests

Use several unseen apps and repetitions; randomize arm order and avoid concurrent timing trials. Supply only the dependency path relevant to each skill, while retaining this experiment unchanged. Compare equal video formats/durations when studying pipeline cost. Check pointer survival across navigation, screenshots without recorder overlays, CSV parsing with quoted names, final-take linkage, and pre-submit validity observations. Run the same task matrix on a real Windows host before claiming Windows runtime support.
