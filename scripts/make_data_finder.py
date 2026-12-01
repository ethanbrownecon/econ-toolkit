"""
Build docs/data/finder-data.json for the data source finder on docs/data/datasets.md.

Each source has: name, url, what it has, topics, where it covers, the unit of
observation, how to get access, and whether it has an API.

Edit the list below, then run from the repository root:
    python scripts/make_data_finder.py
"""

import json
from pathlib import Path

OUT = Path("docs/data/finder-data.json")

# Levels:  People, Households, Firms, Places, Countries, Time series, Other
# Access:  Open download, Free account, Through your university, Application
S = [
    # name, url, what, topics, where, level, access, api
    ("FRED", "https://fred.stlouisfed.org/", "800,000+ economic time series: GDP, unemployment, prices, interest rates, house prices", ["Macro", "Finance", "Labor", "Housing", "Energy"], "US", "Time series", "Open download", True),
    ("Bureau of Labor Statistics", "https://www.bls.gov/data/", "Employment, unemployment, wages, CPI inflation and productivity, by industry and area", ["Labor", "Macro"], "US", "Places", "Open download", True),
    ("Bureau of Economic Analysis", "https://www.bea.gov/data", "GDP, personal income, spending and trade, national and regional", ["Macro", "Trade"], "US", "Places", "Open download", True),
    ("Census data (data.census.gov)", "https://data.census.gov/", "American Community Survey and census tables: population, income, housing by area", ["Demographics", "Housing", "Labor", "Urban"], "US", "Places", "Open download", True),
    ("IPUMS CPS", "https://cps.ipums.org/", "Monthly Current Population Survey microdata since 1962: wages, hours, jobs, program participation", ["Labor", "Public", "Demographics"], "US", "People", "Free account", False),
    ("IPUMS USA", "https://usa.ipums.org/", "Census and American Community Survey microdata back to 1850", ["Labor", "Demographics", "History", "Housing"], "US", "People", "Free account", False),
    ("IPUMS International", "https://international.ipums.org/", "Census microdata from more than 100 countries", ["Demographics", "Development", "Labor"], "World", "People", "Free account", False),
    ("IPUMS Health Surveys", "https://healthsurveys.ipums.org/", "National Health Interview Survey microdata since 1963", ["Health"], "US", "People", "Free account", False),
    ("NLSY", "https://www.nlsinfo.org/", "National Longitudinal Surveys: the same people followed for decades", ["Labor", "Education"], "US", "People", "Free account", False),
    ("PSID", "https://psidonline.isr.umich.edu/", "Panel Study of Income Dynamics: US families followed since 1968", ["Labor", "Public", "Demographics"], "US", "Households", "Free account", False),
    ("Federal Reserve data", "https://www.federalreserve.gov/data.htm", "Interest rates, money supply, household debt and the Survey of Consumer Finances", ["Finance", "Macro"], "US", "Time series", "Open download", False),
    ("data.gov", "https://data.gov/", "Catalog of 300,000+ US federal datasets", ["Any topic"], "US", "Other", "Open download", True),
    ("World Bank Open Data", "https://data.worldbank.org/", "1,400+ development indicators for every country", ["Development", "Macro", "Trade", "Health", "Education"], "World", "Countries", "Open download", True),
    ("IMF Data", "https://data.imf.org/", "World Economic Outlook, balance of payments and government finance", ["Macro", "Trade", "Finance"], "World", "Countries", "Open download", True),
    ("OECD Data Explorer", "https://data-explorer.oecd.org/", "Statistics for OECD member countries: labor, education, health, taxes", ["Macro", "Labor", "Public", "Education", "Health"], "World", "Countries", "Open download", True),
    ("Eurostat", "https://ec.europa.eu/eurostat/data/database", "Official statistics for the European Union", ["Macro", "Labor", "Demographics"], "Europe", "Places", "Open download", True),
    ("Penn World Table", "https://www.rug.nl/ggdc/productivity/pwt/", "Comparable GDP, capital, productivity and prices across 180+ countries", ["Macro", "Development", "Growth"], "World", "Countries", "Open download", False),
    ("Maddison Project", "https://www.rug.nl/ggdc/historicaldevelopment/maddison/", "GDP per person for most countries, some back to year 1", ["History", "Growth"], "World", "Countries", "Open download", False),
    ("Jordà-Schularick-Taylor Macrohistory Database", "https://www.macrohistory.net/database/", "Financial and macro data for 18 countries since 1870", ["History", "Finance", "Macro"], "World", "Countries", "Open download", False),
    ("ILOSTAT", "https://ilostat.ilo.org/data/", "Labor market statistics for every country", ["Labor", "Development"], "World", "Countries", "Open download", True),
    ("UN Data", "https://data.un.org/", "United Nations statistics on population, trade and development", ["Development", "Demographics"], "World", "Countries", "Open download", False),
    ("UN Comtrade", "https://comtradeplus.un.org/", "Trade flows between countries, by product", ["Trade"], "World", "Countries", "Free account", True),
    ("CEPII Gravity database", "https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=8", "Bilateral trade with distance, language and borders", ["Trade"], "World", "Countries", "Open download", False),
    ("US Census Bureau trade data", "https://www.census.gov/foreign-trade/data/index.html", "US imports and exports by product and partner", ["Trade"], "US", "Time series", "Open download", True),
    ("Demographic and Health Surveys", "https://dhsprogram.com/", "Household surveys on health, fertility and wealth in 90+ countries", ["Development", "Health"], "World", "Households", "Application", False),
    ("Our World in Data", "https://ourworldindata.org/", "Clean long-run data on income, health, energy, emissions and more", ["Development", "Health", "Energy", "Environment", "History", "Growth"], "World", "Countries", "Open download", False),
    ("Opportunity Insights", "https://opportunityinsights.org/data/", "Social mobility by county, college and neighborhood", ["Inequality", "Education", "Urban"], "US", "Places", "Open download", False),
    ("NCES Common Core of Data", "https://nces.ed.gov/ccd/", "Every US public school and district: enrollment, staff, finances", ["Education"], "US", "Places", "Open download", False),
    ("College Scorecard", "https://collegescorecard.ed.gov/data/", "Costs, graduation rates and graduates' earnings for every college", ["Education"], "US", "Other", "Open download", True),
    ("IPEDS", "https://nces.ed.gov/ipeds/", "College admissions, enrollment and finances", ["Education"], "US", "Other", "Open download", False),
    ("CDC WONDER", "https://wonder.cdc.gov/", "Births, deaths and disease by county and year", ["Health"], "US", "Places", "Open download", False),
    ("MEPS", "https://meps.ahrq.gov/mepsweb/", "Medical Expenditure Panel Survey: health spending and insurance", ["Health"], "US", "People", "Open download", False),
    ("BRFSS", "https://www.cdc.gov/brfss/", "Health behaviors such as smoking, drinking and exercise, by state", ["Health"], "US", "People", "Open download", False),
    ("EIA Open Data", "https://www.eia.gov/opendata/", "US energy prices, production, consumption and emissions", ["Energy", "Environment"], "US", "Time series", "Free account", True),
    ("EPA Air Quality System", "https://www.epa.gov/aqs", "Pollution readings from monitors across the US", ["Environment", "Health"], "US", "Places", "Open download", True),
    ("NOAA Climate Data", "https://www.ncei.noaa.gov/cdo-web/", "Weather and climate records from stations worldwide", ["Environment", "Agriculture"], "World", "Places", "Open download", True),
    ("USDA Economic Research Service", "https://www.ers.usda.gov/data-products/", "Farm income, food prices and agricultural trade", ["Agriculture", "Trade"], "US", "Places", "Open download", False),
    ("USDA NASS Quick Stats", "https://quickstats.nass.usda.gov/", "Crop yields and acreage by county and year", ["Agriculture"], "US", "Places", "Open download", True),
    ("IRS Statistics of Income", "https://www.irs.gov/statistics", "Tax return statistics by income, state and county", ["Public", "Inequality"], "US", "Places", "Open download", False),
    ("NBER TAXSIM", "https://taxsim.nber.org/", "Calculate federal and state taxes for any household", ["Public"], "US", "Other", "Open download", False),
    ("Census of Governments", "https://www.census.gov/programs-surveys/gov-finances.html", "State and local government revenue and spending", ["Public"], "US", "Places", "Open download", False),
    ("World Inequality Database", "https://wid.world/", "Income and wealth inequality for every country, from tax records", ["Inequality", "Public"], "World", "Countries", "Open download", False),
    ("Kenneth French Data Library", "https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html", "Stock return factors and portfolios since 1926", ["Finance"], "US", "Time series", "Open download", False),
    ("SEC EDGAR", "https://www.sec.gov/edgar/search/", "Company financial filings", ["Finance", "Industrial organization"], "US", "Firms", "Open download", True),
    ("WRDS", "https://wrds-www.wharton.upenn.edu/", "CRSP stock prices, Compustat company accounts and more", ["Finance", "Industrial organization"], "World", "Firms", "Through your university", False),
    ("Yahoo Finance", "https://finance.yahoo.com/", "Daily stock prices. The Python package yfinance downloads them.", ["Finance"], "World", "Firms", "Open download", False),
    ("Kilts Center (NielsenIQ)", "https://www.chicagobooth.edu/research/kilts/research-data", "Store-level retail prices and sales for academic use", ["Industrial organization"], "US", "Firms", "Through your university", False),
    ("BTS airline data (DB1B)", "https://www.transtats.bts.gov/", "A 10% sample of US airline tickets with fares, routes and carriers", ["Industrial organization", "Transportation"], "US", "Other", "Open download", False),
    ("Zillow Research", "https://www.zillow.com/research/data/", "House prices and rents by region, monthly", ["Housing", "Urban"], "US", "Places", "Open download", False),
    ("MIT Election Data and Science Lab", "https://electionlab.mit.edu/data", "US election results by state, county and district", ["Political economy"], "US", "Places", "Open download", False),
    ("Voteview", "https://voteview.com/data", "Every roll-call vote in Congress, with ideology scores", ["Political economy"], "US", "People", "Open download", False),
    ("FBI Crime Data Explorer", "https://cde.ucr.cjis.gov/", "Reported crime by agency and year", ["Crime", "Political economy"], "US", "Places", "Open download", True),
    ("V-Dem", "https://www.v-dem.net/data/", "Democracy indicators for every country since 1789", ["Political economy", "History"], "World", "Countries", "Open download", False),
    ("AEA RCT Registry", "https://www.socialscienceregistry.org/", "Registered randomized trials in economics, with links to papers", ["Experiments"], "World", "Other", "Open download", False),
    ("J-PAL", "https://www.povertyactionlab.org/", "Hundreds of randomized evaluations, many with public data", ["Experiments", "Development"], "World", "Other", "Open download", False),
    ("openICPSR (AEA)", "https://www.openicpsr.org/openicpsr/aea", "Replication packages for American Economic Association journals", ["Any topic", "Replication"], "World", "Other", "Free account", False),
    ("Harvard Dataverse", "https://dataverse.harvard.edu/", "Replication data from published papers", ["Any topic", "Replication"], "World", "Other", "Open download", True),
    ("ICPSR", "https://www.icpsr.umich.edu/", "Archive of social science research data", ["Any topic"], "World", "Other", "Free account", False),
    ("Google Dataset Search", "https://datasetsearch.research.google.com/", "A search engine for datasets across the web", ["Any topic"], "World", "Other", "Open download", False),
    ("Kaggle Datasets", "https://www.kaggle.com/datasets", "Thousands of user-uploaded datasets. Quality varies, so check the source.", ["Any topic"], "World", "Other", "Free account", True),
    ("TidyTuesday", "https://github.com/rfordatascience/tidytuesday", "A new cleaned dataset every week since 2018, good for practice", ["Any topic", "Practice"], "World", "Other", "Open download", False),
    ("Sports Reference", "https://www.sports-reference.com/", "Statistics for baseball, basketball, football, hockey and soccer", ["Sports"], "World", "People", "Open download", False),
    ("Lahman Baseball Database", "https://sabr.org/lahman-database/", "Every Major League player and season since 1871", ["Sports"], "US", "People", "Open download", False),
    ("nflverse", "https://nflverse.nflverse.com/", "Play-by-play NFL data, with packages for R and Python", ["Sports"], "US", "Other", "Open download", True),
    ("football-data.co.uk", "https://www.football-data.co.uk/data.php", "Match results, statistics and betting odds for European soccer leagues", ["Sports"], "Europe", "Other", "Open download", False),
    ("Census RDCs (restricted data)", "https://www.census.gov/about/adrm/fsrdc.html", "Confidential Census and tax microdata, used in secure research centers", ["Labor", "Industrial organization", "Public"], "US", "Firms", "Application", False),
]

data = [
    {"name": n, "url": u, "what": w, "topics": t, "where": g, "level": lv, "access": a, "api": api}
    for n, u, w, t, g, lv, a, api in S
]
OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1))
print(f"Wrote {len(data)} sources to {OUT}")
