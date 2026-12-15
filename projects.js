// The overview describes the work. Each example identifies its own data.
const work = [
{
 id:'insurance',category:'Risk & finance',field:'Actuarial science · Thesis',title:'Extreme insurance losses',
 summary:'I simulated ten years of insurance claims. In one month, a model that tracked recent claims estimated 14.2% higher extreme losses than a fixed model.',
 context:'Independent final-year project · XJTLU · 2025',methods:'Monte Carlo simulation, extreme value theory, portfolio optimization',
 question:'When should an insurer revisit its reserves?',
 answer:'In month 114, I estimated the average of the worst 1% of monthly peak claims at <strong>455.02 units</strong> using a changing threshold. That was <strong>14.2% above</strong> the fixed estimate of 398.47. I’d use that gap as a reason to review reserves.',
 contribution:'I simulated ten years of claims, tracked the largest claim each month and tested how the risk estimate changed when recent claims set the threshold. I also studied how to spread risk across insurance lines.',
 exhibit:'Two estimates of extreme losses',
 chart:'tail-risk',note:'These are estimates from the six months in Table 4.6 of my thesis. Choose a month to compare the two models in simulated loss units.',
 detail:'I smoothed a rolling cutoff with LOESS and fitted a generalized Pareto distribution to amounts above it. The chart shows 99% tail value at risk (TVaR) for months 110–115. The fixed model uses one cutoff for the full sample.',
 limit:'The gap measures how much the estimates differ. The simulation does not establish which estimate is more accurate. When too few claims crossed the cutoff, I left the estimate out of the longer series.',
 source:'<span translate="no">Hongyi He</span>, Application of Risk Measurement and Risk Management to Insurance Companies, BSc final-year project, Xi’an Jiaotong-Liverpool University, 2025. Table 4.6, pp. 40–41.'
},
{
 id:'green-gdp',category:'Analytics',field:'Economic modeling · MCM/ICM',title:'Green GDP and growth',
 summary:'Our team compared growth after accounting for pollution and resource use. We recommended Green GDP for China and explained the trade-offs for energy producers.',
 context:'2023 MCM/ICM · Problem F · Team 2319777',methods:'Indicator weighting, hierarchical clustering, regression, sensitivity analysis',
 question:'Should every country switch to Green GDP?',
 answer:'We recommended a switch for China. Our model suggested that cleaner growth could outweigh the short-term cost. In economies that depend heavily on energy production, the change could slow growth enough to make a global switch hard to justify.',
 contribution:'I standardized nearly 40 years of global data and weighted eight environmental indicators. I helped group countries by economic activity, tested how well the models fit the data and wrote the China case study on energy use, pollution and daily life.',
 exhibit:'One starting point, two paths over ten years',
 chart:'green-gdp',note:'Our global environmental index combines eight indicators. A higher score means better environmental conditions. Both scenarios start at 0.62.',
 detail:'I used entropy weights and coefficients of variation to combine eight indicators. I helped fit growth curves for economies driven by energy, industry or technology. In our sensitivity checks, Pearson correlations between fitted and observed values exceeded 0.85 for the growth curves.',
 limit:'Those correlations describe fit to existing data. The ten-year scores are projections. We sometimes used global averages when local costs were unavailable, which made country estimates less precise.',
 source:'2023 MCM/ICM, Problem F, Team 2319777. Our paper, <cite>The Great GDP Comes “Great” Pollution: Green GDP is All We Need</cite>, draws on World Bank data and the UN System of Environmental-Economic Accounting (SEEA 2012). Sections 7–9 cover the projections, China and sensitivity checks.'
},
{
 id:'credit',category:'Risk & finance',field:'Credit risk',title:'Credit early warnings',
 summary:'I helped a leasing team decide which accounts to review first by combining borrowers’ financial records with changes in their industry.',
 context:'Financial leasing internship',methods:'Credit scoring, ROC curves, KS statistic, alert thresholds',
 question:'Which lease accounts need a closer look?',
 answer:'I’d start with the highest scores and monitor accounts just below the cutoff. Lowering the cutoff can catch more risks, but it can also give analysts more false alarms to investigate.',
 contribution:'During my internship, I reviewed financial statements and operating performance, tracked industry developments and helped refine the early-warning model. I summarized changes in risk for the team’s monthly and quarterly reviews.',
 process:[
   ['Review the borrower','I checked financial statements and operating trends for signs of strain.'],
   ['Check the context','I compared those signals with industry conditions and customer behavior before flagging an account.'],
   ['Set priorities','I weighed missed risks against false alarms and summarized the cases that deserved attention.']
 ],
 exhibit:'What changes when the team lowers the cutoff?',
 chart:'credit',note:'Practice example · Four of these 12 fictional accounts are high risk. Move the cutoff from 50 to 30 and compare the extra reviews with the missed cases.',
 detail:'I checked how well the scores separated higher-risk accounts from other accounts using ROC curves and the KS statistic. I considered both the cost of a missed warning and the time analysts spend on a false alarm.',
 limit:'Before changing policy, I’d test a cutoff on more recent records and compare the resulting workload with the team’s capacity.',
 source:'Financial leasing internship, 2025. I worked with the risk management team. The review process reflects my internship. The scores, example thresholds and outcomes here are fictional. The interactive model uses a separate simulated sample.'
},
{
 id:'benford',category:'Analytics',field:'Audit analytics',title:'Unusual patterns in filings',
 summary:'I checked the same 523 companies a year later. An unusual pattern in reported assets had faded, so I recommended keeping the regular audit schedule.',
 context:'Independent research · BDI 513',methods:'Benford’s law, Fourier analysis, Monte Carlo simulation, Mathematica',
 question:'Did the filings warrant an earlier audit?',
 answer:'I recommended keeping the usual audit schedule. The pattern I spotted in 2024 weakened sharply when I checked the same 523 companies in 2025.',
 contribution:'I screened 4,739 reported asset balances. The first digits looked ordinary for business equipment companies. Fourier analysis let me spot clusters of amounts within those first-digit groups.',
 exhibit:'The pattern weakened a year later',
 chart:'fourier',note:'Both years cover the same 523 companies. A longer bar means the amounts followed the pattern more closely.',
 detail:'For Business Equipment in 2024, the first-digit test gave p = 0.458. I checked 20 Fourier frequencies against simulated results. The strongest signal gave p ≈ 0.031, rising to 0.371 after a Holm correction for 12 industries. An unusual pattern alone cannot establish misreporting.',
 limit:'Of 585 issuers in the initial group, 584 passed a date check and 523 had data in both years. I kept frequency 12 fixed for the follow-up. The 2025 test gave p ≈ 0.913. I would take a closer look if the pattern returned or other filing evidence raised concerns.',
 source:'SEC XBRL Assets, filing dates and SIC codes. Industry groupings follow the 12-industry definitions in Kenneth French’s Data Library.',
 links:[['SEC filing data','https://www.sec.gov/search-filings/edgar-application-programming-interfaces'],['Industry definitions','https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/Data_Library/det_12_ind_port.html']]
},
{
 id:'housing',category:'Analytics',field:'Real estate',title:'Home sales near campus',
 summary:'I built a tool to compare homes near 11 campuses. I kept missing dates out of the time-to-sale calculation so they wouldn’t look like instant sales.',
 context:'Independent project · BDI 475',methods:'SQL, Python, JavaScript',
 question:'Which sales can tell us how quickly homes went under contract?',
 answer:'Of 35,371 sales in the selected price range, 28,028 had both dates needed to measure time to contract. I kept all 35,371 for price comparisons. Treating missing dates as zero days would make homes look like they sold faster.',
 contribution:'I designed Campus Comps so buyers can compare homes by campus, budget and bedroom count. I used SQL to check which sales belonged in each comparison and kept genuine same-day contracts at zero days.',
 exhibit:'Which sales could I use?',
 chart:'sales',note:'The 7,343 sales with missing dates still count for price comparisons. They drop out only when measuring time on the market.',
 detail:'I directed a coding agent to build the site and reconciled the totals with SQL. The distance view shows the median and the number of comparable sales together. Of the homes in the price range, 20.8% lacked a listing date or a contract date.',
 limit:'The dataset covers 18 cities near 11 campuses. Distances are straight-line estimates. The source uses public listings without checking them against county records.',
 source:'University of Illinois–Deloitte Foundation Center for Business Emerging Technologies, College-town home sales dataset v1.0, March 2026. Website and checks built with Codex.',
 links:[['Explore Campus Comps','https://hhhhyyyyyy21035.github.io/BDI475-Hongyi.He-/'],['Read the data notes','https://github.com/hhhhyyyyyy21035/BDI475-Hongyi.He-/blob/main/docs/data_description_sheet.md']]
},
{
 id:'hospital',category:'Analytics',field:'Health care',title:'Hospital ratings and coverage',
 summary:'I combined four datasets. In 2023, hospitals averaged 3.44 stars in counties below 5% uninsured and 3.12 in counties from 10% to under 15%.',
 context:'Team 09 · BADM 554',methods:'SQL, BigQuery, DuckDB, data validation',
 question:'How did hospital ratings vary with insurance coverage?',
 answer:'In 2023, hospitals averaged 3.44 stars in counties where fewer than 5% of residents lacked insurance. Both the 10% to under 15% group and the 15% to under 20% group averaged 3.12 stars. These comparisons cannot tell us what caused the gap.',
 contribution:'I combined four sources into a database organized by county and year. Some ZIP codes crossed county lines, so our team checked each match to keep hospitals from counting twice.',
 exhibit:'Hospital ratings by county uninsured rate',
 chart:'hospital',note:'Each rated hospital counts once in the 2023 comparison. Switch to counts to see why the last two groups need caution.',
 detail:'Matching 5,419 hospital records to counties by ZIP code produced 7,607 rows. We checked state and county names and excluded 201 ambiguous hospitals. I prepared annual checkup data and integrated 9,630 county-year records using county FIPS codes and years.',
 limit:'We used the 2023 snapshot for hospital and coverage data. CMS measurement dates can vary. Hospital resource figures covered 2020–21, so we excluded them from this comparison.',
 source:'BADM 554, Team 09. I worked with <span translate="no">Hwee Hong Chia</span> and <span translate="no">Jaqueline Chavez Ruiz</span>. We used CMS Hospital General Information, CDC PLACES, HRSA Area Health Resources Files and Census SAHIE. The chart compares CMS and SAHIE for 2023.'
},
{
 id:'coffee',category:'Risk & finance',field:'Financial markets',title:'Starbucks and CEO changes',
 summary:'I compared five CEO transitions. Starbucks shares swung more widely after both of Howard Schultz’s returns, but the broader market did too.',
 context:'Independent market study',methods:'Mathematica, Python, time series analysis, block bootstrap',
 question:'Did Starbucks stock settle down when its CEO returned?',
 answer:'After Howard Schultz returned in 2008 and 2022, Starbucks stock became more volatile. The S&amp;P 500 did too, so I couldn’t pin the change on leadership.',
 contribution:'I compared daily price swings in Starbucks shares and the S&amp;P 500 over the same 60 trading days before and after each of five CEO changes.',
 exhibit:'How much did prices swing?',
 chart:'coffee',note:'Percentages show annualized volatility. A higher value means larger day-to-day price swings. Choose a date to compare Starbucks with the S&amp;P 500.',
 detail:'I excluded the transition day and calculated annualized volatility from daily log returns. I resampled consecutive blocks of trading days to keep short-term patterns intact.',
 limit:'Across all five transitions, each 99% confidence interval for the relative change included 1, the value for no change relative to the market. Other company news could also influence the results.',
 source:'Wolfram FinancialData for Starbucks and the S&P 500. I used Mathematica for the original analysis and a ChatGPT-assisted Python extension for the uncertainty checks.'
},
{
 id:'pricing',category:'Analytics',field:'Retail pricing',title:'Grocery prices and orders',
 summary:'I compared canned fish by price per ounce. To study orders, I counted each price change once, even when several divisions reported it.',
 context:'Team 2 · Business practicum',methods:'Python, matched products, price elasticity',
 question:'Would a price cut lead stores to order more?',
 answer:'I wouldn’t forecast an increase in orders from the fish data alone. Too few independent price changes qualified. I’d check the price per ounce against similar products and track orders around the next change.',
 contribution:'I compared matched products across quarters and presented our team’s analysis of store orders. I separated the shelf price a shopper sees from the wholesale price a store pays.',
 process:[
   ['Match products','I compared the store brand and national brand per ounce for the same period.'],
   ['Count each change once','A single price change could appear in several divisions. Our team pooled their orders before comparing the quarters on either side.'],
   ['Check timing','We excluded consecutive price changes because we couldn’t separate their effects on orders.']
 ],
 exhibit:'What does a shopper pay per ounce?',
 chart:'pricing',note:'Practice example · These sizes and prices are fictional. Keep both prices fixed and change the store brand from five ounces to four.',
 detail:'Our course required at least 20 qualifying price changes before we could report an estimate. Even then, we checked the sign of the slope and how far it moved after adjusting for overall order trends. A large row count alone could hide repeated events.',
 limit:'Stores may stock up before a price increase. Store orders alone cannot tell us whether shoppers bought more. In the separate model, try removing promotions to see why the estimate depends on which events qualify.',
 source:'Team 2, retail pricing practicum. My focus was the fish category and our presentation of the order analysis. The team developed the comparison rules together. All displayed prices, package sizes and order data are fictional.'
}
];
