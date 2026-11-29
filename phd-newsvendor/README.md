# PhD Session: The Newsvendor Model and Human Decision-Making

A public extra session within the existing POM Tutorials platform. The main login page, authenticated dashboard and tutorial navigation open the slides directly. Original MBA sessions, source PDFs, presentation engine and authentication behavior remain intact.

Open the published slides at https://stefanospoulidis.github.io/pom-tutorials/phd-newsvendor/present.html. The toolbar's **Session workbook** link opens the exercises and solutions. A local folder URL displays a directory listing; use the published URL or serve this repository over HTTP for a local preview.

## Teaching sequence

- Opening: 0.5 minute.
- Beginner foundations: 23 minutes.
- Matt Herron (Session 3, parts a–b): 7 minutes.
- Reactive capacity and Banking Crisis (Session 4, parts a–b): 6 minutes.
- From the cases to human choices, AI advice and further research: 8.5 minutes.
- Closing: 0.5 minute.

Total: **45.5 minutes of explanation and worked steps**, leaving about 15 minutes for student attempts and discussion in a one-hour class. These are planning estimates, not a rehearsed duration. The complete proof, Matt part c (normal approximation), Banking parts c–d (pooling and service target), contracts, Eloise, Electricity and Energy Economics are optional extensions outside that total. A class needing substantial discussion of the foundations will need more time or fewer case subparts.

`index.html` is the session workbook, with a topic-by-topic theory reference, actual problem statements and questions from Sessions 3 and 4, expandable solutions and research readings. `present.html` has 35 short core slides and 15 optional slides. Students navigate independently. Solutions initially stay collapsed; teaching notes are optional. Arrow keys, fullscreen, the slide navigator and direct slide links work through the existing POM presentation engine.

No prior newsvendor knowledge is assumed. `theory.js` adapts all the foundational topics in Session 3 slides 2–13 (zero-based source indices): inputs and timing; c/r/s; underage and overage; critical ratio; discrete and normal quantiles; density/CDF; normal table; normal loss function; expected performance; and positive average shortage and leftover. It adds explicit notation, realized-profit and expected-profit steps. Session 4’s reactive-capacity explanation precedes Banking Crisis. Pooling theory precedes the optional merger calculation; double marginalization and contracts remain optional reference material. All foundational Session 3 theory stays in the core. The optional proof is linked from the critical-ratio slide.

## Source and calculations

`source.js` is generated from `js/content.js`, not a parallel set of invented exercises. It preserves the five original titles, contexts and question arrays. A page-local display correction clarifies the banking mean and standard deviation. Regenerate or validate with:

```sh
node scripts/build-phd-source.cjs
node scripts/build-phd-source.cjs --check
node --test tests/seminar.test.cjs
```

`model.js` performs the calculations. `slides.js` composes the checked solutions and teaching sequence; `theory.js` supplies the introductory slides and `readings.js` supplies the shared reading list. Values use unrounded normal quantiles rather than mixing rounded table entries and rounded quantities. In particular:

- Matt: discrete Q = 300, expected profit $10,800 and actual coverage 90%; normal continuous Q ≈ 295.63.
- Banking: commitment ≈ $268.14M; expected annualized cost ≈ $90.17M; pooled cost ≈ $171.45M. Pooling increases cheap committed funding in this example.
- A 95% service constraint gives $464.49M, or $465M in whole millions; it changes the objective as well as the available backup.
- Eloise normal continuous Q ≈ 298.16 (using supplied σ = 73.3); integer comparison selects 298.
- Energy LNG profit ≈ $1,145,520 under the original untruncated-normal approximation. Its limitations and the electricity capacity-tail approximation are stated with the solutions.

The short proof includes risk neutrality, finite expected demand, r > c > s, convexity and the discrete generalized quantile. A median is not generally a mean.

## Research scope

The Schweitzer–Cachon summary links to the original paper and describes compatible explanations rather than claiming a uniquely established mechanism. The Action vs. Attention bridge describes chess evidence, not inventory effects or long-term learning. The proposed inventory comparison is explicitly a research question.

The final reading slide links to four publisher records, checked on 29 November 2026: Harsha et al. (2021), prescriptive ML and pricing; Lugosi et al. (2024, online 2023), censored/nonstationary demand; Papanastasiou (2020), two-sided learning; and Feng & Gao (2020), laboratory recommendation use. Full titles, venues and scope are available in the workbook. This is a set of research entry points, not a comprehensive review.

## Isolation and verification

The public pages load only the scoped source snapshot, never `config.js`, `content.js` or `app.js`. The presenter adapter does not read or write MBA authentication or storage. Original question wording is checked against its source; quantitative checks include independent reference values and numerical quadrature. Browser QA covers solutions, all core and optional slides, notes, direct links, narrow-screen overflow, and the main-platform entry point.

Legacy `#slide-N` links on the PhD landing page redirect to the corresponding numbered slide in the rebuilt presentation; new links use stable semantic IDs.
