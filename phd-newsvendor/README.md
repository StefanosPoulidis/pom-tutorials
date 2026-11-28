# PhD Session: The Newsvendor Model and Human Decision-Making

A public extra session within the existing POM Tutorials platform. The main login page, authenticated dashboard and tutorial navigation open the slides directly. Original MBA sessions, source PDFs, presentation engine and authentication behavior remain intact.

Open the published slides at https://stefanospoulidis.github.io/pom-tutorials/phd-newsvendor/present.html. The toolbar's **Session workbook** link opens the exercises and solutions. A local folder URL displays a directory listing; use the published URL or serve this repository over HTTP for a local preview.

## Teaching sequence

- Opening: 1 minute.
- Matt Herron (Session 3, parts a and b): 13 minutes.
- Critical-ratio proof and Matt Herron part c (normal approximation): 10 minutes.
- Banking Crisis (Session 4, all four parts): 12 minutes.
- Schweitzer–Cachon, Action vs. Attention, and an inventory research question: 8 minutes.
- Closing: 1 minute.

Total: **45 minutes of prepared content**, intended for approximately **60 minutes with student attempts and discussion**. These are planning estimates, not a rehearsed duration. Eloise, Electricity and Energy Economics are optional extensions outside that total.

`index.html` is the session workbook, with actual problem statements and questions from Sessions 3 and 4 and expandable worked solutions. `present.html` has 20 core slides and six optional extension slides. Students navigate independently. Solutions initially stay collapsed; teaching notes are optional. Arrow keys, fullscreen, the slide navigator and direct slide links work through the existing POM presentation engine.

## Source and calculations

`source.js` is generated from `js/content.js`, not a parallel set of invented exercises. It preserves the five original titles, contexts and question arrays. A page-local display correction clarifies the banking mean and standard deviation. Regenerate or validate with:

```sh
node scripts/build-phd-source.cjs
node scripts/build-phd-source.cjs --check
node --test tests/seminar.test.cjs
```

`model.js` performs the calculations. `slides.js` composes the checked solutions and the condensed teaching sequence. Values use unrounded normal quantiles rather than mixing rounded table entries and rounded quantities. In particular:

- Matt: discrete Q = 300, expected profit $10,800 and actual coverage 90%; normal continuous Q ≈ 295.63.
- Banking: commitment ≈ $268.14M; expected annualized cost ≈ $90.17M; pooled cost ≈ $171.45M. Pooling increases cheap committed funding in this example.
- A 95% service constraint gives $464.49M, or $465M in whole millions; it changes the objective as well as the available backup.
- Eloise normal continuous Q ≈ 298.16 (using supplied σ = 73.3); integer comparison selects 298.
- Energy LNG profit ≈ $1,145,520 under the original untruncated-normal approximation. Its limitations and the electricity capacity-tail approximation are stated with the solutions.

The short proof includes risk neutrality, finite expected demand, r > c > s, convexity and the discrete generalized quantile. A median is not generally a mean.

## Research scope

The Schweitzer–Cachon summary links to the original paper and describes compatible explanations rather than claiming a uniquely established mechanism. The Action vs. Attention bridge describes chess evidence, not inventory effects or long-term learning. The proposed inventory comparison is explicitly a research question.

## Isolation and verification

The public pages load only the scoped source snapshot, never `config.js`, `content.js` or `app.js`. The presenter adapter does not read or write MBA authentication or storage. Original question wording is checked against its source; quantitative checks include independent reference values and numerical quadrature. Browser QA covers solutions, all core and optional slides, notes, direct links, narrow-screen overflow, and the main-platform entry point.

Legacy `#slide-N` links on the PhD landing page redirect to the corresponding numbered slide in the rebuilt presentation; new links use stable semantic IDs.
