# PhD Session: The Newsvendor Model and Human Decision-Making

A public extra session within the existing POM Tutorials platform. The main login page, authenticated dashboard and tutorial navigation open the slides directly. Original MBA sessions, source PDFs, presentation engine and authentication behavior remain intact.

Open the published slides at https://stefanospoulidis.github.io/pom-tutorials/phd-newsvendor/present.html. The toolbar's **Session workbook** link opens the exercises and solutions. A local folder URL displays a directory listing; use the published URL or serve this repository over HTTP for a local preview.

## Student session and appearance

The presentation now has **48 main slides and 11 optional slides**, with every part of Matt Herron (a–c) and Banking Crisis (a–d) in the main sequence. The closing thank-you slide is always last, even with optional material enabled. The toolbar counter, keyboard navigation and ARIA remain owned by the shared presenter engine.

The slides are student-facing. The full proof, contracts and three other cases are optional. Presenter pacing, rationale and suggested explanations are supplied separately in a private instructor guide, not in the public slide data or workbook.

`learning.js` supplies 76 optional explanations across 57 slides: worked examples, hints, common misconceptions and applications. Each opens inline with a visible **Close explanation** button; Escape also closes it. The workbook collects the same explanations for independent study. The PhD session omits the shared presenter's Help overlay and Teaching notes controls, without changing the original MBA presenter.

The opening shows only the session title, author and the exact INSEAD logo extracted from slide 1 of the supplied NUS PowerPoint. `builds.js` reveals selected conceptual slides point by point: Next/right arrow reveals the next point before changing slides; Previous/left arrow rewinds points. **Show all points** and **Replay points** support quick review. Hidden points retain their space, preventing layout jumps. Reduced-motion preferences disable the short fade. Slide numbers and the full workbook remain unchanged.

`reference-tables.js` supplies full normal CDF and loss-function tables through clearly labeled buttons, including the normal-order and case-calculation slides. The dialog has a z lookup, both signs, Close/Escape, and the exact original Table 1/2 PDF pages extracted from `Recipe 3_The Newsvendor.pdf` (pages 3/4). The readable HTML values are independently evaluated from the normal CDF/PDF on the original −2.99…2.99 grid, rounded to five decimals. Normal-table rounding is a lookup approximation, not a rule to always round the optimizer upward. The workbook includes the same table controls.

Projected formulas use `max(0, …)` throughout, including the formal proof and hints. Slide 3 illustrates commitment, demand and evaluation; slide 19 shows how leftover and shortage occur on different days. Unnecessary terminal full stops are removed from slide text while internal prose punctuation, mathematical decimals and citations are preserved.

The optional proof uses numbered equations to derive expected profit, apply Leibniz's rule, establish concavity and obtain the critical ratio. A separate slide gives the one-sided derivative conditions for discrete demand, the nonnegative boundary and the generalized quantile. The workbook contains the same proof.

The white background, navy text (#102B52), blue accent (#006EB7) and Futura font follow the user's NUS PowerPoint reference. Futura is used when installed, with Avenir Next and sans-serif fallbacks; no proprietary font file is redistributed. Presentation body type is 28–34 px on desktop. The uploaded job-talk PowerPoint is a read-only style reference and is not published.

`theory.js` follows the original five-step framework: inputs, marginal costs, critical ratio, order quantity and performance. It also supplies the beginner notation and timing definitions, normal density/CDF, probability versus expected quantity, the original three-day example, and a linked optional proof. Pooling is introduced before Banking part (c).

## Source and calculations

The previous presentation was adapted from the platform's teaching content, not copied slide-for-slide from the actual PowerPoints. This revision checks the original `POM Tutorial 3.pptx` (theory slides 3–12; Matt Herron 13–21) and `POM Tutorial 4.pptx` (Banking Crisis 15–20).

- `source.js` preserves the existing platform snapshot for five cases; `scripts/build-phd-source.cjs --check` verifies it against `js/content.js`.
- `originals.js` contains the complete selected-case statements and questions transcribed from those two PowerPoints. `caseById` applies them for Matt Herron and Banking Crisis, including the workbook.
- `cases.js` restores the full selected-case sequence, splitting projected content into readable steps. Long case narratives are lightly shortened on slides, with the original wording in the workbook.
- `model.js` supplies checked calculations. Values use unrounded quantiles rather than mixing rounded table entries with rounded quantities. The relevant slides explain the small differences from the original table-based answers.

Verified benchmarks: Matt discrete Q=300 and profit $10,800; normal continuous Q≈295.63 and profit $10,581.72. Banking Q≈$268.14M (original table method $269M), annualized cost≈$90.17M, pooled cost≈$171.45M. The 95% service target gives $464.49M continuously, or $465M in whole millions. Pooling's numerical extension explicitly assumes independent demands; geography alone does not establish independence.

## Attendance and feedback

The final slide uses the two user-supplied PNGs, copied byte-for-byte into `assets/`. Both encoded Microsoft Forms URLs were decoded with Apple Vision and are also clickable. CSS crops the poster backgrounds from view while preserving the original QR pixels, then adds a white quiet zone. No form is submitted or data collected by this site.

## Checks

```sh
node scripts/build-phd-source.cjs --check
node --test tests/seminar.test.cjs
```

Tests cover source integrity, complete core case coverage, beginner prerequisite order, independently calculated mathematical results, all slide and hint KaTeX, local assets, public access boundaries, student-facing content, and the final QR slide in both presentation modes. Browser checks cover large text, white contrast, explanation opening/closing, worked-solution disclosures, slide counters, optional content, and 720p/narrow layouts.

## Research scope

The Schweitzer–Cachon summary links to the original paper and describes compatible explanations rather than claiming a uniquely established mechanism. The Action vs. Attention bridge describes chess evidence, not inventory effects or long-term learning. The proposed inventory comparison is explicitly a research question.

The final reading slide links to four publisher records, checked on 29 November 2026: Harsha et al. (2021), prescriptive ML and pricing; Lugosi et al. (2024, online 2023), censored/nonstationary demand; Papanastasiou (2020), two-sided learning; and Feng & Gao (2020), laboratory recommendation use. Full titles, venues and scope are available in the workbook. This is a set of research entry points, not a comprehensive review.

## Isolation and verification

The public pages load only the scoped source snapshot, never `config.js`, `content.js` or `app.js`. The presenter adapter does not read or write MBA authentication or storage. Original question wording is checked against its source; quantitative checks include independent reference values and numerical quadrature. Browser QA covers solutions, all core and optional slides, contextual explanations, direct links, narrow-screen overflow, and the main-platform entry point.

Legacy `#slide-N` links on the PhD landing page redirect to the corresponding numbered slide in the rebuilt presentation; new links use stable semantic IDs.
