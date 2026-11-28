# Public PhD newsvendor seminar

Live route: https://stefanospoulidis.github.io/pom-tutorials/phd-newsvendor/

17 core slides total 50 minutes. A separate discussion screen adds 10 minutes.
The seven optional appendix slides have a 30-minute suggested Q&A budget.
Use the counter or G to navigate, F for fullscreen, and Teaching notes for
suggested prompts, assumptions, and pacing. Enable Q&A appendix to expose A1–A7.
Links such as `#slide-9` open a particular slide; `#slide-19` enables the appendix.

The public page imports the existing, unchanged `js/presenter.js`, CSS, KaTeX,
and favicon. `seminar.js` supplies a page-local initializer and render wrapper.
Its public entry points do not touch sessionStorage or grant MBA authentication.
The page does not import `js/config.js`, `js/content.js`, PDFs, recordings, cases,
or solutions. No existing root files or access behavior are changed.

The concepts and instructional sequence draw on MBA Sessions 3 and 4. All
public activity wording, examples, and diagrams are newly authored. The
Schweitzer–Cachon evidence is paraphrased and linked to its original publication;
the chess bridge links to the coauthors' public research account. Inventory
interventions are labeled as proposals rather than findings.

The order activity and normal explorer operate entirely in browser memory.
Navigating preserves a choice; reloading starts a new activity. No responses
are collected or transmitted. Dollar amounts are illustrative Singapore dollars.
The normal calculations use an untruncated normal approximation, as disclosed
on the slide. All reported normal-model quantities refer to that approximation.

Run mathematical and isolation checks with `node --test tests/seminar.test.cjs`.
Serve the repository with a static HTTP server to check the browser experience.
