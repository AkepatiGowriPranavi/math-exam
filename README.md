# Mathematics Exam

A lightweight timed math exam built with plain HTML, CSS, and vanilla JavaScript. No build step, framework, or external dependency is required.

## Run locally

Open `index.html` in a modern browser. To serve it over HTTP instead, run a simple static server from this folder, such as Python's `python -m http.server 8000`, then visit `http://localhost:8000`.

## Edit the exam

Edit `questions.js`; the page structure and exam logic do not need to change for regular question edits. The file defines the `EXAM` constant with:

- `title`: exam heading and browser tab title.
- `durationMinutes`: time limit in minutes.
- `questions`: an array of question objects. Each question needs a unique `id`, `type` (`"number"` or `"mcq"`), `text`, `marks`, `answer`, and `explanation`.

For a number question, set `answer` to a number. For a multiple-choice question, add an `options` array and set `answer` to the zero-based index of the correct option. Keep the question `type` and answer format consistent with the examples in `questions.js`.

## Deploy with GitHub Pages

1. Add these files to the root of a GitHub repository and push them to GitHub.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the branch containing the files and the `/ (root)` folder, then save.
5. Wait for the Pages deployment to finish and open the URL shown in the Pages settings.

The site is static and can also be hosted by any service that serves HTML, CSS, and JavaScript files.
