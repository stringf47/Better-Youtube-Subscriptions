# Better YouTube Subscriptions

A Chrome extension that lets you build your own YouTube subscription feed. Organize channels into lists and browse recent uploads.

**Stack:** React 18 · React Router · Vite · Tailwind CSS · YouTube Data API v3 · Chrome MV3

---

## Features

- Create multiple lists to group channels however you want
- Horizontal scroll rows per channel, sorted by upload date
- Shorts are automatically filtered out (anything under 3 minutes)
- Add channels by name, @handle, URL, or channel ID
- Side panel accessible from the toolbar without leaving your current tab
- Everything stored in `chrome.storage.local`, nothing sent anywhere

---

## How it works

State is managed with React Context and `useReducer`. On load the app pulls saved lists and the API key from Chrome storage, and writes back any time something changes.

The YouTube API utility handles channel search, resolving channels from different input formats (URL, @handle, ID), and fetching recent uploads. Video durations are batched into a single API call to keep quota usage low.

There's a thin storage wrapper around `chrome.storage.local` that falls back to `localStorage` when running outside the extension, so the app works in a normal browser tab during development.

Built as a Manifest V3 extension with a background service worker and a side panel. Vite is set up with two entry points; one for the side panel and one for the new tab page.

---

## Setup

You'll need a free YouTube Data API key. It's stored locally in your browser and never leaves your machine.

1. Go to [console.cloud.google.com](https://console.cloud.google.com), create a project, enable **YouTube Data API v3**, and grab an API key from **Credentials**.

Then pick your OS:

<details>
<summary><strong>Windows</strong></summary>

1. Install Node.js (LTS) from [nodejs.org](https://nodejs.org)
2. Open Command Prompt or PowerShell:
```bat
cd %USERPROFILE%\Better-Youtube-Subscriptions
npm install
npm run build
```
3. Go to `brave://extensions` → turn on **Developer mode** → **Load unpacked** → select the `dist/` folder
4. Open a new tab and enter your API key

</details>

<details>
<summary><strong>Linux</strong></summary>

```bash
# Ubuntu/Debian
sudo apt update && sudo apt install nodejs npm

# Arch / Steam Deck
sudo pacman -S nodejs npm

# Fedora
sudo dnf install nodejs npm
```

```bash
cd ~/Better-Youtube-Subscriptions
npm install
npm run build
```

Go to `brave://extensions` → turn on **Developer mode** → **Load unpacked** → select the `dist/` folder. Open a new tab and enter your API key.

</details>

<details>
<summary><strong>macOS</strong></summary>

```bash
brew install node   # or grab the installer from nodejs.org
cd ~/Better-Youtube-Subscriptions
npm install
npm run build
```

Go to `brave://extensions` → turn on **Developer mode** → **Load unpacked** → select the `dist/` folder. Open a new tab and enter your API key.

</details>

---

## Project structure

```
src/
  App.jsx                 Routing and app shell
  SidePanel.jsx           Side panel entry
  context/
    ListsContext.jsx       Global state (useReducer + chrome.storage sync)
  pages/
    Home.jsx               Lists overview
    ListPage.jsx           Channel rows
    ListEditor.jsx         Create / edit lists, add channels
    Search.jsx             Channel search
    Settings.jsx           API key
  components/
    ChannelRow.jsx         Horizontal scroll row
    VideoCard.jsx          Video thumbnail + metadata
    ChannelSearch.jsx      Channel search input
    ListCard.jsx           List preview card
    Navbar.jsx             Top nav
  utils/
    youtube.js             YouTube API calls
    storage.js             chrome.storage wrapper
```
