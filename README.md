# First Row

Research opportunities for UIUC students: programs, labs and TA positions, with deadlines and links to each official page.

First Row is an independent site. It is not affiliated with, sponsored by or endorsed by the University of Illinois Urbana-Champaign or any program listed. Dates and rules can change, and the program's own page decides.

The site is `index.html` plus `match.js` and `account.js`. It needs no server or build step. Without an account, saved lists stay in the visitor's own browser.

## Accounts

`account.js` adds optional email and password accounts through Firebase (Authentication and Cloud Firestore, free Spark plan). `apiKey` and `projectId` at the top of `account.js` name the Firebase project, and `firestore.rules` must be published in its console. Each account is one document, `lists/{user id}`, whose `items` map holds the saved items and, under `-profile`, the visitor's profile. Both values are public by design; the rules are what keep each list private. While they are empty, the site has no accounts and saves in the browser only.

## Matching

`match.js` compares a visitor's profile with each entry, in the browser. It puts entries that name the visitor's major first, then those open to any major, then those in a field they chose. Entries closed to their year or to international students, and entries asking for a higher GPA, move down with a note but stay listed. The minimum GPA is read from the entry's description, so write it as `3.0 GPA`. When you add a research entry, add its majors to `TAGS` in `match.js` (labs: `MAJ` in `index.html`).
