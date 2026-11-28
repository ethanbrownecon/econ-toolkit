# Running experiments

Experiments let you create the variation you need instead of hoping to find it. Economists run them in computer labs, online, and in the field, to study everything from bargaining and trust to savings, health and education programs. This section covers the tools for each step: designing an experiment, programming it, recruiting people and analyzing the data.

!!! tip "Why experiments?"
    When treatment is assigned at random, treated and control groups are alike on average in every way, measured or not. A simple comparison of means is then a causal effect. See [behavioral and experimental economics](../fields/behavioral.md) for an example and [selection bias](../econometrics/index.md#the-core-problem-correlation-is-not-causation) for why this matters.

## Kinds of experiments

| Kind | Where | Typical tools | Example |
|---|---|---|---|
| **Lab** | A university computer lab, students as participants | [z-Tree](ztree.md), [oTree](otree.md) | Public goods games, auctions, bargaining |
| **Online** | Participants join from their own devices | [oTree](otree.md), [LIONESS Lab](tools.md#interactive-experiments), [Qualtrics](tools.md#surveys) | Large games, survey experiments |
| **Survey experiment** | A survey with randomized versions of a question | [Qualtrics](tools.md#surveys), [oTree](otree.md) | Does framing change answers? |
| **Field** | Real settings: schools, firms, villages | [SurveyCTO, KoboToolbox](tools.md#field-surveys), plus [randomization](design.md) code | Cash transfers, job training, incentives |

## Which tool should I use?

| You want to | Use |
|---|---|
| Run an interactive game in a lab with Windows computers, and your lab already uses it | [z-Tree](ztree.md) |
| Run an interactive game online or in a lab, in a web browser, with free and open-source software | [oTree](otree.md) |
| Build an interactive online experiment without much programming | [LIONESS Lab](tools.md#interactive-experiments) |
| Run a survey or survey experiment | [Qualtrics](tools.md#surveys) (if your university has a license) or [Google Forms](tools.md#surveys) for simple ones |
| Recruit online participants | [Prolific](tools.md#recruiting-participants) |
| Recruit students for a lab | [ORSEE or hroot](tools.md#recruiting-participants) |
| Collect data in the field on tablets, offline | [SurveyCTO, ODK or KoboToolbox](tools.md#field-surveys) |
| Decide how many participants you need and assign treatments | [Design, power and randomization](design.md) |

## The steps of an experiment

1. **Design.** Write down the question, the treatments, the outcome and how you will analyze it. Calculate how many participants you need. See [design, power and randomization](design.md).
2. **Ethics approval.** Any study with human participants needs approval from your university's Institutional Review Board (IRB) before you collect data.
3. **Pre-register.** Post your design and analysis plan publicly before collecting data. See [pre-registration](design.md#pre-register-your-study).
4. **Program.** Build the experiment in [oTree](otree.md), [z-Tree](ztree.md) or a [survey tool](tools.md).
5. **Pilot.** Run it on a few people to catch bugs and confusing instructions.
6. **Run.** Recruit participants, run sessions and pay them.
7. **Analyze.** Compare outcomes across treatments, following your pre-registered plan.

!!! warning "Economics experiments do not deceive participants"
    Experimental economics has a strong norm against deception: what you tell participants about the rules and payments must be true. Many labs will not let you recruit from their participant pool if a study uses deception.

## Learn more

- Friedman and Sunder (1994), *Experimental Methods: A Primer for Economists*: a short classic on running lab experiments
- [J-PAL Research Resources](https://www.povertyactionlab.org/research-resources): guides to designing and running field experiments
- Glennerster and Takavarasha (2013), *Running Randomized Evaluations: A Practical Guide*
