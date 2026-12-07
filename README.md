# POM Tutorials - INSEAD MBA

> **🔗 Live Site: [https://stefanospoulidis.github.io/pom-tutorials/](https://stefanospoulidis.github.io/pom-tutorials/)**

Interactive static website for Process & Operations Management tutorial sessions, plus a public Newsvendor Challenge. Built for GitHub Pages with a client-side password gate for tutorial content.

## Optional learning support

- **Step-by-step** on relevant slides: a short explanation, a small worked example and a common mistake to watch for
- **Check & challenge**: an ungraded quick check with feedback, followed by a harder question with separate hint and answer reveals
- **Practice & challenges** on each MBA session page: the same material organized by topic for independent study
- **Interactive examples**: vary utilization in an M/M/1 queue or purchase cost in a discrete newsvendor problem; the model assumptions are displayed alongside the controls
- **Save for later**, slide search and **Saved only**: find slides to revisit; reopen a session to resume, or share a URL ending in `#slide-8` (MBA) or a named PhD slide anchor

Students choose support and challenges freely. There are no ability labels or collected scores. Bookmarks and last-slide positions use local storage in the current browser, with an in-memory fallback when storage is blocked. Clearing browser data clears them. The PhD page remains public; the MBA gate is unchanged.

`js/learning-content.js` contains 19 original practice modules and their explicit slide mappings. `js/learning-support.js` renders the controls without replacing existing hints or original case questions. Review the mapping ranges whenever MBA slide order changes. Shared material contains no additional MBA case data.

The December 2026 revision also corrects derived recycling flows, waiting-time calculations, negative normal-loss values and related Banking/LNG results, and qualifies quantile and service-level statements. Original case questions and source PDFs are preserved; calculations in older downloaded PDFs may therefore differ from corrected online explanations.

## Study workspace (all MBA sessions and PhD)

Open **Study workspace** from a slide, or **Open study workspace** on a session page. MBA entry: `study.html?s=1`; public PhD entry: `phd-newsvendor/study.html`.

- Topic roadmaps connect prerequisites, exact slide explanations, practice, and the next topic
- Seventeen numerical practice types offer twelve variants each (204 in total), with two progressive hints and separately revealed worked reasoning
- A conceptual check and extension challenge remain available for every topic, including those that need an argument rather than a numeric answer
- “Review again” and “Ready to move on” are student self-assessments, not grades; mixed practice prioritizes the student's review list
- Personal notes save locally and export as text; notes share a topic across MBA sessions and remain separate for PhD study
- Six session mini-cases connect model choice, calculation and interpretation in 24 steps, with optional hints, reasoning, local progress, topic-review links and extension questions
- Nineteen compact formula/context cards explain units, assumptions and an application; the same cards appear behind **Formula & context** buttons on relevant slides
- A correlation explorer compares pooled and separate commitments at 20%, 50% and 80% critical ratios, including the reversal below the median
- The Normal-distribution bridge and CV example fill prerequisite gaps; revision includes a separate checklist for qualitative exam preparation

`js/study-content.js` owns roadmap metadata and pure numerical generators. `js/study-material.js` contains original reference cards and mini-case data; `js/study-case.js` controls the connected case flow. `js/study.js` owns the workspace and contextual links. The public PhD workspace does not load MBA case records or the auth configuration. New shared practice examples are original generic problems.

The design draws on [Khan Academy's progressive hints and explanatory feedback](https://blog.khanacademy.org/how-should-people-practice-on-khan-academy/) and [CMU's guidance on prior knowledge, targeted feedback and self-monitoring](https://www.cmu.edu/teaching/principles/learning.html). It does not copy their exercises or implement an AI tutor.

The follow-up review also clarifies equal-throughput/WIP assumptions in Sport Obermeyer, finished-output capacity including reworked units, unit-integer versus restricted-pack quantile rules, and the distinction between a vaccine production subsidy and the manufacturer's remaining cost. Source PDFs are unchanged.

## Full content audit (6 December 2026)

The full pass checked all five MBA sessions, the PhD session, shared practice and the game. Independent recalculations covered process/queueing and inventory/revision cases. Corrections include Ceramics output after rework, refinery and Phoenix queueing estimates, EduJoy component costs and reactive sourcing, combined-vaccine profit, and the Energy case's omitted utilization questions. Online notes distinguish table rounding, continuous/discrete demand, service measures, and model assumptions. Each session has a **Corrections and calculation notes** disclosure beside its original materials; source PDFs remain unchanged.

The suite now contains 95 checks, including independent numerical fixtures, every slide's rendering and math, all 48 game scenarios, the complete eight-round game flow, and invalid-input/storage behavior. Desktop and mobile browser checks complement the DOM tests. This records the scope of verification, not a guarantee against every possible error.

The follow-up workspace pass independently recalculated all 204 practice variants and the numeric mini-case answers, reviewed all 24 mini-case steps, and checked all 63 correlation/critical-ratio settings. It also corrected a missing third day in the PhD averaging hint, qualified the integer-demand CDF rule, and added the nonnegative-order boundary to shared Normal guidance. Contextual links now cover the previously unmapped PhD profit, Normal, pooling and optional energy/electricity slides. Browser checks covered desktop/mobile layout, case feedback and return navigation, formula hints and the pooling controls. Stored case progress is a study reminder, not a mastery score, and remains separate for each session.

## Student navigation review (6 December 2026)

All six session entry pages now expose **Open slides**, **Open study workspace** and **Try the session mini-case**. The homepage and navigation lead to the PhD workbook so its study routes are visible before entering presentation mode. Topic explanations precede practice; conceptual topics show their actual decision questions directly. Mini-case review opens the relevant explanation and provides a direct return to the same step, preserving unsubmitted drafts. Slides carry an exact-slide return link into the workspace.

Study links distinguish case setup, foundations and worked applications. Session 2 introduces flow measures before queue pooling and labels the exact M/M/2 extension separately from the course approximation. The PhD Normal comparison follows its notation and table introduction. Browser walkthroughs covered all five MBA session-to-workspace-to-slide-to-mini-case loops and the public PhD route, with mobile entry, jump and return checks. Six additional regression checks cover these routes, teaching order and draft persistence.

## Follow-up content and saving review (6 December 2026)

A fresh review restored the source inputs for the refinery cost comparison and merged service-center arrivals, and all 12 Business Intuition question groups from the 2021 and 2025 exams now include their statements and answer choices. Source-page links let students check the original wording. Explanations qualify bottleneck shortcuts with parallel workers, queue-pooling benefits, discrete-demand contract ties, buyback participation, and qualitative flexibility comparisons. Normal-table hints distinguish nearest lookups from retained coarse source examples; Matt and Eloise performance now uses the actual implemented order. The exam time-per-point ratio is written in the correct direction.

A reproduced multiple-tab bug could overwrite another tab's notes, case progress or bookmarks. The shared `js/local-state.js` layer merges edited fields into the latest local data, with explicit case and workspace reset handling. Tests exercise separate topics, a shared topic, distinct case steps, simultaneous drafts for one step, bookmarks, stale tabs after deletion, blocked storage, and write failures such as a full storage quota. Unsaved work remains available in memory for navigation and export when writes fail. Text exports include the student's entered case answers and question context, including recent notes from other tabs. Editing a mini-case answer clears obsolete validation feedback.

The original exam PDFs were read and visually checked for the restored choices. Desktop/mobile checks verified full question layouts and disclosures, multi-tab notes and reloads, and mini-case hints/feedback. The local tests total 84, covering the new cases as well as the existing calculations, 155 MBA slides, 59 PhD core/optional slides, practice variants and game behavior. Original downloadable PDFs are unchanged.

## Holistic student journey review (6 December 2026)

The latest pass followed beginner study, theory detours, mini-case review, advanced challenges and the public game. Current numeric practice questions, drafts and checked feedback now survive topic changes, slide detours and reloads; **Try new numbers** is the explicit way to replace an exercise. Practice records keep the variant and entered answer together across tabs and are included in text exports. Browser storage failure keeps the current visit usable, with an accurate warning.

Back and Forward restore workspace topics, modes and mini-case steps. Topic-review detours retain their originating step even when returning through several history entries. Slide resume offers preserve the saved location until a student chooses Resume, Start here or another slide; optional PhD slides can also be resumed. Presenter shortcuts leave modified browser/OS shortcuts alone. Mini-case summaries count both step-level and review-page topic explanations as support without retroactively relabeling earlier independent answers. Selected controls remain readable on hover/touch.

The public game now links directly to public explanations before play and after its debrief; the final newsvendor workspace topic links back to the game. The MBA material keeps its existing access route. The complete 95-check suite passes, including eleven new regression checks. Desktop/mobile browser checks covered theory detours, retained answers, Back navigation, selected-control contrast and the complete eight-round game-to-study loop. Original exercises, slide order and downloadable PDFs were not changed in this pass.

## Development checks

The deployed site still needs no build step. For development tests, install the pinned test dependency with `pnpm install --frozen-lockfile`, then run `pnpm test` (or `node --test tests/*.test.cjs`). Node 22 or later is recommended.

The tests check the original case sequence, numerical examples, all MBA/PhD slide rendering, practice answers, reference tables, progressive builds, search, bookmarks, resume, keyboard controls, and authentication boundaries. DOM tests do not replace browser layout checks. Before publishing, preview both the MBA and PhD pages at desktop and phone widths; check a hint, challenge, slider, slide search and the normal tables.

If `js/content.js` changes, run `node scripts/build-phd-source.cjs` and inspect the generated diff. Its provenance hash changes even when the scoped original questions are unchanged.

## Quick Start

1. Push this folder to a GitHub repo
2. Enable GitHub Pages (see `deploy.md`)
3. Share the live URL above with students

## Project Structure

```
pom-tutorials/
├── index.html          ← Dashboard (renders from content.js)
├── session.html        ← Session page template (renders from content.js)
├── newsvendor-game.html← Public Newsvendor Challenge
├── css/style.css       ← All styles
├── js/
│   ├── config.js       ← Password hash (edit to change password)
│   ├── content.js      ← ALL session data — edit this to update content
│   └── app.js          ← Rendering logic (don't need to touch)
├── assets/
│   └── session1/       ← PDFs for session 1
│       ├── POM Tutorial 1.pdf
│       ├── Recipe 1_Process Improvement.pdf
│       ├── Review Sheet 1.pdf
│       └── Review Sheet 1_Solutions.pdf
├── README.md
└── deploy.md
```

## How to Add a New Session

**You only edit `js/content.js`.** No HTML changes needed.

### Step 1: Drop your PDFs into `assets/sessionN/`

```
assets/session2/
├── slides.pdf
├── review-sheet.pdf
└── solutions.pdf
```

### Step 2: Update the session entry in `js/content.js`

Find the session object (e.g., session 2) and change:

```js
{
  number: 2,
  topic: "Managing Variability",
  status: "available",               // ← change from "coming-soon"
  summary: "Your 2-3 sentence description here.",
  slides: "assets/session2/slides.pdf",
  recipe: null,                      // or a path if you have one
  reviewSheet: "assets/session2/review-sheet.pdf",
  solutions: "assets/session2/solutions.pdf",
  problems: [
    {
      title: "Problem Name",
      difficulty: "**",
      parts: [
        "Part a description",
        "Part b description"
      ]
    }
  ],
  readings: [
    { label: "Article Title", url: "https://example.com" }
  ]
}
```

### Step 3: Commit and push

```bash
git add -A && git commit -m "Add session 2 materials" && git push
```

GitHub Pages will update automatically within a minute.

## How to Change the Password

1. Pick your new password
2. Generate the SHA-256 hash:
   ```bash
   echo -n "YOUR_NEW_PASSWORD" | shasum -a 256
   ```
3. Open `js/config.js` and replace the `passwordHash` value
4. Commit and push

Share the password with students through an appropriate private course channel. Do not add it to this public repository or display it on the login screen.

## How It Works

- `index.html` and `session.html` are thin HTML shells
- `content.js` holds ALL session data (topics, PDFs, problems, readings)
- `app.js` reads `content.js` and renders everything dynamically
- `session.html?s=1` renders Session 1, `?s=2` renders Session 2, etc.
- Password is hashed client-side with SHA-256 and compared against the stored hash
- On correct entry, `sessionStorage` remembers the auth so students don't re-enter during the same browser session
- The Newsvendor Challenge is a public page and does not load the password configuration or tutorial content

> **Security note:** A client-side gate on a static GitHub Pages site deters casual browsing, but it cannot make repository files or direct asset URLs private. Confidential or licence-restricted materials require authenticated hosting such as the institution's learning platform.

## Tech Stack

- Pure HTML / CSS / JavaScript — no build tools, no frameworks
- Mobile-responsive
- INSEAD-inspired color scheme (navy + teal + white)

Practice content audit (6 December 2026): independently recalculated all 204 generated exercises (17 numeric topics × 12 variants), all 24 mini-case steps and 6 extensions, and all 19 concept checks/challenges. Each numeric exercise now includes worked intermediate steps; mini-cases offer two levels of hints. Probability and outcome tables explain CDFs, expected shortage, fill rate, profit and backup cost. Targeted feedback distinguishes common unit/model errors; editing an answer clears obsolete feedback. The 70-test suite includes prompt-derived independent calculations, table reconciliation, and progressive-reveal checks.

### Fresh student pathing review (6 December 2026)

- Workspace-to-slides links carry a validated return route. The slide exit control returns to the originating topic, review filter and mini-case step, including when the explanation belongs to an earlier session.
- The focused review filter opens a marked topic and keeps the next-topic sequence within the student's review list. Empty lists offer a direct route back to all topics; browser history and slide detours retain the filter.
- Slide search includes the teaching slide's text, handles straight/curly apostrophes, and accepts search words in any order. Hint-panel answers are not indexed.
- Saved optional PhD slides have an explicit reveal action while optional material is hidden. The action retains the search query and opens the saved-only list.
- Validation: 102 tests pass. Fresh independent link checks covered all five MBA sessions, the public PhD routes and game; all 92 PhD workbook-to-slide targets resolved. Browser checks covered cross-session returns, retained answers, focused review, Little's law search, saved proof recovery and a 390 × 844 viewport. Original course examples, slide sequence and access gates are unchanged.
