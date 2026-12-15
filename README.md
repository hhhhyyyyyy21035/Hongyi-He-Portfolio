# Hongyi He
I study how insurers prepare for extreme losses, how countries measure the environmental cost of growth and how lenders prioritize credit alerts. This portfolio includes eight projects, a co-authored paper and my professional experience.

[Visit the portfolio](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/)

## Local use
Serve the root of this repository with a static web server, for example `python3 -m http.server 8000`, and visit http://localhost:8000. There is no build step.

## Publication
GitHub Pages serves the root of the main branch. The public case studies contain no client records, private source files or raw submissions. Worked examples are identified separately from research results.

## Project index

| Project | What to explore |
| --- | --- |
| [Insurance tail risk](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#case-insurance) | Compare fixed and changing estimates of extreme claims across six simulated months |
| [Green GDP](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#case-green-gdp) | See why our team recommended a switch for China and cautioned against a global switch |
| [Credit early warnings](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#case-credit) | Weigh missed risks against extra reviews |
| [Benford’s law and Fourier analysis](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#case-benford) | Find out why a second look at 523 companies led me to recommend routine review |
| [College-town home sales](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#case-housing) | See how missing dates can make homes look like they sold instantly |
| [US hospital quality](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#case-hospital) | Compare hospital ratings across counties with different levels of insurance coverage |
| [Starbucks volatility](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#case-coffee) | Compare five CEO transitions with a market benchmark |
| [Grocery price gaps](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#case-pricing) | See when the cheaper can costs more per ounce |

## Research and experience

- [Research & Publications](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#research) features my work with Hongbo Kan on how investment banks can use virtual spaces for client services. [Read the conference paper](https://doi.org/10.54254/2754-1169/77/20241645).
- [Experience & Leadership](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#experience) covers my work at China Mobile and AXA China Region, plus the campus support network I founded.

## Interactive models

[Technical skills](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#skills) links each method to a project. Select **Overview** for the question, the finding and my role. Select **Try the model** to change the example. Expand the notes below each chart for the technical details.

| Model | Try this |
| --- | --- |
| [Annual insurance losses](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#model-insurance) | Compare a typical annual claims budget with the average cost of the worst 5% of years. |
| [Credit scoring](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#model-credit) | Lower the review cutoff from 50 to 40. How many more risks does the team catch, and how much work does that add? |
| [Retail pricing](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#model-pricing) | Exclude seven promotions and see how much of the link between discounts and larger orders remains. |
| [Benford and Fourier analysis](https://hhhhyyyyyy21035.github.io/Hongyi-He-Portfolio/#model-benford) | Change one balance to see which differences a first-digit count misses. |

The four models run in the browser and use illustrative data. The insurance overview also shows six months of results from Table 4.6 of my thesis. The Green GDP overview reports our team’s ten-year projections. The project overviews identify the original work and sources.

## Checking the calculations

Run `node tests/models.cjs` with Node.js 18 or later from the repository root. No package installation is needed. The checks cover empirical tail averages, the analytical loss mean, pairwise AUC, empirical KS, classification at each cutoff, both pricing samples, and the two-vector Fourier identity. They check the public demonstrations only.

## Credits
Project-level sources and group contributions appear in each case study. The project illustrations are original editorial graphics. The first-page preview of [the conference paper](https://doi.org/10.54254/2754-1169/77/20241645) is © 2024 Hongyi He and Hongbo Kan, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The preview omits the authors’ email addresses. The homepage terrain is decorative. The site serves local subsets of DM Sans and Fraunces under the SIL Open Font License. License texts are in the fonts directory. The insurance simulation uses Tommy Ettinger’s Mulberry32 generator. The credit and pricing examples use the Park–Miller generator with multiplier 48271.

[Read the development and AI-use record](AGENT_LOG.md).
