# Gwangju Café

A responsive café ordering and management website built with plain HTML, CSS, and JavaScript.

The application opens on the **landing page by default**. Customers can browse the menu before signing in. Login is only required for actions such as ordering, viewing a profile, or accessing protected staff pages.

---

## Quick Start

### Windows

1. Extract the ZIP file.
2. Open the `gwangju-cafe` folder.
3. Double-click:

   `start.bat`

4. Your browser should open automatically at:

   `http://localhost:9263/#/home`

5. Keep the command window open while using the website.

### Manual Start

If `start.bat` does not work, open Command Prompt inside the project folder and run:

```bash
py server.py
```

If `py` is unavailable, try:

```bash
python server.py
```

Then open:

```text
http://localhost:9263/#/home
```

Do not open `public/index.html` directly with a `file:///` address. The website uses JavaScript modules and should be served through the included local server.

---

## Local Test Accounts

When the project is running without a Firebase configuration, it uses its built-in local browser data for testing.

### Customer

```text
Email: customer@gwangjucafe.com
Password: Customer123
```

### Staff

```text
Email: staff@gwangjucafe.com
Password: FreshCafe2026
```

These accounts are only for the local test version.

---

## Main Features

### Customer

- Landing page
- Full café menu
- Product-specific menu images
- Menu categories
- Product sizes and prices
- Stock availability
- Customer registration
- Customer login and logout
- Profile information
- Delivery address
- Shopping cart
- Quantity controls
- Checkout
- Delivery fee calculation
- Free-item promotion
- Order placement
- Order tracking
- Order history
- Mark order as received
- Ratings and reviews
- Light and dark appearance

### Staff

- Staff dashboard
- Inventory management
- Add and edit products
- Product sizes and prices
- Stock management
- Expiry-date tracking
- Low-stock information
- Order management
- Order status updates
- Customer list
- Sales summary
- Sales history
- Product sales information
- Store settings
- Delivery fee settings
- Ordering availability
- Promotion settings

---

## Project Structure

```text
gwangju-cafe/
│
├── public/
│   ├── assets/
│   │   ├── images/          Business logo and main site images
│   │   └── products/        Product menu images
│   │
│   ├── src/
│   │   ├── config/          App and Firebase configuration
│   │   ├── core/            Routing, state, validation, formatting
│   │   ├── data/            Local and Firebase data access
│   │   ├── features/        Customer and staff pages
│   │   ├── services/        App service functions
│   │   └── ui/              Shared UI components
│   │
│   ├── styles/              Website styles
│   └── index.html           Main HTML file
│
├── firebase/
│   ├── functions/           Cloud Functions
│   ├── firestore.rules      Firestore security rules
│   └── firestore.indexes.json
│
├── scripts/
│   ├── seed.js              Adds initial products/settings to Firebase
│   └── admin.js             Grants staff/admin access
│
├── firebase.json            Firebase deployment configuration
├── vercel.json              Vercel deployment configuration
├── package.json             Node package information
├── server.py                Local development web server
├── start.bat                Windows launcher
└── README.md
```

---

# Languages Used

## HTML5

Used for the main web document and page structure.

Primary file:

```text
public/index.html
```

## CSS3

Used for:

- responsive layouts
- colors and themes
- navigation
- cards
- forms
- tables
- modals
- mobile layouts
- light/dark appearance
- product image presentation

Main files:

```text
public/styles/theme.css
public/styles/base.css
public/styles/components.css
public/styles/layout.css
public/styles/responsive.css
```

## JavaScript — ES Modules

The main application language.

Used for:

- routing
- customer and staff pages
- authentication
- form validation
- cart logic
- checkout
- order handling
- inventory
- sales
- settings
- local data
- Firebase integration
- shared components

The frontend does **not** use React, Vue, Angular, Flutter, jQuery, or another JavaScript UI framework.

## Python 3

Used only for the included local web server.

File:

```text
server.py
```

It uses Python's built-in `http.server` module.

No Python web framework such as Flask or Django is required.

## Windows Batch

Used for the Windows launcher:

```text
start.bat
```

## JSON

Used for:

- package configuration
- Firebase configuration
- Firestore indexes
- Vercel deployment settings

## Firestore Security Rules

Used to control access to Firebase Firestore data.

File:

```text
firebase/firestore.rules
```

---

# Libraries, Services, APIs, and Tools Used

## Browser Technologies

The website uses standard browser APIs, including:

- ES Modules
- Fetch/dynamic module loading
- IndexedDB
- `sessionStorage`
- Web Crypto API
- DOM APIs
- History/hash routing
- CSS media queries

## IndexedDB

Used by the local test version to store:

- products
- users
- carts
- orders
- reviews
- inventory activity
- notifications
- store settings

This allows the project to be tested without connecting to Firebase.

## Firebase

The project is prepared for a **new Firebase project only**.

Firebase services used:

- Firebase Authentication
- Cloud Firestore
- Cloud Functions
- Firebase Hosting

### Firebase Web SDK

Frontend Firebase modules are loaded from Google's CDN.

Version used:

```text
Firebase Web SDK 11.2.0
```

Modules used:

- `firebase-app`
- `firebase-auth`
- `firebase-firestore`
- `firebase-functions`

## Firebase Admin SDK

Used by server-side scripts and Cloud Functions.

Version:

```text
firebase-admin 13.0.2
```

## Firebase Functions SDK

Used for server-side Cloud Functions.

Version:

```text
firebase-functions 6.3.2
```

## Node.js

Used for:

- Firebase Cloud Functions
- Firebase setup scripts
- package management

Cloud Functions are configured for:

```text
Node.js 22
```

## npm

Used to install Node dependencies and run setup commands.

## Firebase CLI

Required only when deploying or configuring the Firebase version.

Typical commands include:

```bash
firebase login
firebase use <project-id>
firebase deploy
```

## Google Fonts

The website uses:

```text
DM Sans
```

DM Sans is loaded from Google Fonts.

If the font service is unavailable, the browser uses system sans-serif fonts as fallback.

## Vercel

`vercel.json` is included so the static frontend can also be deployed with Vercel.

## Native Python HTTP Server

The included local server uses:

```text
ThreadingHTTPServer
SimpleHTTPRequestHandler
```

from Python's standard library.

## Product Image Assets

The café menu includes individual product-specific image assets with simple filenames, for example:

```text
iced-americano.jpg
matcha-latte.jpg
biscoff-latte.jpg
red-velvet-cake.jpg
classic-takoyaki.jpg
beef-ramen.jpg
```

The product photography was prepared as a consistent business-menu image set. These images are local assets and do not need an internet connection to display.

---

# Running Without Firebase

No Firebase setup is required just to inspect and test the website.

Leave this file unchanged:

```text
public/src/config/firebase.js
```

The app will use its local IndexedDB test data automatically.

To reset local data, clear the site data for:

```text
http://localhost:9263
```

in your browser.

---

# Connecting a New Firebase Project

Use a **new Firebase project**. Do not copy configuration from an old project unless you intentionally want to connect to it.

## 1. Create a Firebase Project

Create a new project in Firebase Console.

Enable:

- Authentication
- Cloud Firestore
- Cloud Functions
- Hosting if you plan to use Firebase Hosting

For Authentication, enable:

```text
Email/Password
```

## 2. Create a Firebase Web App

In the Firebase project settings, add a Web app and copy its web configuration.

Edit:

```text
public/src/config/firebase.js
```

Use this format:

```javascript
window.GWANGJU_FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.firebasestorage.app",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

window.GWANGJU_FUNCTIONS_REGION = "asia-southeast1";
```

The Firebase web configuration is meant for client-side use. Do not place Firebase service-account private keys in this file.

## 3. Install Node Dependencies

From the project folder:

```bash
npm install
```

Then install the Cloud Functions dependencies:

```bash
cd firebase/functions
npm install
cd ../..
```

## 4. Install Firebase CLI

If needed:

```bash
npm install -g firebase-tools
```

Then:

```bash
firebase login
```

## 5. Select the New Firebase Project

```bash
firebase use <your-project-id>
```

If the project has not been added to Firebase CLI yet:

```bash
firebase use --add
```

## 6. Deploy Firestore Rules and Indexes

```bash
firebase deploy --only "firestore:rules,firestore:indexes"
```

## 7. Deploy Cloud Functions

```bash
firebase deploy --only functions
```

## 8. Add Initial Menu Data

The setup script uses Firebase Admin credentials.

Set the project ID and use an authenticated Firebase/Google CLI environment.

### Windows Command Prompt

```bat
set GC_FIREBASE_PROJECT_ID=your-project-id
npm run seed
```

### PowerShell

```powershell
$env:GC_FIREBASE_PROJECT_ID="your-project-id"
npm run seed
```

This adds the initial menu products and store settings.

## 9. Create a Staff Account

First register or create the staff user's email in Firebase Authentication.

Then grant staff/admin access.

### Windows Command Prompt

```bat
set GC_FIREBASE_PROJECT_ID=your-project-id
npm run set-admin -- staff@example.com
```

### PowerShell

```powershell
$env:GC_FIREBASE_PROJECT_ID="your-project-id"
npm run set-admin -- staff@example.com
```

Sign out and sign back in after changing the account role.

---

# Firebase Deployment

To deploy Firestore rules, indexes, Functions, and Hosting:

```bash
firebase deploy
```

To deploy only Hosting:

```bash
firebase deploy --only hosting
```

To deploy only Functions:

```bash
firebase deploy --only functions
```

---

# Vercel Deployment

The project contains:

```text
vercel.json
```

The static website files are located in:

```text
public/
```

When deploying with Vercel, keep the Firebase configuration in:

```text
public/src/config/firebase.js
```

if Firebase mode is required.

Cloud Functions still need to be deployed through Firebase.

---

# Important Files

| File | Purpose |
|---|---|
| `start.bat` | Starts the website on Windows |
| `server.py` | Local web server |
| `public/index.html` | Main website document |
| `public/src/app.js` | Main application startup |
| `public/src/config/firebase.js` | New Firebase web configuration |
| `public/src/data/local-db.js` | Local test data storage |
| `public/src/data/firebase/firebase-database.js` | Firebase data connection |
| `public/src/data/seed.js` | Default menu and store data |
| `firebase/firestore.rules` | Firestore permissions |
| `firebase/firestore.indexes.json` | Firestore indexes |
| `firebase/functions/index.js` | Server-side order/admin functions |
| `scripts/seed.js` | Adds default data to Firebase |
| `scripts/admin.js` | Grants staff access |
| `firebase.json` | Firebase deployment settings |
| `vercel.json` | Vercel deployment settings |

---

# Notes

- The original Gwangju Café repository is not required to run this project.
- The website can be tested completely in local mode before Firebase is configured.
- The landing page is the default screen.
- Customers can view the menu without signing in.
- Protected customer actions require login.
- Staff pages require a staff/admin account.
- Product images are stored locally in the project.
- The frontend is intentionally built without a JavaScript UI framework.
- Do not commit service-account JSON files or private credentials to a public repository.
