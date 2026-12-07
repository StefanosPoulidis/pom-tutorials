# PhD Session: The Newsvendor Model and Human Decision-Making

A public extra session within the existing POM Tutorials platform. The main login page, authenticated dashboard and tutorial navigation open the slides directly. Original MBA sessions, source PDFs, presentation engine and authentication behavior remain intact.

Open the published slides at https://stefanospoulidis.github.io/pom-tutorials/phd-newsvendor/present.html. The toolbar's **Session workbook** link opens the exercises and solutions. A local folder URL displays a directory listing; use the published URL or serve this repository over HTTP for a local preview.

## Student session and appearance

The presentation now has **48 main slides and 11 optional slides**, with every part of Relay Studio (a–c) and HarborFresh (a–d) in the main sequence. The closing thank-you slide is always last, even with optional material enabled. The toolbar counter, keyboard navigation and ARIA remain owned by the shared presenter engine.

The slides are student-facing. The full proof, contracts and three other cases are optional. Presenter pacing, rationale and suggested explanations are supplied separately in a private instructor guide, not in the public slide data or workbook.

`learning.js` supplies optional slide-by-slide explanations: worked examples, hints, common misconceptions and applications. Each opens inline with a visible **Close explanation** button; Escape also closes it. The workbook collects the same explanations for independent study. The PhD session omits the shared presenter's Help overlay and Teaching notes controls, without changing the original MBA presenter.

The opening shows only the session title, author and the exact INSEAD logo extracted from slide 1 of the supplied NUS PowerPoint. `builds.js` reveals selected conceptual slides point by point: Next/right arrow reveals the next point before changing slides; Previous/left arrow rewinds points. **Show all points** and **Replay points** support quick review. Hidden points retain their space, preventing layout jumps. Reduced-motion preferences disable the short fade. Slide numbers and the full workbook remain unchanged.

`reference-tables.js` supplies full normal CDF and loss-function tables through clearly labeled buttons, including the normal-order and case-calculation slides. The dialog has a z lookup, both signs, Close/Escape, and the exact original Table 1/2 PDF pages extracted from `Recipe 3_The Newsvendor.pdf` (pages 3/4). The readable HTML values are independently evaluated from the normal CDF/PDF on the original −2.99…2.99 grid, rounded to five decimals. Normal-table rounding is a lookup approximation, not a rule to always round the optimizer upward. The workbook includes the same table controls.

Projected formulas use `max(0, …)` throughout, including the formal proof and hints. Slide 3 illustrates commitment, demand and evaluation; slide 19 shows how leftover and shortage occur on different days. Unnecessary terminal full stops are removed from slide text while internal prose punctuation, mathematical decimals and citations are preserved.

The optional proof uses numbered equations to derive expected profit, apply Leibniz's rule, establish concavity and obtain the critical ratio. A separate slide gives the one-sided derivative conditions for discrete demand, the nonnegative boundary and the generalized quantile. The workbook contains the same proof.

The white background, navy text (#102B52), blue accent (#006EB7) and Futura font follow the user's NUS PowerPoint reference. Futura is used when installed, with Avenir Next and sans-serif fallbacks; no proprietary font file is redistributed. Presentation body type is 28–34 px on desktop. The uploaded job-talk PowerPoint is a read-only style reference and is not published.

`theory.js` follows the original five-step framework: inputs, marginal costs, critical ratio, order quantity and performance. It also supplies the beginner notation and timing definitions, normal density/CDF, probability versus expected quantity, the original three-day example, and a linked optional proof. Pooling is introduced before HarborFresh part (c).

## Source and calculations

The public workbook and presentation use five cases written for the PhD seminar. Relay Studio compares a discrete forecast with a moment-matched normal approximation. HarborFresh compares advance and spot purchases, pooled reservations and a service guarantee. Tidepool Florals, Meridian Archive and Cedar Labs extend the same reasoning to model choice, capacity mix and contract selection.

- `source.js` holds the core case statements used in the workbook and slides.
- `cases.js` contains the core walkthroughs. `extra-cases.js` keeps each optional case's questions and worked answers together.
- `model.js` supplies shared payoff, normal-loss and reservation calculations. Quantiles retain full precision until display. Existing slide IDs preserve bookmarks and study progress.

Benchmarks include 160 jerseys at $4,200 expected profit under discrete demand and 149 jerseys under Relay Studio's normal approximation. HarborFresh reserves 770 whole slots when backup is available and 1,036 when a 97.5% coverage requirement applies without backup.

## Attendance and feedback

The final slide uses the two user-supplied PNGs, copied byte-for-byte into `assets/`. Both encoded Microsoft Forms URLs were decoded with Apple Vision and are also clickable. CSS crops the poster backgrounds from view while preserving the original QR pixels, then adds a white quiet zone. No form is submitted or data collected by this site.

## Checks

```sh
node --test tests/seminar.test.cjs
```

Tests cover the five independent exercise statements and their solutions, complete core case coverage, beginner prerequisite order, independently calculated mathematical results, all slide and hint KaTeX, local assets, public access boundaries, student-facing content, and the final QR slide in both presentation modes. Browser checks cover large text, white contrast, explanation opening/closing, worked-solution disclosures, slide counters, optional content, and 720p/narrow layouts.

## Research scope

The Schweitzer–Cachon summary links to the original paper and describes compatible explanations rather than claiming a uniquely established mechanism. The Action vs. Attention bridge describes chess evidence, not inventory effects or long-term learning. The proposed inventory comparison is explicitly a research question.

The final reading slide links to four publisher records, checked on 29 November 2026: Harsha et al. (2021), prescriptive ML and pricing; Lugosi et al. (2024, online 2023), censored/nonstationary demand; Papanastasiou (2020), two-sided learning; and Feng & Gao (2020), laboratory recommendation use. Full titles, venues and scope are available in the workbook. This is a set of research entry points, not a comprehensive review.

## Isolation and verification

The public pages load the seminar case files, never `config.js`, `content.js` or `app.js`. The presenter adapter does not read or write MBA authentication or storage. Quantitative checks include independent reference values and numerical quadrature. Browser QA covers solutions, all core and optional slides, contextual explanations, direct links, narrow-screen overflow, and the main-platform entry point.

Legacy `#slide-N` links on the PhD landing page redirect to the corresponding numbered slide in the rebuilt presentation; new links use stable semantic IDs.
