# Claude Chat Export

- **Shared conversation:** [AI builder internship task](https://claude.ai/share/e0cf2230-4efb-4274-b815-447f887e9283)
- **Source:** the public Claude share page, read on 30 December 2026.
- **Export note:** the shared page contains 28 messages. Text and formatting have been transcribed into readable Markdown. The share explicitly hides uploaded files; those are marked below and their contents are not reconstructed. The user’s supplied CSV and screenshots are therefore not embedded in this text export.

## Conversation

### Message 1 — Bavithra

> hey i hv applied for an internship ai builder engineer role and shortlisted for the next round where they asked me to do this taks based on this only they will be shortlisting i wnated to get shortlist in this round definitely so ill give you the task you tell me what to do on thta okay

### Message 2 — Claude

Yes, send it over. Let’s give it your best shot.

Paste the full task exactly as you received it, or upload the file or screenshot. Please also share whatever you have of these:

- **Deadline:** when do you need to submit, and how many hours can you actually spend on it?
- **Job description and company:** so we can match what they’re looking for.
- **Your skills:** what you’re comfortable with (Python, JavaScript, APIs, AI tools, no-code) and any projects you’ve built.
- **Submission format:** a GitHub link, live demo, video, document or something else, if the task doesn’t say.
- **Rules on AI help:** whether they’ve said anything about using AI tools.

Then I’ll break down what they’re really testing, what to build, a step-by-step plan that fits your time, and what could make your submission stand out. I can’t promise you’ll be shortlisted, but we can make it as strong as possible. Make sure you understand everything you submit too, since they may ask you about it in the next round.

### Message 3 — Bavithra

> [Uploaded file(s); Claude share says: “Files hidden when shared.” The file contents are unavailable in the shared transcript.]

### Message 4 — Claude

I’ll look at their company list first, so the plan fits the real data.

This is very doable in about 3 hours, and you have until **Thursday 31 Dec, 11:59 pm**. I couldn’t open their CSV from the link, so **please download it and attach it here**.

**First, this chat counts.** They want every AI conversation about the task, unedited, so include this one. Make the decisions yourself and write prompts in your own words. AI steering is the biggest score (35 of 100), and pasting my text back as your prompt would show.

**What to build**

One static page, with no backend or database. 600 rows can easily be searched in the browser.

`CSV → clean the text → score matches → apply filters → show results`

- **Search:** ignore case, punctuation and “Pvt/Private, Ltd/Limited”. Match current name, old name and company number.
- **Spelling mistakes:** use a library (Fuse.js, quicker) or your own scoring (more control, easier to explain).
- **Result cards:** name, old name, number, state, status and whatever else in the data separates near-twins. Say why it matched, such as “matched old name”.
- **States to design:** empty, loading, no match (with what to try next), very long input, filters hiding all matches.
- **Phone:** check it on your actual phone.
- **Hosting:** GitHub Pages or Vercel.

**Plan**

| When | What to do |
|---|---|
| Tonight | Study the data: find near-twins, old names and messy entries. Write 15–20 test searches with the expected answers. |
| Tuesday | Get search working, then filters. Run your tests. |
| Wednesday | Design, phone check, deploy, write a short README. |
| Thursday | Record the video and submit by evening, not at 11:59. |

**What can set you apart**

- **A test list** showing which searches passed and failed, and what you fixed.
- **A mistake log.** When the AI gets something wrong, note it right away. The video asks for a real example.
- **Sensible ranking:** an exact number or name should come above a fuzzy match.
- **Restraint:** a clean page that does the four requirements well beats extra features.

**Video:** use a few points, not a script. Show a search, trace it from typing to result, then explain one decision and one AI mistake. In the live round they’ll ask you to change something, so make sure you know which part does what.

**Your next step:** attach the CSV, and tell me in your own words what you know (HTML, JavaScript, React, Python or none) and which tool you’ll code with.

### Message 5 — Bavithra

> this is that csv file
>
> [Uploaded CSV attachment; Claude share says files are hidden, so the attached file contents are unavailable in the shared transcript.]

### Message 6 — Claude

Got it. I’ll check the data properly before saying what’s in it.

The main challenge in this data is **telling identical names apart**, more than spelling mistakes.

**What’s in the file**

| Finding | What it means for your page |
|---|---|
| 600 companies, 10 states, 4 statuses (339 Active) | Filters can be two simple dropdowns or chips. |
| 308 companies have exactly the same name as at least one other | A name alone can’t identify a company. |
| Some share name and state | Cards also need incorporation date, status and company number. |
| 90 have an old name, and 77 of those resemble another company’s current name | Label each result “current name match” or “old name match”. |
| Variations: “Pvt Ltd” / “Private Limited”, “India” / “(India)” / neither | Ignore these for matching, but rank the exact wording higher. |

**Test searches to use**

| Type this | What should happen |
|---|---|
| `Sahyadria Helthcare` | Finds Sahyadriya Healthcare despite two mistakes. |
| `Sahyadriya Healthcare + Rajasthan` | Two results, clearly different: 2009 Amalgamated and 1998 Under Liquidation. |
| `Udayan Healthcare` | Shows current names and Vasundhra Packaging Limited, which used that name before. |
| `Everline Foods` | Finds Quillon Agro India by its old name. |
| `manthan logistics pvt ltd` | Several near-twins, easy to compare. |
| `U41667KA1994PTC104110` | That one company, first. |

**Decisions for you**

These make good material for your video, so choose them yourself:

- **Fuzzy search:** a library, or your own scoring?
- **Ranking:** should an old-name exact match come above a current-name near match?
- **Card:** which details go first? Paid-up capital reads better as ₹ lakh or crore.
- **Filters with no results:** should the page say “3 matches in other states” and offer to clear the filter?

**Do this now**

Tell me your answers, even rough ones, and your coding experience (HTML/CSS/JavaScript, React or none). Then write your first build prompt **in your own words**, covering:

- who will use it (CAs, lawyers, business owners)
- the four requirements
- the data problems above
- your four decisions
- phone and laptop layouts
- a request to plan before writing code

Paste it here before you use it, and I’ll point out what’s missing. That keeps the thinking yours, which you’ll need in the live round.

### Message 7 — Bavithra

> i hv github copilot to build tell me what to do now i need the website in a superb way all perfectly aligned working functionalities in a blue theme color combinations a saas production ready website, not just like basic one, okay ? so give me the prompts to start the project from the basics setup to end to end completion, your prompts should be excellent enough to give github copilot to build this website end to end production ready saas.

### Message 8 — Claude

Here’s your build plan: a fast, polished single page in a blue theme. Skip logins and dashboards, because the page must open without sign-in and extras can hurt clarity.

**One caution:** reviewers will read this chat and your Copilot chats. Read each prompt, change what you disagree with, and put it in your own words. I chose defaults (React, custom search scoring, Vercel), so be ready to explain them.

**Before you start**

- Install Node.js (LTS), VS Code and Git, and sign in to GitHub Copilot.
- Make a folder `company-search`, put the CSV in `public/companies.csv`, and create an `ai-chats` folder.
- Use Copilot Chat in **Agent mode**, and keep it in one chat if you can.

#### Prompt 1: Plan and setup

```text
I'm building a company search page for CAs, lawyers and business owners, to FileSure's brief: it must feel ready to go live, on phone and laptop, with no instructions needed. Data: public/companies.csv, 600 made-up companies. Columns: company_number, name, old_name, state, incorporated, status, paid_up_capital_inr. Requirements: 1. Find by current name, old name or company number, even with spelling mistakes. 2. Show enough to tell similar companies apart. 3. Filter by state and status. 4. Make "no results" clear and suggest what to try next. Data problems: many companies share the exact same name, some also share a state; 90 have old names; "Pvt Ltd"/"Private Limited" and "India"/"(India)" vary. Stack: Vite, React, TypeScript, Tailwind, Papa Parse, Vitest. No backend. Keep search logic in pure functions separate from UI. First read the CSV, then propose a folder structure, data flow and risks. Do not write code until I approve.
```

**Check:** the plan has no backend or extra features. Then ask it to set up the project and confirm `npm run dev` works.

#### Prompt 2: Search engine

```text
Build only the search logic in src/search, with no UI. - Normalise case, punctuation and spacing; treat Pvt=Private and Ltd=Limited. Matching may ignore these suffixes and "India", but exact wording ranks higher. - Ranking: exact company number, exact current name, exact old name, prefix, all words, fuzzy. - Tolerate typos using Damerau-Levenshtein per word, stricter for short words. Allow small typos in long company numbers. - Each result returns why it matched (name, old name or number; exact or approximate). - Random text must return nothing, not weak guesses. Write Vitest tests using real CSV rows: "Sahyadria Helthcare" finds Sahyadriya Healthcare; "Everline Foods" finds Quillon Agro India by old name; "Udayan Healthcare" also returns Vasundhra Packaging Limited; "U41667KA1994PTC104110" returns that company first; "xqzptv" returns nothing. Run the tests and show me the results.
```

**Check:** all tests pass, and it didn’t weaken a test to make it pass.

#### Prompt 3: Interface

```text
Build the UI. Blue theme: primary #1D4ED8, dark navy #0F172A, light background #F8FAFC, white cards, subtle borders. Use one font (Inter), a consistent 8px spacing scale and a centred max width. - Simple header, short headline, large search box with clear button and clickable example searches. - Result cards: current name, old name ("Formerly ..."), company number with copy button, state, status badge (text plus colour), incorporation date (e.g. 22 Jul 2023), paid-up capital in ₹ lakh/crore, and a "why it matched" label. - Highlight matched text. - When names are identical, make the differences easy to scan. - Mobile first; no sideways scrolling at 320px.
```

#### Prompt 4: Filters and states

```text
Add state and status filters with counts, removable chips and "Clear all". Keep query and filters in the URL so a search can be shared and Back works. Design these states: first visit, loading, CSV failed (with retry), no matches, matches hidden by filters ("3 matches in other states - clear filter"), very long input, only spaces or symbols. Show a result count and load results 20 at a time. Debounce typing slightly.
```

**Check:** try every state yourself.

#### Prompt 5: Polish

```text
Review the page as a first-time user on a 360px phone and a 1440px laptop. Check alignment, spacing, type hierarchy, contrast, keyboard use, focus styles, screen reader labels and tap targets. List the problems first, then fix them. Add a page title, meta description and favicon. Add no new features.
```

#### Prompt 6: Audit and deploy

```text
Act as a strict reviewer of this project. Find bugs, wrong ranking, slow code and unused code. Show evidence for each and wait for my approval before fixing. Then run tests and the production build, and write a short README: how it works, decisions, trade-offs, limitations and how to deploy on Vercel.
```

Then push to a **public** GitHub repo, import it in Vercel, and open the live link in a private window and on your phone.

**After every prompt:** test it, commit, and note anything Copilot got wrong for your video. Export the Copilot chats and this one into `ai-chats` as Markdown.

Send me a screenshot after Prompt 3, and I’ll tell you exactly what to improve.

### Message 9 — Bavithra

> mention any changes to the structure, search behavior, UI, or risks. Leave blank if approving as proposed.

### Message 10 — Claude

This looks like Copilot asking you to approve its plan, but the plan itself didn’t come through. **Don’t leave it blank yet.** Paste the whole plan here (or a screenshot) and I’ll check it.

If you want to check it yourself first, look for these:

| Area | What the plan should say |
|---|---|
| Structure | Search logic is separate from the UI and has tests. No backend, login or extra pages. |
| Search | Exact number and name matches rank above fuzzy ones. Old-name matches are labelled. Nonsense returns nothing. |
| UI | Cards with identical names are easy to tell apart. It works on a 320px phone. |
| Risks | It mentions duplicate names, weak fuzzy matches, very long input and the CSV failing to load. |

If something is missing, type only the lines that apply, in your own words:

```text
Before coding, please update the plan: - Keep search logic in pure functions, separate from UI, with tests. - Rank exact number, then exact current name, then exact old name, then partial and fuzzy. - Show why each result matched. - For identical names, show number, state, status and incorporation date clearly. - Plan the empty, loading, error, no-match and very long input states. - No backend or extra features. Show me the updated plan first.
```

Asking for changes to a real gap is also good evidence of how you steer the AI.

### Message 11 — Bavithra

> Plan approval
>
> Do you approve this updated plan for me to implement, including the 200-character query limit, or would you like any adjustments?
>
> If revising, specify changes; otherwise leave blank.

### Message 12 — Claude

**The 200-character limit is fine**, as long as the page doesn’t silently cut the text. The brief specifically checks very long input, so it should tell the user what happened.

I still haven’t seen the plan itself, so I can’t say the rest is OK. Paste it here, or approve it yourself if it covers the four rows in my table above.

If you only want to fix the limit, type this in your own words:

```text
The 200-character limit is OK, but don't truncate silently. Show a short message that only the first 200 characters are searched, keep the layout from breaking, and add a test for a very long input. Also make sure a company number or name pasted with extra text around it still gets a sensible result or a clear "try this" suggestion.
```

If you’re happy with everything, leave the box blank. Once it’s built, check that `npm run dev` runs and the tests pass, then send me a screenshot.

### Message 13 — Bavithra

> Plan update: For inputs longer than 200 characters, search only the first 200 and show a short, visible message such as “Only the first 200 characters are searched.” The message will wrap or occupy a reserved inline space so it doesn’t break the responsive layout; input will not be silently truncated.
>
> For pasted text with a company name or number surrounded by other text, search will also look for recognizable company-name/number text within the searched portion, while preserving the agreed ranking and explaining that it was found within the query. If it can’t identify a useful match, the no-match guidance will suggest trying just the company name or company number.
>
> The tests will cover a very long query (including the message and first-200-character behavior) and names/numbers embedded in surrounding pasted text, including a clear suggestion when that text yields no useful match. No code has been written.
>
> Does this finalize the plan so I can begin implementation?
>
> Optional. If revising further, say what should change; otherwise leave blank.

### Message 14 — Claude

**Yes, leave it blank and let it start.** This update covers the long-input handling well.

The one thing to watch is finding names inside pasted text. It’s more complex and could produce false matches. After it’s built, try these:

| Type this | Expected |
|---|---|
| `please check U41667KA1994PTC104110 for me` | That company comes first. |
| `our vendor Everline Foods sent an invoice` | Finds Quillon Agro India by its old name. |
| `the quick brown fox jumps over the lazy dog` | No matches, with a suggestion. |
| A long paragraph over 200 characters | The message appears and the layout stays intact. |

If any fails, tell Copilot exactly what you typed, what you expected and what happened. Take a screenshot too, as it could be your “what the AI got wrong” example for the video.

Also check that `npm run dev` opens the page and the tests pass, then commit before moving to the next prompt.

### Message 15 — Bavithra

> i hv got this output for prompt 1 but i'm not comfortable with the font style and webstie looks a very basic ui i need advanced UI website with color combination B3CFE5 ,4A7FA7,off white with neon borders when arrows goes on boxes, so pls cahnges the UI first then will move to prompt 2
>
> [Uploaded screenshot/file; Claude share says files are hidden.]

### Message 16 — Claude

This is a normal start, and it’s quick to restyle. I also spotted some things to fix:

- **Filters:** they show “Kerala” and “Strike Off” before any search. Unless you picked these, the defaults should be “All states” and “All statuses”.
- **Alignment:** the header is wider than the content, and both sit left of centre.
- **Spacing:** there’s a big gap between the search box and the filters.

Paste this into Copilot, after changing anything you don’t like:

```text
The current UI looks too basic. Redesign only the visual design and layout. Don't change the search logic or add features. Style: a premium, modern company-data product that CAs and lawyers would trust. Colours: #B3CFE5 (soft blue), #4A7FA7 (primary), #F6F8FA (off-white page), white cards, #0A1931 for text. Use a darker #2F5F85 for buttons and small blue text so it stays readable. Define these as theme tokens. Font: Plus Jakarta Sans, with a clear scale for headline, body and labels. Check that ₹ displays properly. Layout: - Header and content share the same max width and are centred. - Hero with a soft gradient from #B3CFE5 to off-white and a subtle background pattern. - Search box and filters in one raised panel, with the search box as the focal point and less space between them. - Clickable example searches below the search box. - Polished first-visit panel showing what can be searched: current name, former name, company number. - A simple footer saying the data is made up. Neon effect: on hover and keyboard focus, the search panel, inputs, dropdowns and cards get a thin glowing #4A7FA7 border with a soft #B3CFE5 glow and a smooth 200ms transition. Keep it elegant, not flashy. Respect reduced motion. Defaults: "All states" and "All statuses" on a fresh visit. Make it work from 320px to 1440px with no sideways scrolling. Then list what you changed.
```

I kept the glow soft because a strong neon effect can look like a gaming site.

After it runs, **send me two screenshots**: the laptop view and a phone view (press F12 in Chrome, then click the phone icon). Commit once you’re happy, then move to Prompt 2. If search is already working, run Prompt 2 anyway as a check, so the tests and ranking are in place.

### Message 17 — Bavithra

> we hv already done with ui rihgt do i hv to give tis promtp Build the UI. Blue theme: primary #1D4ED8, dark navy #0F172A, light background #F8FAFC, white cards, subtle borders. Use one font (Inter), a consistent 8px spacing scale and a centred max width. - Simple header, short headline, large search box with clear button and clickable example searches. - Result cards: current name, old name ("Formerly ..."), company number with copy button, state, status badge (text plus colour), incorporation date (e.g. 22 Jul 2023), paid-up capital in ₹ lakh/crore, and a "why it matched" label. - Highlight matched text. - When names are identical, make the differences easy to scan. - Mobile first; no sideways scrolling at 320px. but i hv given prompt 2 to build is that okay

### Message 18 — Claude

**Yes, giving Prompt 2 is fine.** It builds the search logic, which is separate from the design. Let it finish and check that the tests pass.

The UI isn’t finished, though. You’ve styled the page, but you still need **result cards**. Don’t paste the old Prompt 3, because its colours and font would undo your new design. After Prompt 2, use this instead:

```text
Connect the search logic in src/search to the UI and build the results. Keep the current colours, font, layout and neon hover effect. Don't redesign what's already there or change the ranking. - Search box has a clear button. - Result cards show: current name, old name ("Formerly ..."), company number with a copy button, state, status badge (text plus colour), incorporation date (e.g. 22 Jul 2023), paid-up capital in ₹ lakh/crore, and why it matched. - Highlight the matched text. - When names are identical, make state, status, date and number easy to compare. - State and status filters work with the results. - Mobile first, with no sideways scrolling at 320px.
```

Then try `Sahyadriya Healthcare`, `Everline Foods` and `U41667KA1994PTC104110`, and **send me a screenshot of the results**. After that comes Prompt 4 (filters and empty states).

### Message 19 — Bavithra

> Strict review findings (no files changed; I have not run tests/build yet):
>
> 1. **P2 — Fuzzy/all-word matching can reuse the same company word.** In `searchCompanies.ts` every query word is checked independently with `candidate.coreWords.includes(word)`, and fuzzy matching does the same via `bestWordDistance`. A query such as `Manthan Manthan` can therefore qualify as an all-words match against a company with only one `Manthan` token; repeated typo tokens can similarly pass fuzzy matching. This can return a false positive at a stronger rank than fuzzy.
> 2. **P2 — Search work is repeated for one query.** With a query and both filters active, `App.tsx` computes unfiltered matches, line 171 computes filtered matches, and lines 191–198 each scan again to explain hidden results. Each scan rebuilds name candidates and may allocate Damerau–Levenshtein matrices per token comparison (`searchCompanies.ts`). This is four full scans for 600 records on a fuzzy query; likely avoidable, though the current dataset is small.
> 3. **P3 — CSV date validation checks shape, not calendar validity.** `loadCompanies.ts` accepts any `YYYY-MM-DD`, including impossible dates such as `2024-02-31`. `CompanyCard.tsx` later detects invalid dates and displays the raw string, so bad data can appear as a company fact instead of failing validation. The current CSV does not appear to trigger this.
> 4. **P3 — Unused focus rule.** `index.css` styles `.company-card:focus-visible`, but `CompanyCard.tsx` renders the article without `tabIndex`; the only focusable child is the copy button, so this selector cannot apply to the card.
>
> The existing tests cover pure search and URL serialization, but don’t exercise actual browser history/back behavior or these UI states. Select which findings you approve me to address.
>
> Select only the findings you approve fixing. Leave empty to keep this as review-only.
> R1: Prevent token reuse false positives
> R2: Reduce repeated search scans
> R3: Validate real calendar dates
> R4: Remove unused focus selector
> 5 Enter custom answer
> 1
> 2
> 3
> 4

### Message 20 — Claude

**Select all four.**

R1 matters most because it affects search results. R2 is less urgent with 600 rows, but safe if the tests still pass.

If you use the custom answer box, type something like this in your own words:

```text
Fix R1, R2, R3 and R4. For R1, add a test showing that "Manthan Manthan" doesn't match a company with only one "Manthan". For R2, keep it simple and don't change ranking or results. Don't change the UI design. Then run all tests and the production build, show me the real output, and write the README.
```

**R1 is a great example for your video:** a repeated word could count twice and lift a wrong result. Try `Manthan Manthan` before and after the fix, and take screenshots. It was found by the review you asked for, so describe it that way.

**After it finishes, check these yourself,** since its tests don’t cover browser behaviour:

- Search, change a filter, then press the browser’s **Back** button.
- Copy the URL into a new tab. The same results should appear.
- Click the copy button and paste the number.
- Try `Sahyadria Helthcare`, `Everline Foods` and `xqzptv`.
- Check the phone view.

Then **send me laptop and phone screenshots with search results showing** before you deploy. There’s still time to polish, and your deadline is Thursday night.

### Message 21 — Bavithra

> Then test/build and write README
>
> After addressing the selected findings, run tests and the production build, then create the requested README. yes/no/custom ans

### Message 22 — Claude

Choose **Yes**.

Then check that it shows the real results: all tests passing and the build succeeding. If anything fails, paste the error here.

### Message 23 — Bavithra

> everything done perfectly except the UI this looks very basic i need to improve it more advanced animation UI and make something looks unique UI add any background animation ui coz we hv more white space as blank in background like if cursor moves in background it should make some animation
>
> [Uploaded screenshot/file; Claude share says files are hidden.]

### Message 24 — Claude

The layout is much better already. What’s missing is depth and movement, so I’d add one signature effect: a **“company network” background**, where dots drift and link to each other near the cursor. It suits company records better than random animation.

The screenshot also shows a few things to fix:

- The search panel is narrower than the hero, so the edges don’t line up.
- Much of the small text is hard to read.
- The “Search” button looks disabled.
- “Trusted company records” is a risky claim for made-up data.

Paste this into Copilot:

```text
Keep the search logic, colours and font. Upgrade the visual design only. 1. Add a full-page canvas background called a "company network": soft #4A7FA7 and #B3CFE5 dots drifting slowly, with thin lines between nearby dots. Near the cursor, dots gently move towards it and their lines brighten. 2. It must stay behind all content, never block clicks or reduce text readability. 3. Performance: use requestAnimationFrame, no new library, fewer dots on phones, pause when the tab is hidden, clean up on unmount. With reduced motion, show a still version. 4. Add a soft spotlight that follows the cursor inside cards, a gentle lift on hover, and a short staggered fade-in for results. 5. Align the hero, search panel and results to the same width. 6. Body text at least 14px and labels at least 12px. 7. Make the Search button clearly active, or remove it if search runs while typing. 8. Replace "trusted company records" with "company records" and keep the note that the data is made up. Run tests and build, then list what changed.
```

**After it runs, check:**

- Typing stays smooth while the background moves.
- You can still click every filter and button.
- It looks calm on your phone.

**Stop adding effects after this.** Design is 10 points, while AI steering is 35 and functionality is 20. Next, send me a screenshot **with search results showing** (try `Sahyadriya Healthcare`). That’s the screen they’ll judge most, and I haven’t seen it yet.

### Message 25 — Bavithra

> FileSure Company Search — Project Overview
>
> ## What it is
>
> FileSure is a responsive, browser-based company directory for CAs, lawyers, and business owners. It helps users find a company by its current name, former name, or company number, then compare matching records.
>
> The current directory contains 600 made-up demonstration records. This is not a live company registry.
>
> ## Main features
>
> ### Search
>
> - Searches current names, former names, and company numbers.
> - Ignores differences in case, punctuation, and spacing, and recognizes common variations such as “Pvt”/“Private” and “Ltd”/“Limited.”
> - Supports spelling mistakes in company names and small typos in long company numbers.
> - Ranks exact company-number, current-name, and former-name matches ahead of prefixes, all-word matches, and fuzzy matches.
> - Explains why each result matched and highlights the matched text.
>
> ### Results and filters
>
> - Result cards show the current name, former name when available, company number with a copy control, state, status, incorporation date, and paid-up capital.
> - State and status filters show counts. Active filters can be removed individually or cleared together.
> - Search query and filters are kept in the URL, so searches can be shared and Back/Forward restores previous state.
> - Results load 20 at a time; typing is slightly debounced.
> - Includes clear guidance for no matches, invalid input, results hidden by filters, and CSV load failures.
>
> ### Visual and accessibility features
>
> - Uses FileSure’s logo and navy navigation, with a blue-and-off-white page theme and Plus Jakarta Sans.
> - Aligns the hero, search panel, and results; adapts to phone and desktop layouts.
> - Has a decorative company-network background with drifting dots and connecting lines. It responds smoothly to the cursor, uses fewer dots on phones, pauses when the tab is hidden, and becomes still for reduced-motion preferences.
> - Cards have cursor-following spotlights, gentle hover lift, and staggered result entrances.
> - Includes keyboard focus styles, labels, screen-reader status announcements, and a skip link.
> - The footer states that the company records are made up.
>
> ## Technology and structure
>
> - **React + TypeScript** for the interface and application logic.
> - **Vite** for development and production builds.
> - **Tailwind CSS** is installed; the current visual system is primarily defined in `index.css` using theme tokens and component styles.
> - **Papa Parse** reads the CSV.
> - **Vitest** tests the search, URL-state, and data-loading behavior.
> - There is **no backend**: the browser fetches the public CSV and searches it locally.
>
> Key areas:
>
> - `App.tsx` — page composition, URL state, filters, and result presentation.
> - `search/` — pure search and URL-state functions.
> - `loadCompanies.ts` — CSV loading and validation.
> - `CompanyCard.tsx` — company result cards.
> - `CompanyNetworkCanvas.tsx` — animated background.
> - `public/companies.csv` — demonstration dataset.
> - `README.md` — local usage, decisions, limitations, and Vercel deployment notes.
>
> ## Running and deploying
>
> ```sh
> npm install
> npm run dev
> npm test
> npm run build
> ```
>
> The production build is written to `dist/`. For Vercel, use `npm run build` and `dist` as the output directory; no environment variables or backend services are required.
>
> ## Limitations
>
> The CSV is public and downloaded to the browser, so this design is not suitable for confidential records or a very large directory. Approximate matching can return imperfect candidates, which is why results include match explanations. Updating the directory requires replacing the CSV.
>
> **Latest validation:** all 18 tests passed and the production build succeeded.
>
> hv we completed this project end to end? beyond the submission part is every functionality completed? what they hv assigned me to do so

### Message 26 — Claude

**On paper, yes: all four requirements and the hosting step’s prep are covered. In practice it isn’t confirmed**, because this is Copilot’s summary and I haven’t seen your search results. Also, the page isn’t online yet.

| What they asked | Built? | Still to check |
|---|---|---|
| Name, old name, number, with spelling mistakes | Yes | Try real searches |
| Tell similar companies apart | Yes | See the cards |
| Filter by state and status | Yes | Combine both |
| Clear “no match” and next steps | Yes | Try nonsense |
| Empty, wrong or very long input | Yes | Paste a long paragraph |
| Phone and laptop | Claimed | Test on your own phone |
| Put online | No | Deploy |

**Test these now (about 15 minutes):**

- `Sahyadria Helthcare`
- `Everline Foods`
- `Udayan Healthcare`
- `U41667KA1994PTC104110`
- The same number with one digit wrong
- `manthan logistics pvt ltd`, then filter by Rajasthan
- `xqzptv`, then only `@@@`
- A very long paragraph
- Search, filter, press Back

**Then finish the submission:**

- Deploy on Vercel and open the link in a private window
- Push all code to a **public** GitHub repo
- Export the Copilot chats and this chat as Markdown into `ai-chats`, and check your messages appear in full
- Record the video, about 5 minutes, without a script
- Submit by Thursday, ideally in the afternoon

**Send me screenshots of searches 1 and 6** (laptop and phone). Once you deploy, send the live link too. After that we can practise explaining how a search goes from typing to result, which you’ll need for the video.

### Message 27 — Bavithra

> i hv one doubt after copying that key what to do with that company number

### Message 28 — Claude

The copy button is for **the person using your site**. A CA or lawyer might paste the number into a report, email, invoice check or filing form. It’s the one detail that separates companies with the same name.

**To test it**, click copy, clear the search box, paste with Ctrl+V and search. That exact company should come first. Also check that the button shows feedback such as “Copied”.

These companies are made up, so you won’t find the numbers on real government sites.

You don’t need to add anything else. In your video you could say: “Several companies share a name, so users can copy the unique number and be sure they have the right one.”
