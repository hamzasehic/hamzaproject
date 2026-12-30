# AI Usage Log

## Milestone 1 – Initial Setup, Static Frontend and Database Planning

### AI Tool Used
ChatGPT

### AI Assistance

During Milestone 1, I used ChatGPT as a support tool for:

- organizing the project folder structure
- getting suggestions for HTML and CSS structure
- improving responsive design
- helping with small JavaScript problems
- explaining some parts of the project requirements
- getting suggestions for the database entities and their relationships

### Important Prompts

Some of the prompts I used included:

- "Help me organize the folder structure for this web application."
- "How can I make this page responsive?"
- "Why is this JavaScript code not working?"
- "Suggest suitable database entities for my project."

### AI Mistakes

#### 1. Incorrect HTML class name

AI suggested a CSS rule using a class name that did not match the class name used in my HTML.

I noticed the problem because the CSS styling was not being applied to the element. I compared the HTML and CSS class names and changed the CSS selector to match the correct class name.

#### 2. Incorrect JavaScript event

AI suggested adding a click event to an element that was not the correct button. When I tested the page, clicking the button did not produce the expected result. I checked the HTML and changed the event listener to the correct button.


## Milestone 2

### Tools used
- Claude (chat): schema design, SQL script,explanations.

### AI mistakes
1. **Wrong advice about Apache.** The AI said Apache was not needed for now, but
   phpMyAdmin runs on Apache, so the page did not open until Apache was started.
2. **Config format.** The AI first proposed config.php as a returned array, then
   switched to a Config class after comparing with the professor's example
   repository (it also allows environment variables for deployment).

### What I did myself
- (e.g. chose column types and ON DELETE rules, ran the SQL in phpMyAdmin,
  tested DAOs, fixed errors, wrote the test accounts.)


## Milestone 3

### Tools used
- Claude (chat): service layer, external API service, OpenAPI documentation.

### AI mistakes
1. **Sample data with fixed dates.** The AI wrote the sample classes with fixed dates (early November).
   A few days later they were in the past, so `getUpcoming` returned an empty list and the
   "class must be in the future" rules could not be tested. I noticed it in the DAO test output.
   The data was rewritten with dates relative to the current date (CURDATE()).
2. **Missing requirement in the Composer instructions.** The AI told me to run `composer require`
   but did not mention that PHP needs the zip extension. The command failed ("zip extension and
   unzip/7z are both missing"); I enabled `extension=zip` in php.ini and it worked.

### What I did myself
- Registered at API Ninjas, got the key and tested the external API, including a wrong key and no network.
- Tested every route with docs/api.http and fixed my own mistakes (a route file that was not
  created, routes required after Flight::start(), starting the server from the wrong folder).
- Checked the business rules by trying to break them (full class, duplicate booking, deleting a bought plan).

## Milestone 4

### Tools used
- Claude (chat): authentication with JWT, middleware, CORS, logging, frontend services and controllers, documentation, debugging.

### AI mistakes
1. **Incomplete script list.** The AI gave me only my own script tags for index.html. I replaced the whole block with it,
   so jQuery, Toastr, Bootstrap and spapp disappeared and the console showed "Uncaught Error" in every file.
   I found it through the console and restored the full list (libraries first, my files after, app.js last).
2. **Sample password hashes.** The hashes in the sample data did not match the test password for one account,
   so that login returned 401 while the other worked. I found it with a script that verifies the passwords and fixed the hash.
3. **Partial HTML snippets.** The AI sent the sidebar changes in pieces. The old items stayed, so "Users" appeared twice and
   members could see it. I noticed it in the browser and replaced the whole nav with one version.

### What I did myself
- Tested every endpoint with docs/api.http for both roles and for the error cases (401, 403, 400).
- Debugged CORS and file:// problems (the page must be opened through a web server).
- Decided what each role may do and checked that "member" cannot do admin actions even through the browser console.
- (Add anything else you decided or changed.)

## Milestone 5: Frontend MVC, Validations, and Deployment

### AI Tools Used and For What
- **Claude:** Deployment planning for shared PHP hosting (InfinityFree), notes on free-hosting limitations (JavaScript + cookie check, lack of SSH/Composer), database import script preparation, `backend/.htaccess` security rules, and PowerShell deployment packaging commands.
- **Gemini:** Step-by-step walkthrough for InfinityFree setup, phpMyAdmin import verification, local `deploy/` preparation and `composer install --no-dev`, production `config.php` configuration, troubleshooting Windows Smart App Control blocking FileZilla (switching to WinSCP), Swagger UI browser testing, `README.md` deployment section, and drafting/updating `AGENTS.md` and `docs/AI_LOG.md`.
- **[Optional — Frontend MVC & Validations]:** [If you used AI for refactoring frontend services/controllers/views or adding client/server validations, briefly state which tool and files; otherwise delete this line.]

### Most Important Prompts
1. `"I'll send you the steps Claude gave me for Milestone 5 deployment (InfinityFree, database setup, deploy folder, config.php, .htaccess). Walk me through them step by step for my domain gymhub.site.je."`
2. `"Smart App Control is shutting down FileZilla — what should I use instead?"`
3. `"Is sql303.infinityfree.com my FTP hostname for WinSCP login?"` *(clarified MySQL host vs. FTP host `ftpupload.net`)*
4. `"How do I test Swagger UI in the browser on the hosted version?"`
5. `"Here is the full project requirements document — check whether I need AI_LOG.md and AGENTS.md for Milestone 5 and help me draft them in English."`
6. `[Optional: Add 1 short prompt if you used AI for MVC refactoring or form validations.]`

### Cases Where AI Was Wrong or Produced Poor Output (at least 2)

1. **Concatenated single-line `.htaccess` rules (Claude)**
   - **What was wrong:** In the deployment steps provided by Claude, all Apache directives and comments for `backend/.htaccess` were collapsed onto a single line (e.g., `RewriteEngine OnRewriteBase /api/# Apache...`). On Apache/InfinityFree, this breaks the syntax and would cause a `500 Internal Server Error` instead of routing requests and blocking internal directories.
   - **How I noticed it:** Caught during review before building the `deploy/` folder and uploading to the server.
   - **How I fixed it:** Separated every directive and comment onto its own line in `backend/.htaccess`, committed the corrected file to Git, packaged it into `deploy/api/`, and verified that direct browser requests to `/api/config/config.php`, `/api/vendor/autoload.php`, and `/api/logs/` are blocked (`403 Forbidden`).

2. **Incorrectly stating that `AI_LOG.md` was not required for Milestone 5 (Gemini)**
   - **What was wrong:** When asked whether an AI log was needed for Milestone 5, Gemini initially answered that it was not mentioned in the Milestone 5 summary and treated it as optional (suggesting only a short section inside `README.md`).
   - **How I noticed it:** Cross-checked the full project requirements document, which explicitly states that both `AGENTS.md` and `docs/AI_LOG.md` must be updated in *every* milestone, with a `-0.25` point penalty if missing or not updated.
   - **How I fixed it:** Created/updated `AGENTS.md` in the repository root and added this complete Milestone 5 section to `docs/AI_LOG.md` before opening the pull request.

3. **Suboptimal deployment step ordering and FileZilla installation issue (Claude & Gemini)**
   - **What was wrong:** Claude placed the `backend/.htaccess` update *after* creating the `deploy/` folder, requiring redundant copying. Additionally, both guides recommended FileZilla Client without accounting for Windows 11 Smart App Control blocking it.
   - **How I noticed it:** While preparing the upload step on Windows 11, Smart App Control blocked FileZilla from launching.
   - **How I fixed it:** Updated `backend/.htaccess` before running the `deploy/` build script, and switched to WinSCP with hidden files enabled to upload `deploy/` contents cleanly into `/htdocs`.