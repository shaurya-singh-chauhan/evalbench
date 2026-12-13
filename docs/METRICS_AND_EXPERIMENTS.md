# Metrics, Event Taxonomy & Experimentation Plan

## 1. North Star Metric
**Weekly Launch Readiness Memos Exported (`launch_memo_exported`)**
- Proves an AI PM completed an evaluation trade-off analysis and exported a concrete Go/No-Go decision artifact for leadership review.

## 2. Event Taxonomy (Implemented in Live Telemetry Drawer)
| Event Name | Trigger | Key Properties |
| :--- | :--- | :--- |
| `evalbench_loaded` | Workspace mounts | `scenario`, `model`, `prompt` |
| `scenario_switched` | User switches FinBot ↔ MediNote | `scenario` |
| `model_tier_switched` | User toggles Flash-Lite / Flash / Pro | `model` |
| `prompt_version_switched` | User toggles v1 Baseline ↔ v2 Grounded | `version` |
| `guardrail_updated` | User drags a launch threshold slider | `field`, `value` |
| `custom_eval_executed` | User runs a custom golden test case | `scenario`, `category`, `engine` |
| `launch_memo_exported` | User copies or downloads `.md` memo | `scenario`, `verdict`, `format` |

## 3. Proposed A/B Experiments
- **Experiment 1 (Default Landing State):** Compare landing on `v1 Baseline` (`NO-GO` red banner showing why grounding matters) vs. landing on `v2 Grounded` (`GO` green banner) to measure which drives higher `prompt_version_switched` exploration.
- **Experiment 2 (Inline Cost Alert on Model Switch):** Show a live margin delta badge (`+$18/1k MAU`) inside the Model Tier toggle to test whether surfacing unit economics earlier increases `Unit Economics` tab engagement.
