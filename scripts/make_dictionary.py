"""
Build the economics dictionary page and the flashcard data.

Writes:
    docs/resources/dictionary.md        the A-Z dictionary page
    docs/resources/flashcard-data.json  cards for docs/resources/flashcards.md,
                                        from this list and the econometrics glossary

Edit the list of terms below, then run from the repository root:
    python scripts/make_dictionary.py
"""

import html
import json
import re
from pathlib import Path

DICTIONARY = Path("docs/resources/dictionary.md")
GLOSSARY = Path("docs/econometrics/glossary.md")
CARDS = Path("docs/resources/flashcard-data.json")
T = [
("Anchoring","Behavioral","Relying too much on the first number you see when making a judgment, such as a high \"original price\" on a sale tag."),
("Antitrust","Policy","Laws and enforcement that promote competition by blocking **cartels**, harmful mergers and abuse of **market power**."),
("Endowment effect","Behavioral","Valuing something more just because you own it. People ask more to sell a mug than they would pay to buy it."),
("Fixed cost","Micro","A cost that does not change with output, such as rent. Compare **variable cost**."),
("Variable cost","Micro","A cost that rises with output, such as materials. Compare **fixed cost**."),
("Okun's law","Macro","The pattern that unemployment rises when output grows more slowly than normal. See [Project 2](../projects/fred.md)."),
("Output gap","Macro","The difference between actual GDP and **potential GDP**. A negative gap means the economy is producing below capacity."),
("Potential GDP","Macro","The output an economy can produce when its labor and capital are fully and sustainably employed."),
("Present bias","Behavioral","Giving too much weight to the present compared with the future, as when procrastinating or under-saving."),
("Quota","Trade","A legal limit on the quantity of a good that can be imported."),
# (term, topic, meaning)
("Absolute advantage","Trade","Being able to produce a good with fewer resources than someone else. Compare **comparative advantage**."),
("Adverse selection","Information","When one side of a deal knows more about quality, the worst risks or products crowd out the good ones. Example: sick people are most eager to buy health insurance."),
("Aggregate demand","Macro","Total spending on an economy's goods and services: consumption + investment + government purchases + net exports."),
("Aggregate supply","Macro","The total output firms are willing to produce at each price level."),
("Arbitrage","Finance","Buying in one market and selling in another to profit from a price difference. Arbitrage tends to eliminate the difference."),
("Asymmetric information","Information","When one party to a transaction knows more than the other. Leads to **adverse selection** and **moral hazard**."),
("Austerity","Macro","Cutting government spending or raising taxes to reduce a budget deficit."),
("Balance of payments","Trade","A record of all transactions between a country and the rest of the world: the **current account** plus the financial account."),
("Barriers to entry","Micro","Anything that stops new firms from entering a market, such as patents, licenses or large startup costs."),
("Behavioral economics","Behavioral","Economics that uses psychology to explain why people depart from fully rational choices."),
("Bond","Finance","A loan to a government or company that pays interest and returns the principal on a set date. Bond prices fall when interest rates rise."),
("Budget constraint","Micro","The combinations of goods a consumer can afford with a given income and prices."),
("Budget deficit","Public","When government spending exceeds tax revenue in a year. The **national debt** is the sum of past deficits."),
("Business cycle","Macro","The recurring rise and fall of economic activity: expansions, peaks, recessions and troughs."),
("Capital","Macro","Goods used to produce other goods, such as machines and buildings. Also means financial wealth. **Human capital** is skills and education."),
("Cartel","Micro","A group of firms that agree to limit output and raise prices, such as OPEC. Usually illegal under **antitrust** law."),
("Central bank","Money","The institution that runs a country's **monetary policy**, such as the Federal Reserve or the European Central Bank."),
("Ceteris paribus","Method","Latin for \"other things equal\": changing one variable while holding everything else constant."),
("Comparative advantage","Trade","Being able to produce a good at a lower **opportunity cost** than others. Trade based on comparative advantage benefits both sides, even if one is better at everything."),
("Complements","Micro","Goods used together, such as printers and ink. A price rise for one lowers demand for the other."),
("Consumer price index (CPI)","Macro","The average price of a fixed basket of goods and services bought by households. The most common measure of **inflation**."),
("Consumer surplus","Micro","The difference between what buyers are willing to pay and what they actually pay, summed over all buyers."),
("Cost-benefit analysis","Public","Comparing the total costs and benefits of a policy or project, in dollars, to decide whether it is worth doing."),
("Creative destruction","Growth","New products, firms and technologies replacing old ones. The engine of growth, in Schumpeter's view."),
("Crowding out","Macro","When government borrowing raises interest rates and reduces private investment."),
("Current account","Trade","Exports minus imports of goods and services, plus net income from abroad. A deficit means a country is borrowing from the rest of the world."),
("Deadweight loss","Micro","Value lost to society when a market produces less than the efficient quantity, for example because of a tax or **monopoly**."),
("Deflation","Macro","A falling general price level. The opposite of **inflation**."),
("Demand","Micro","How much of a good buyers want at each price. The law of demand says quantity demanded falls as price rises."),
("Depreciation","Macro","The wearing out of **capital** over time. In currency markets, a fall in a currency's value."),
("Diminishing marginal returns","Micro","Each extra unit of an input adds less output than the one before, holding other inputs fixed."),
("Diminishing marginal utility","Micro","Each extra unit of a good adds less satisfaction than the one before. The tenth slice of pizza is worth less than the first."),
("Discount rate","Finance","The rate used to convert future money into today's value. Also the interest rate the Federal Reserve charges banks."),
("Diversification","Finance","Spreading money across many investments so that one failure does less damage."),
("Dominant strategy","Game theory","A strategy that is best for a player no matter what the other players do."),
("Economic growth","Growth","A rise in an economy's output over time, usually measured as growth in **real** GDP per person."),
("Economies of scale","Micro","When the average cost of production falls as a firm produces more."),
("Efficiency","Micro","When resources are used so that no one can be made better off without making someone else worse off. Also called **Pareto efficiency**."),
("Elasticity","Micro","How much one variable responds to another, in percent. The price elasticity of demand is the percent change in quantity for a 1% change in price."),
("Equilibrium","Micro","A state with no pressure to change. In a market, the price where quantity supplied equals quantity demanded."),
("Exchange rate","Trade","The price of one currency in terms of another."),
("Externality","Public","A cost or benefit that falls on people outside a transaction, such as pollution (negative) or vaccination (positive). Markets produce too much of negative externalities."),
("Federal funds rate","Money","The interest rate at which US banks lend to each other overnight. The main rate the Federal Reserve targets."),
("Fiat money","Money","Money that has value because the government declares it legal tender, not because it is backed by gold."),
("Fiscal policy","Public","Government decisions on spending and taxes."),
("Free rider","Public","Someone who benefits from a good without paying for it. The reason **public goods** are underprovided by markets."),
("Game theory","Game theory","The study of strategic decisions, where each person's best choice depends on what others do."),
("GDP (gross domestic product)","Macro","The market value of all final goods and services produced in a country in a year."),
("GDP deflator","Macro","A price index covering everything in GDP: nominal GDP divided by real GDP, times 100."),
("Gini coefficient","Inequality","A measure of inequality from 0 (everyone has the same) to 1 (one person has everything)."),
("Human capital","Labor","The skills, knowledge and health that make workers productive. Education is an investment in human capital."),
("Hyperinflation","Macro","Extremely fast inflation, often defined as above 50% a month."),
("Incentive","Method","Something that motivates a person to act, such as a price, reward or penalty. \"People respond to incentives\" is the core idea of economics."),
("Income effect","Micro","The part of a price change's effect that comes from changing a buyer's purchasing power. Compare **substitution effect**."),
("Inferior good","Micro","A good people buy less of as their income rises, such as instant noodles. Compare **normal good**."),
("Inflation","Macro","A rise in the general price level, usually measured by the **CPI**."),
("Interest rate","Finance","The price of borrowing money, as a percent of the amount borrowed per year."),
("Invisible hand","Micro","Adam Smith's phrase for how self-interested buyers and sellers, guided by prices, can produce good outcomes for society."),
("Labor force participation rate","Labor","The share of working-age adults who are working or looking for work."),
("Laissez-faire","Policy","The view that government should interfere in markets as little as possible."),
("Liquidity","Finance","How easily an asset can be turned into cash without losing value. Cash is the most liquid asset; a house is not liquid."),
("Loss aversion","Behavioral","Losses hurt more than equal gains feel good, roughly twice as much in experiments."),
("Macroeconomics","Method","The study of the whole economy: growth, unemployment, inflation and policy."),
("Marginal cost","Micro","The cost of producing one more unit."),
("Marginal revenue","Micro","The revenue from selling one more unit. Profit is maximized where marginal revenue equals **marginal cost**."),
("Market failure","Public","When a market on its own does not produce an efficient outcome, for example because of **externalities**, **public goods**, **market power** or **asymmetric information**."),
("Market power","Micro","A firm's ability to raise its price above **marginal cost** without losing all its customers."),
("Microeconomics","Method","The study of individual choices by households and firms, and how markets work."),
("Minimum wage","Labor","The lowest hourly wage employers may legally pay. See the [minimum wage replication](../projects/replication-card-krueger.md)."),
("Monetary policy","Money","A central bank's decisions about interest rates and the money supply, used to control **inflation** and support employment."),
("Money supply","Money","The total amount of money in an economy, including cash and bank deposits."),
("Monopolistic competition","Micro","Many firms selling similar but differentiated products, such as restaurants."),
("Monopoly","Micro","A market with one seller. A monopoly produces less and charges more than a competitive market."),
("Monopsony","Labor","A market with one buyer, such as a single large employer in a town, which can pay wages below the competitive level."),
("Moral hazard","Information","When people take more risks because someone else bears the cost, for example driving less carefully when insured."),
("Multiplier","Macro","The total change in GDP from a change in spending, divided by that change. A multiplier above 1 means each dollar of spending raises GDP by more than a dollar."),
("Nash equilibrium","Game theory","A set of strategies where no player can do better by changing their own strategy alone."),
("National debt","Public","The total amount a government owes, built up from past **budget deficits**."),
("Natural rate of unemployment","Labor","The unemployment rate when the economy is at full strength, from normal job searching and mismatch."),
("Net present value (NPV)","Finance","The value today of a stream of future costs and benefits, after applying a **discount rate**. Invest if the NPV is positive."),
("Nominal","Macro","Measured in current dollars, not adjusted for inflation. Compare **real**."),
("Normal good","Micro","A good people buy more of as their income rises. Compare **inferior good**."),
("Normative economics","Method","Statements about what should be, such as \"the minimum wage should rise\". Compare **positive economics**."),
("Oligopoly","Micro","A market with a few large sellers, such as airlines or phone networks."),
("Open market operations","Money","A central bank buying or selling government bonds to change interest rates and the money supply."),
("Opportunity cost","Micro","The value of the best alternative you give up when you make a choice. The real cost of going to college includes the wages you could have earned."),
("Pareto efficiency","Micro","An allocation where no one can be made better off without making someone else worse off."),
("Perfect competition","Micro","A market with many buyers and sellers of an identical product, where no one can affect the price."),
("Phillips curve","Macro","The short-run trade-off between inflation and unemployment."),
("Pigouvian tax","Public","A tax on an activity equal to the harm it causes others, such as a carbon tax. It corrects a negative **externality**."),
("Positive economics","Method","Statements about what is, which can be tested with data, such as \"a higher minimum wage reduces teen employment\". Compare **normative economics**."),
("Present value","Finance","The value today of money received in the future. $100 next year is worth less than $100 today."),
("Price ceiling","Micro","A legal maximum price, such as rent control. If set below equilibrium, it causes shortages."),
("Price discrimination","Micro","Charging different customers different prices for the same good, such as student discounts."),
("Price floor","Micro","A legal minimum price, such as a **minimum wage**. If set above equilibrium, it causes a surplus."),
("Prisoner's dilemma","Game theory","A game where each player's **dominant strategy** leads to an outcome worse for both than if they had cooperated."),
("Producer surplus","Micro","The difference between the price sellers receive and the lowest price they would accept, summed over all sellers."),
("Production possibilities frontier","Micro","A curve showing the combinations of goods an economy can produce with its resources and technology."),
("Productivity","Growth","Output per worker or per hour worked. The main driver of long-run living standards."),
("Progressive tax","Public","A tax that takes a larger share of income from people with higher incomes, such as the US federal income tax."),
("Public good","Public","A good that is non-rival (one person's use does not reduce another's) and non-excludable (people cannot be stopped from using it), such as national defense."),
("Purchasing power parity (PPP)","Trade","Adjusting for price differences between countries so incomes can be compared. A dollar buys more in India than in Switzerland."),
("Quantitative easing","Money","A central bank buying large amounts of bonds to lower long-term interest rates when short-term rates are already near zero."),
("Rational expectations","Macro","The assumption that people use all available information when forming expectations about the future."),
("Real","Macro","Adjusted for inflation, measured in constant dollars. Compare **nominal**."),
("Recession","Macro","A significant decline in economic activity lasting more than a few months. In the US, the NBER dates recessions."),
("Regressive tax","Public","A tax that takes a larger share of income from people with lower incomes, such as a sales tax."),
("Rent seeking","Policy","Trying to gain wealth by influencing rules, such as lobbying for subsidies, instead of creating value."),
("Revealed preference","Micro","Inferring what people want from the choices they actually make, not from what they say."),
("Risk aversion","Finance","Preferring a certain outcome to a gamble with the same average payoff."),
("Scarcity","Method","Wants exceed the resources available to meet them. The reason economics exists."),
("Shortage","Micro","When quantity demanded exceeds quantity supplied at the current price."),
("Signaling","Information","Taking a costly action to reveal private information, such as earning a degree to show employers you are able."),
("Stagflation","Macro","High inflation and high unemployment at the same time, as in the 1970s."),
("Stock","Finance","A share of ownership in a company."),
("Subsidy","Public","A government payment to producers or consumers that lowers the cost of a good."),
("Substitutes","Micro","Goods that can replace each other, such as coffee and tea. A price rise for one raises demand for the other."),
("Substitution effect","Micro","The part of a price change's effect that comes from the good becoming cheaper or dearer relative to others. Compare **income effect**."),
("Sunk cost","Micro","A cost already paid that cannot be recovered. Rational decisions ignore sunk costs."),
("Supply","Micro","How much of a good sellers offer at each price. Quantity supplied usually rises with price."),
("Surplus","Micro","When quantity supplied exceeds quantity demanded at the current price. Also short for **consumer surplus** or **producer surplus**."),
("Tariff","Trade","A tax on imported goods."),
("Tax incidence","Public","Who actually bears the burden of a tax. It depends on **elasticities**, not on who writes the check."),
("Total factor productivity (TFP)","Growth","Output growth not explained by more capital or labor. A measure of technology and efficiency."),
("Tragedy of the commons","Public","Overuse of a shared resource, such as a fishery, because no one owns it or bears the full cost of using it."),
("Transaction costs","Micro","The costs of making a deal beyond the price: searching, bargaining and enforcing contracts."),
("Unemployment rate","Labor","The share of the labor force that is out of work and actively looking for a job."),
("Utility","Micro","A measure of satisfaction or well-being. Economists assume people make choices that maximize their utility."),
("Welfare","Public","In economics, people's well-being, often measured as total **consumer surplus** plus **producer surplus**. In everyday use, government aid programs."),
("Yield curve","Finance","Interest rates on bonds of different maturities. When short-term rates are higher than long-term rates (an inverted yield curve), a recession has often followed."),
("Zero lower bound","Money","The limit that nominal interest rates cannot fall much below zero, which restricts **monetary policy** in deep recessions."),
("Zero-sum game","Game theory","A situation where one person's gain is exactly another's loss. Most trade is not zero-sum: both sides gain."),
]
T.sort(key=lambda t: t[0].lower())
letters=sorted({t[0][0].upper() for t in T})
topics=sorted({t[1] for t in T})
out=[]
w=out.append
w("""# Economics dictionary

Short, plain-English definitions of the terms you will hear in economics classes, news and papers. Each term has a topic label, so you can see which part of economics it comes from.

!!! example "Study with flashcards"
    Quiz yourself on every term here, and on the econometrics glossary, with the [flashcards](flashcards.md). Your progress is saved in your browser.

!!! tip "Find a term fast"
    Jump to a letter below, or press ++ctrl+f++ (++cmd+f++ on a Mac). Terms in **bold** inside a definition have their own entry. For statistics and research-method terms, such as *standard error* or *instrument*, see the [econometrics glossary](../econometrics/glossary.md).
""")
w("**Jump to:** " + " · ".join(f"[{l}](#{l.lower()})" for l in letters) + "\n")
w("**Topics:** " + ", ".join(topics) + ". *Method* covers the basic ideas of how economists think.\n")
for l in letters:
    w(f"## {l} {{ #{l.lower()} }}\n")
    w("| Term | Meaning | Topic |\n|---|---|---|")
    for t,top,m in T:
        if t[0].upper()==l: w(f"| **{t}** | {m} | {top} |")
    w("")
w("""## Learn more

- [Econometrics glossary](../econometrics/glossary.md): statistics and causal inference terms
- [Jargon decoder](../research/reading-papers.md#jargon-decoder): phrases economists use in papers
- [Economists and their ideas](economists.md): who came up with many of these concepts
- [CORE Econ, *The Economy*](https://www.core-econ.org/the-economy/): a free textbook that explains each idea in depth
""")
DICTIONARY.write_text("\n".join(out))


def to_html(text):
    """Turn a Markdown definition into simple HTML for a flashcard."""
    text = html.escape(text, quote=False)
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)      # keep link text only
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"`([^`]+)`", r"<code>\1</code>", text)
    text = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?!\w)", r"<em>\1</em>", text)
    return text


cards = [
    {"term": term, "topic": topic, "deck": "economics", "definition": to_html(meaning)}
    for term, topic, meaning in T
]
for row in re.findall(r"^\| \*\*(.+?)\*\* \| (.+?) \|$", GLOSSARY.read_text(), re.M):
    cards.append({"term": row[0], "topic": "Econometrics", "deck": "econometrics",
                  "definition": to_html(row[1])})
CARDS.write_text(json.dumps(cards, ensure_ascii=False, indent=1))
print(f"Wrote {len(T)} dictionary terms and {len(cards)} flashcards")
