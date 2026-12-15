# Coding agent record

**Project** · Hongyi He’s personal portfolio  
**Date** · December 15, 2026  
**Tool** · ChatGPT Codex, working in a cloud session

## Direction from Hongyi

- Review the portfolio assignment and identify eight projects from my existing work.
- Replace the proposed Tableau dashboard with my campus entrepreneurship experience.
- Build the English portfolio, create a new public GitHub repository, and publish to GitHub Pages. Include my professional contact details.

These are summaries of the requests. The complete conversation contains application and academic context and is kept separate from this public repository.

## How Codex contributed

Codex drafted the English summaries, checked figures against project materials, wrote the HTML, CSS, and JavaScript, and created the illustrations. It used the GitHub integration to record the changes and configured Pages through the browser.

| Development stage | Work and review |
| --- | --- |
| Foundation | Set up an independent repository, a responsive profile, education, interests and contact links. Built a decorative landscape from sampled mathematical curves. |
| Visual design | Created a consistent set of eight editorial SVG covers. Used locally hosted fonts with their licenses. |
| Project gallery | Added subject filters, project details with shareable URLs, and labeled charts. Added controls for insurance severity, credit thresholds, package size, CEO transitions, and hospital count versus rating. |
| Testing and revision | Opened all eight projects, tested four filters, changed all five interactive exhibits, and checked narrow layouts down to 320 CSS pixels. Increased mobile spacing, corrected percentage rounding, and added a visible baseline to the insurance comparison. |
| Publication | Verified the GitHub Pages address in the repository About section and opened the public portfolio and linked sources. Refined the introduction for browsers using translation. |

## Homepage review

After the first version was published, Hongyi chose to feature insurance research, the credit early-warning model, and market volatility. Codex moved these three cases into the first row and aligned the filter sequence, next-project navigation, and repository index. Existing links to individual studies stay the same.

## Modeling revision

Hongyi asked whether the portfolio showed enough modeling experience and approved a round of changes to make the methods easier to inspect. Codex added a technical skills index and four interactive views. The original project summaries, contributions and sources remain under Overview.

- **Insurance** uses a new Poisson–Pareto simulation with 10,000 years, a maximum likelihood estimate of severity shape and a comparison with expected losses. The example holds the parameters fixed. The thesis discussion explains the separate dynamic threshold work.
- **Credit** fits weights of evidence and logistic regression on 900 synthetic accounts, then scores 300 held-out accounts. A separate 12-score example matches the original overview.
- **Pricing** fits a through-origin regression to fictional price events and resamples pairs 2,000 times. The comparison isolates how the chosen sample affects the estimate. It makes no claim about actual customer demand.
- **Audit** uses two example balances to illustrate Fourier amplitude. The text reports the separate SEC study, the correction for multiple tests and the follow-up on matched issuers.

Codex wrote numerical checks in [tests/models.cjs](tests/models.cjs) and exercised the controls, filters and skill links in a browser. Narrow previews covered widths of 320, 390 and 540 CSS pixels. A first reset test exposed stale results after the form values changed. After revising the reset handler, all four views restored their original numbers, charts and interpretations.

## Source and privacy decisions

- Campus Comps uses the public project’s methodology notes and links to its original site.
- The audit follow-up uses the 523 matched issuers. The initial industry screen and date check have different denominators.
- The hospital warehouse and grocery pricing were team projects. Each page distinguishes my contribution and the team’s work.
- The insurance, credit and price calculators are new illustrations of the methods. No calculator input represents an underlying customer, employer, or partner record.
- The campus venture account omits user-count and retention claims that varied between drafts.
- GitHub contains only the web portfolio, documentation and assets. No private source documents or client files were added.

## Readability review

Hongyi wanted visitors to understand each project at a glance. Codex rewrote the eight summaries and put each question, finding and personal contribution above the exhibit. The four interactive examples now lead with a plain-language interpretation that changes with the controls. Technical explanations remain available in expandable sections.

Codex checked all eight overviews, the four model controls and their resets, and previewed layouts at widths from 320 to 410 CSS pixels. The numerical examples use the same data and calculations as before.
