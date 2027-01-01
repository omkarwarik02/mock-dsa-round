# Mock DSA Round

A timed mock interview that runs on your own computer: two problems, 30 minutes each, one hour in total.

## Start

Double-click `start.bat`, or run `npm start`. It opens http://localhost:4545. There is nothing to install besides Node.js.

- JavaScript always works. Python and Java appear when they are installed.
- The editor loads from the internet. Offline, a plain text editor is used instead.
- Pause stops both clocks and hides the questions. You can resume later, even after closing the page. Abort deletes the round; End round saves it and shows the solutions.
- Shortcuts: `Ctrl + '` runs your testcases, `Ctrl + Enter` submits.

## Learning

- **Patterns:** a lesson for each of the 29 patterns, with signals, steps, mistakes and code in Java, Python and JavaScript.
- **Questions:** several ways to solve each of the 218 questions, with their cost. The 38 most asked questions and the lesson examples have code in Java; most others are in JavaScript only.
- **Complexity:** a lecture on time and space complexity with a calculator and a quiz.

In a round, "How to solve" opens the guide for the current question. The clock keeps running, and the result notes that you opened it.

## Choosing questions

The bank has 218 questions: 65 easy, 132 medium and 21 hard, in 29 patterns and 17 topics.

- **Patterns and topics:** select as many as you like. A question fits if it has any of them. With none selected, questions come from the whole bank.
- **Difficulty:** easy and medium are on at the start. Turn on hard when you want it.
- **Question list:** all questions, most asked to freshers, NeetCode 150, or Blind 75.

Each round takes two questions, the easier one first. Questions you have not seen come first, and then those you saw longest ago. Your history and selection are stored in the browser.

## Where the questions come from

- "Most asked to freshers" contains questions named in at least two of five public lists for fresher and intern interviews at startups, mid-size and service companies:
  [Weekday](https://www.weekday.works/post/dsa-interview-questions),
  [Internshala on Zoho](https://internshala.com/blog/zoho-coding-questions-and-answers/),
  [Jobrise on Freshworks](https://jobrise.io/en/blog/freshworks-interview-questions-2026/),
  [Jobsnet](https://jobsnet.in/blog/top-50-coding-interview-questions-freshers/),
  [PlacementPreparation](https://www.placementpreparation.io/blog/dsa-interview-questions-for-freshers/).
  These lists are self-reported, so treat them as a guide, not as a guarantee.
- NeetCode 150 and Blind 75 follow [NeetCode's published data](https://github.com/neetcode-gh/leetcode/blob/main/.problemSiteData.json). Clone Graph (133) and Copy List with Random Pointer (138) are missing, because the judge does not support their node types. NeetCode 150 therefore shows 148 and Blind 75 shows 74.

The problem statements are written for this app. Use the LeetCode link after a round to see the original.

## Online

`Dockerfile` and `render.yaml` run the app on [Render](https://render.com) with Java, Python and JavaScript behind one password.

1. In Render, choose New, then Blueprint, and connect this repository.
2. Enter a long, random `APP_PASSWORD` (at least 12 characters) that you use nowhere else.

To change the password, edit `APP_PASSWORD` in the service's environment settings. This ends every login.

- Anyone with the password can run programs on that server, including programs that use its internet connection. Share it only with people you trust.
- Submitted code runs one at a time, as a separate user without access to the password, and with less memory than on your own computer.
- Rounds and history stay in each browser. They do not move from localhost to the online version.
- Elsewhere, set `APP_HOST` to the public host name and use HTTPS. To try it locally:
  `docker build -t mock-dsa-round .`, then
  `docker run --rm -p 127.0.0.1:8080:10000 -e PORT=10000 -e APP_HOST=localhost:8080 -e APP_PASSWORD=... mock-dsa-round`

## Files


- `problems.js`: joins the question files and holds the lists of patterns, topics and most asked questions.
- `bank/`: the questions with their testcases and reference solutions. To add one, copy an entry; `bank/util.js` explains the short form.
- `learn/`: the pattern lessons and the approaches for each question.
- `judge.js`: runs code and compares results.
- `languages.js`: starter code and test harnesses for JavaScript, Python and Java.
- `nodes.js`: linked lists and trees.
- `server.js`: local web server.
- `login.js`, `public/login.html`: the login of the online version.
- `public/`: the interface. The time limit is `LIMIT` in `app.js`.
- `test.js`, `test-solutions.js`: check every question in every language. Run with `npm test`; the first lines of `test.js` show how to run a part.

On your own computer, your code runs directly and without a sandbox, so only run code you trust.
