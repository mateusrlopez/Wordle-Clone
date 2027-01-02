# Architecture

How the system meets the [requirements](requirements.md). The reasons for choices with real alternatives are in the [ADRs](adr/).

**Approved:** 2026-12-31, by the user

## Overview

One Next.js application on the free plan of Vercel, without a database, accounts or cookies.

- **Pages:** `/`, `/pt` and `/en` are built once, are the same for everyone and come from the CDN.
- **Server:** two functions. One tells the day, the other marks a guess. They keep nothing between calls.
- **Browser:** keeps the game, the statistics and the language in local storage, and has the list of accepted words of the language in use.
- **Outside systems:** Vercel, which runs it, and GitHub, which runs the checks and the hourly test. The page makes no request to any other site.

Only Next.js and React reach the browser. Any other library there, or a new tool, is a decision of the user.

| Use | Tool |
|---|---|
| Page and server | Next.js 16, React 19, CSS Modules, Node 26 |
| Language | TypeScript 6.0, because the rules of Next.js for ESLint do not accept 7 |
| Code | Prettier, and ESLint with the rules of Next.js, `typescript-eslint`, `eslint-plugin-boundaries` for the modules and `eslint-plugin-sonarjs` for code smells. jscpd for repeated code |
| Tests | Vitest, Playwright, axe, and Stryker only for the rules of the game |

## Modules

The code is divided by domain, in `src/`. Inside a domain, files are grouped by what they are:

| Folder | Holds | Must not | Another domain can use it |
|---|---|---|---|
| `model/` | Rules, as pure functions, and their types | Use React, the browser, the network, the clock or the environment. It receives them as values | Yes |
| `components/` | What is drawn, with its styles | Call the network or the storage | Yes |
| `hooks/` | State of the page, and the contact with the browser | Hold a rule | Only those of `storage/` and `shared/` |
| `data/` | The list of accepted words. Only in `words/` | Hold code, or tell which words are answers | Yes |
| `server/` | What runs only on the server, with the answers and their order | Reach the browser: it is marked as server code. ESLint rejects imports outside the permitted callers, and the build rejects imports from client code | Only the functions of `app/` |

| Domain | Responsible for | May use |
|---|---|---|
| `app/` | Routes of Next.js and the two functions of the server. It has the folders that Next.js asks for. Only connects, without rules | `play/`, `daily/`, `contract/`, `i18n/`, `shared/` |
| `play/` | The page in use: opening, sending a guess, change of day, language, messages, focus | All, except `daily/` and `app/` |
| `daily/` | The day, the order of the answers and the reply to a guess. Only `model/` and `server/` | `game/`, `words/`, `contract/`, `i18n/`, `shared/` |
| `game/` | How a guess is marked, the state of a game, board, keyboard and result | `words/`, `i18n/`, `shared/` |
| `words/` | The accepted words, the letter without accent, looking up a word | `i18n/` |
| `stats/` | Counting a finished game, the streak, the window of statistics | `i18n/`, `shared/` |
| `share/` | The text to share, copying, the window of when it fails | `game/`, `i18n/`, `shared/` |
| `help/` | The window of help | `game/`, `i18n/`, `shared/` |
| `storage/` | Reading, checking and writing the saved data | `game/`, `stats/`, `i18n/`, `shared/` |
| `contract/` | Types and checks of what the page and the server send each other | `game/`, `i18n/`, `shared/` |
| `i18n/` | The languages and all the texts | None |
| `shared/` | Window, button, icons, focus, colors, measures, and the calculation of days | None |

ESLint refuses every use out of these two tables, and a file out of a known folder.

## Contract

Both functions reply in JSON that no one keeps (`no-store`). A day is its date in UTC, such as `2026-12-31`.

**`GET /api/day`** replies `{ day, msToNextDay }`.

**`POST /api/guess`** receives `{ language, day, attempt, word }`, with the word of 5 letters without accents and the attempt from 1 to 6. It replies one of these:

| `result` | When | Also has |
|---|---|---|
| `marked` | The word is accepted | `marks`, `word` in its common spelling, and `answer` in its own spelling when the word is right or the attempt is the sixth |
| `unknown-word` | The word is not accepted | |
| `new-day` | `day` is not the current one. It is checked before the word | `day` and `msToNextDay` |

Anything out of this format, or above 1 KB, gets the status 400 and is not evaluated. Fields with other names are ignored. Any status other than 200, including the one of the limit of calls, is treated by the page as no reply.

A page can be older than the server, when a new version is published during a game. So a change in this contract keeps accepting the previous form for one more version.

## Main flows

### Opening

1. The CDN delivers the page with the board empty and the keys not working.
2. `/` shows a component of `play/` that only chooses the address: the saved language, or Portuguese if the first preferred language of the browser is Portuguese, or English. Without JavaScript it shows a link to each one.
3. `play/` reads the saved data, saves the language of the address and asks for the day.
4. When the day arrives, the saved game of that day enters, or an empty one, and the keys work. Without a reply in 10 seconds, or with an error, the screen of the game that did not open appears.
5. After that, the page downloads the list of words of its language. The page of the other language is not requested before the player asks for it.

### Guess

1. With fewer than 5 letters, the page refuses it.
2. With the list present, the page looks up the word and refuses it at once if it is not there. It goes on, and the server answers, when the list is missing or when the day changed since the page was opened, because the list may be of an earlier version.
3. The page reads the saved game again. If it is not the one on the screen, because of another tab, it shows the saved one and does not send the guess.
4. The page sends the guess and waits up to 10 seconds. It never sends again by itself.
5. The server checks the day, looks up the word and marks it.
6. The page reads the saved game once more. If it is still the one of step 3, the page writes the guess, and the statistics if the game ended, in a single operation. If another tab changed it meanwhile, the page drops the reply and shows the saved game. Two tabs that write in the same instant can still lose one guess, which is accepted.
7. Only then it starts the reveal, so closing the page in the middle loses nothing. Until the reveal ends, the window of statistics shows the numbers from before the guess.

A reply that arrives after the 10 seconds, or for a day or language that is no longer on the screen, is ignored. Sending again uses one attempt only, because an attempt exists only once the page writes it.

### Change of day

- The countdown uses `msToNextDay` and the time passed since then. Some devices stop counting this time while they sleep. So each second the page compares it with the time passed in the clock of the device, and asks for the day again if they differ by more than 1 minute, or when it comes back after 1 minute or more hidden. The clock of the device serves only for this.
- If the reply brings a new day, a finished game shows the button to play, and an unfinished one changes nothing until the next guess.
- At zero, the page asks for the day, and again every 30 seconds while it gets no new day. It stops while the page is hidden.
- A guess of an earlier day gets `new-day`, and the page shows the saved game of the new day, if another tab has one, or an empty one. Whenever a board of an earlier day gives place to another, the message of the new word appears.

## Answers

The repository is public, so it has the lists and the rule, but not the order.

- Each language has its own list of answers and its own order. One secret serves both.
- Each answer gets a code: HMAC-SHA-256, with the secret as key, of the language, a line break and the word without accents. The secret is 32 random bytes, written as 64 hexadecimal digits.
- The order is the list sorted by this code. The position is the number of the day, counted from 1970-01-01 in UTC, and after the last answer the same order starts again. So no answer repeats before all were used.
- A change of the list or of the secret gives another order at once: the answer of the current day can change, and a recent one can come back. Accepted by the user on 2027-01-01, in place of keeping each earlier list and secret.
- Every answer is in the accepted list, and CI checks it. Without this, the page would refuse the word of the day.
- The build on Vercel fails if the secret is missing or is not in this form.

Words are compared without accents and cedilla. Each group of spellings has one common spelling in the accepted list. An answer can have another one, which goes to the page only at the end, in the sentence of the result. The board keeps the common one.

The accepted list is a single one, in alphabetical order, with only the common spellings, already chosen in the lists that are reused. The page downloads it as a separate file of the build, whose name changes with its content, so the browser keeps it. The server uses the list of its own version. Nothing in it tells which words can be answers, although the repository shows them.

## Saved data

One entry of local storage for each language, with the game and the statistics, and another for the last language.

| Data | Content |
|---|---|
| Version | Number of the format |
| Game | Day, and for each guess its spelling and marks, and the answer at the end |
| Statistics | Games, wins, wins by number of attempts, streak, the last day that counted and the last day won |

- The game and the statistics are written together, so a game is never finished without counting, nor counted twice: a day that already counted does not count again.
- The streak shown is zero when the last day won is before yesterday, by the day of the server.
- Before the day arrives, the window of statistics shows a dash in the place of the streak, because it is not known if it still counts.
- Each part is checked when read. A damaged game does not erase good statistics.
- Data of a newer version, which can exist after going back to an earlier deployment, is not read nor written over: the page goes on from memory, with the message that it does not save. A new version reads the earlier ones.
- When another tab writes, the page that is not sending a guess shows the new game.
- If the browser refuses to write, the page goes on from memory, also when the language changes, and shows the message about it.

## Limits

| Path | Step | Limit | Attempts | Worst case |
|---|---|---|---|---|
| Opening | The day | 10 s | 1 | 10 s |
| Guess | Mark | 10 s | 1, and the player decides to send again | 10 s |
| Both | Function of the server | 5 s, set in the project, because the default is 300 s | 1 | Inside the 10 s of the page |

**Region.** The functions run in São Paulo (`gru1`), because the default is Washington.

**Calls by address.** 300 to `/api/` in 10 minutes, in the single rule of the firewall of the free plan. Above it, the page acts as without a reply. One address that insists, at 43,200 calls a day, can still use up the processing of the month in about 11 days, at an estimated 30 ms a call. Accepted by the user on 2026-12-31, so that people in the same network can play together. The rule does not cover the pages and the files, which depend only on the automatic protection of Vercel. An attack on them can also end the free limits.

**Weight of the page.** Up to 200 KB of JavaScript, compressed, of which about 150 KB are Next.js and React. The list of words is not part of it: 15 KB in Portuguese and 11 KB in English.

## When something fails

| What fails | What the player sees | What the system does | How it recovers |
|---|---|---|---|
| The server, or the network, at the opening | The game did not open | Nothing is erased | The button tries again |
| The same, in a guess | The message to send again, with the letters kept | No attempt is used | The player sends again |
| The list of words | Nothing | The server looks up the word | At the next opening |
| The confirmation of the new day | The countdown at zero | Asks every 30 seconds | By itself |
| The browser does not save | The message about it | Goes on from memory | At the next opening, if the browser allows it |
| The saved game is damaged | An empty game | Keeps the statistics, if they are good | At once |
| A new version is published during a game | Nothing, in almost every case | The page goes on with its own files. Changing the language may open the page again, and then what was only in memory is lost | At the next opening |
| A free limit ends | The page of Vercel | The hourly test fails and the user gets an email | By hand, in most cases after 30 days |
| The secret is missing in the server | The game did not open, because the function of the day checks it too | Records the error, without the value | New deployment |

## Security and data

- The secret is in the variables of Vercel, as `ANSWERS_SECRET`. The user keeps a copy in a password manager. It is never in the repository, in logs or in messages. The preview of a pull request uses another secret.
- If the secret leaks, the user changes it in Vercel and publishes again, and the order changes at once.
- Logs have only errors of the server, without the guess, the answer or the address of the player. Vercel keeps them for 1 hour, and its own records of access are out of our control.
- Everything that comes from outside is checked: the body of a guess by the server, the replies and the saved data by the page. Nothing that a player types is inserted as HTML.
- Security headers allow only content from the site itself. Other sites cannot show the game in a frame. Inline scripts of Next.js stay allowed, because blocking them would require pages made at each visit. Styles written in the HTML, in a `<style>` or in a `style` attribute, are blocked in the built game, but not in `npm run dev`.
- Whoever calls the server without the page can get the answer. It is an accepted limitation. Also, the reply to a last guess that arrives too late brings the answer to the browser, although the page ignores it.

## Tests

Every pull request runs all of these, and none enters with a failure:

| Check | Covers |
|---|---|
| Format, types, ESLint, build | Code, modules and smells |
| Unit | Every `model/`, the function of the guess, the saved data |
| Repeated code | jscpd, in code and styles. The texts and the lists of words stay out, and tests have a looser limit |
| Mutation | Only the `model/` of `game/`, `daily/`, `stats/`, `words/` and `shared/`. Fails below 80%, and the pull request explains each change that no test noticed |
| Browser, in Chromium, Firefox and WebKit | Whole games in both languages, keyboard, change of day, failures and saved data, at 320 px and at the width of a computer. The five sizes, the reduced motion, the larger text, the text spacing and the high contrast of the design are checked in each screen, in Chromium |
| Accessibility | axe in every screen and state |
| Weight | The limit of JavaScript |

Tests cite the ID of the criterion. They use a fixed secret of their own and receive the time as a value, so that no test depends on the day it runs. In the browser tests, the server starts with its clock replaced from outside, by `tests/day-clock.ts`, which reads the time each test chooses in the header `x-test-now`. The code that is published has no switch for it. The function of the day is tested there, because a reply kept by a cache appears only in the built server. The reviewer of the slice of the answers also confirms that no secret is in the repository (AC-FAIR-02). The reviewer compares the captures with the reference screens.

The unit check runs in both São Paulo and Auckland and verifies the time zone of each run. Testing on both sides of UTC catches different local date mistakes. At least one zone must observe daylight saving time so the tests catch local day calculations that go wrong when the clocks change. The built server tests run in São Paulo.

By hand, on the first version on Vercel. While these are not done, the address is used only for tests and the game does not count as published:

| What | How |
|---|---|
| Devices | Safari on an iPhone, Chrome on an Android phone, Edge on a computer, and a screen reader. Safari on a computer, if one is available |
| Content visible in 2.5 s | Lighthouse, with its standard phone and slow 4G, middle value of 5 runs, in `/pt`. What counts is the board |

## Operation

- **Publishing:** the first one, and turning on the automatic one, each need the authorization of the user. Until then, `vercel.json` keeps a merge to `master` from publishing.
- **Hourly test:** GitHub Actions opens the page, asks for the day and sends one guess, as a first attempt. It checks only that the replies have the right format, and prints and keeps nothing of them, because its records are public. If it fails, GitHub sends an email to the user. GitHub turns it off after 60 days without activity in the repository.
- **Going back:** Vercel returns to the previous deployment only. For an older one, the change is reverted in the code and published again. A deployment keeps the variables of when it was built, so going back to before a change of the list or of the secret needs care: check that the answer of the day is the same. After going back, Vercel stops publishing new versions by itself until one is promoted by hand.
