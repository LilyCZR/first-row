# First Row

Research opportunities for UIUC students: programs, labs and TA positions, with deadlines and links to each official page.

First Row is an independent site. It is not affiliated with, sponsored by or endorsed by the University of Illinois Urbana-Champaign or any program listed. Dates and rules can change, and the program's own page decides.

The site is `index.html` plus `account.js`. It needs no server or build step. Without an account, saved lists stay in the visitor's own browser.

## Accounts

`account.js` adds optional email and password accounts through Firebase (Authentication and Cloud Firestore, free Spark plan). `apiKey` and `projectId` at the top of `account.js` name the Firebase project, and `firestore.rules` must be published in its console. Each account is one document, `lists/{user id}`, whose `items` map holds the saved items and, under `-profile`, the visitor's profile. Both values are public by design; the rules are what keep each list private. While they are empty, the site has no accounts and saves in the browser only.
