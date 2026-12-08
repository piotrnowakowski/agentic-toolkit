# Observed results

One observation per final pair; four contaminated runs excluded. Final Luna recorder/walkthrough cases include improved isolation and supplied paths, so the comparison measures a workflow change, not skill wording alone. Final variants were selected after observing failures.

| Skill / model | Model turns | Total-token Δ | Uncached-input Δ | Output-token Δ | Elapsed Δ | Repairs |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| recorder / terra | 13 → 9 | -35.3% | +226.7% | -7.0% | +8.4% | 0 → 0 |
| recorder / luna | 15 → 7 | -60.1% | -41.6% | -68.3% | -57.1% | 0 → 0 |
| walkthrough / terra | 20 → 13 | -45.1% | -50.1% | -18.3% | -16.6% | 0 → 0 |
| walkthrough / luna | 34 → 19 | -48.8% | -32.7% | -36.5% | -34.6% | 2 → 1 |
| audit / terra | 14 → 14 | -7.3% | -19.1% | +7.0% | +10.6% | 0 → 0 |
| audit / luna | 18 → 13 | -36.1% | +3.9% | -20.4% | -19.5% | 0 → 0 |

Total tokens include repeated cached context; they are not billed cost. Elapsed times include model reasoning, holds, retries and shared-host load.

## Every run, including excluded and intermediate attempts

| Run | Status | Turns | Tool calls | Total tokens | Uncached input | Output | Seconds |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [recorder-terra-original](evidence/recorder-terra-original/usage.json) | accepted with noted limits | 13 | 13 | 371,054 | 9,978 | 1,780 | 63.1 |
| [recorder-luna-original](evidence/recorder-luna-original/usage.json) | excluded: contamination | 19 | 18 | 608,535 | 42,141 | 3,706 | 184.9 |
| [walkthrough-terra-original](evidence/walkthrough-terra-original/usage.json) | accepted with noted limits | 20 | 24 | 680,422 | 40,739 | 3,139 | 125.6 |
| [walkthrough-luna-original](evidence/walkthrough-luna-original/usage.json) | excluded: contamination | 18 | 20 | 640,638 | 53,079 | 5,543 | 227.0 |
| [recorder-luna-baseline2](evidence/recorder-luna-baseline2/usage.json) | accepted with noted limits | 15 | 14 | 409,385 | 24,065 | 5,032 | 125.3 |
| [walkthrough-luna-baseline2](evidence/walkthrough-luna-baseline2/usage.json) | accepted with noted limits | 34 | 33 | 1,370,728 | 76,752 | 8,984 | 363.8 |
| [audit-terra-original](evidence/audit-terra-original/usage.json) | accepted with noted limits | 14 | 20 | 527,414 | 26,966 | 3,680 | 95.3 |
| [audit-luna-original](evidence/audit-luna-original/usage.json) | accepted with noted limits | 18 | 27 | 715,804 | 61,368 | 8,292 | 189.4 |
| [recorder-terra-candidate](evidence/recorder-terra-candidate/usage.json) | accepted with noted limits | 9 | 8 | 240,076 | 32,596 | 1,656 | 68.4 |
| [recorder-luna-candidate](evidence/recorder-luna-candidate/usage.json) | excluded: contamination | 10 | 9 | 268,950 | 45,476 | 1,522 | 54.5 |
| [walkthrough-terra-candidate](evidence/walkthrough-terra-candidate/usage.json) | accepted with noted limits | 13 | 16 | 373,615 | 20,332 | 2,563 | 104.8 |
| [audit-terra-candidate](evidence/audit-terra-candidate/usage.json) | accepted with noted limits | 18 | 25 | 678,802 | 25,070 | 4,772 | 146.7 |
| [walkthrough-luna-candidate](evidence/walkthrough-luna-candidate/usage.json) | verification/scope issue | 25 | 24 | 753,559 | 37,825 | 5,334 | 266.8 |
| [audit-luna-candidate](evidence/audit-luna-candidate/usage.json) | accepted with noted limits | 13 | 17 | 457,193 | 63,778 | 6,599 | 152.4 |
| [audit-terra-followup](evidence/audit-terra-followup/usage.json) | accepted with noted limits | 14 | 18 | 488,738 | 21,824 | 3,938 | 105.4 |
| [walkthrough-luna-followup](evidence/walkthrough-luna-followup/usage.json) | excluded: contamination | 27 | 26 | 886,247 | 47,852 | 4,731 | 167.0 |
| [recorder-luna-verified](evidence/recorder-luna-verified/usage.json) | accepted with noted limits | 7 | 6 | 163,351 | 14,045 | 1,594 | 53.7 |
| [walkthrough-luna-verified](evidence/walkthrough-luna-verified/usage.json) | accepted with noted limits | 19 | 18 | 701,990 | 51,678 | 5,704 | 237.9 |

See [quality observations](quality.json) for repairs, untested coverage, delivery errors and false verification claims. Source variants and prompts are preserved; later fixes do not rewrite earlier results.
