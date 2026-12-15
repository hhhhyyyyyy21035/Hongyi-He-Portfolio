# Hongyi He
Personal portfolio of business analytics, actuarial research and a campus venture.

[Visit the portfolio](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/)

## Local use
Serve the root of this repository with a static web server, for example `python3 -m http.server 8000`, and visit http://localhost:8000. There is no build step.

## Publication
GitHub Pages serves the root of the main branch. The public case studies contain no client records, private source files or raw submissions. Worked examples are identified separately from research results.

## Project index

| Project | What to explore |
| --- | --- |
| [Insurance tail risk](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#case-insurance) | Stress a portfolio’s worst loss |
| [Credit early warnings](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#case-credit) | Adjust a threshold and inspect classification errors |
| [Starbucks volatility](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#case-coffee) | Compare five CEO transitions with a market benchmark |
| [College-town home sales](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#case-housing) | Which sales remain in a time-on-market calculation |
| [Benford’s law and Fourier analysis](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#case-benford) | The same cohort of issuers a year later |
| [US hospital quality](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#case-hospital) | Switch from average star rating to group size |
| [Grocery price gaps](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#case-pricing) | Change a package size and compare unit prices |
| [Campus student services](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#case-campus) | How a student team coordinated service providers |

## Interactive models

[Technical skills](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#skills) links each method to a project. In the four studies below, select **Overview** for the original work or **Modeling & methodology** to try an example and examine its assumptions.

| Model | Try this |
| --- | --- |
| [Annual insurance losses](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#model-insurance) | Change the Pareto shape or claim frequency. Compare VaR and TVaR across 10,000 simulated years and check the theoretical mean. |
| [Credit scoring](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#model-credit) | Adjust the cutoff on 300 synthetic test cases. Compare the changing confusion matrix with the fixed AUC and KS. |
| [Retail pricing](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#model-pricing) | Remove seven promotional events and see how the fitted line and bootstrap interval move. |
| [Benford and Fourier analysis](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#model-benford) | Keep the first digit fixed and vary the second balance and frequency. Compare the geometry with the separate filing study. |

The examples run in the browser. The simulations use fixed seeds so that anyone can reproduce the displayed comparisons. The synthetic measurements describe these examples only.

## Checking the calculations

Run `node tests/models.cjs` with Node.js 18 or later from the repository root. No package installation is needed. The checks cover empirical tail averages, the analytical loss mean, pairwise AUC, empirical KS, classification at each cutoff, both pricing samples, and the two-vector Fourier identity. They check the public demonstrations only.

## Credits
Project-level sources and group contributions appear in each case study. Illustrations are original editorial graphics. The homepage terrain is decorative. The site serves local subsets of DM Sans and Fraunces under the SIL Open Font License. License texts are in the fonts directory. The insurance simulation uses Tommy Ettinger’s Mulberry32 generator. The credit and pricing examples use the Park–Miller generator with multiplier 48271.

[Read the development and AI-use record](AGENT_LOG.md).
