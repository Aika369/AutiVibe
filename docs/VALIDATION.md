# 90-day validation and the metrics in the product

The platform is built to run the validation programme from the due-diligence review. The centre dashboard computes the same measures the go/pivot/stop decision depends on.

## Phases

| Days | What | Uses the product? |
|---|---|---|
| 1–30 | 30 parent, 15 specialist, 10 buyer interviews; supply audit of centres in Astana and Almaty | No |
| 31–60 | Concierge pilot: 25 families, 2 centres, six weeks | Optional — the product with AI off (`AI_PROVIDER=mock`) is effectively a structured concierge tool |
| 61–90 | Paid pilot: 3–4 centres at a real invoiced price | Yes |

## Measures (src/lib/metrics.ts)

| Measure | Definition in code | Target |
|---|---|---|
| Activation | First activity logged within 7 days of joining, among families who joined ≥7 days ago | ≥ 50% |
| Time to first value | Median hours from joining to first log | < 48 h |
| Weekly engagement | Active families with ≥1 log in the last 7 days | ≥ 55% |
| Activities per week | Median logs in last 7 days among engaged families | ≥ 3 |
| 4-week retention | Families active during their 4th week after joining | ≥ 45% |
| 12-week retention | Families active during their 12th week | ≥ 30% |
| Specialist response time | Median hours from a family message to the next specialist message | < 24 h |
| Unanswered >24 h | Threads whose oldest unanswered family message is >24 h old | 0 |
| AI draft decisions | Accepted / edited / discarded over 30 days | Watch, don't target |

**Not yet measured in-product** (collect by interview / time-and-motion during the pilot): specialist net minutes per family per week (target ≤ 0 by week 8), parent and specialist satisfaction, institutional letters of intent.

## Decision rules (from the review)

- **Continue:** ≥3 centres paid a real invoice; ≥6 LOIs; week-6 engagement ≥60%; specialist time change ≤0; no unresolved safety or data incident.
- **Pivot:** families engage but centres won't pay → sell to foundations / akimats; or centres pay but families disengage → specialist-only caseload tool.
- **Stop:** week-6 engagement <35% and ≤1 of 6 directors would pay, after two iterations.
