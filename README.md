# Better Youtube Subscriptions (BYS)

A Netflix-style YouTube subscription manager as a browser extension.

---

## Get a YouTube API Key (free, ~5 mins)

**Your API key is safe to use here.** All data — including your key — is stored locally in `chrome.storage.local` inside your browser. Nothing leaves your machine, no server is involved, and no Google sign-in is required.

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project
3. Search for **"YouTube Data API v3"** → Enable it
4. Go to **Credentials** → **Create Credentials** → **API Key**
5. Copy the key — you'll paste it into the app on first launch

---

## Setup

### Windows

#### 1. Install Node.js

Download and run the installer from [nodejs.org](https://nodejs.org) (LTS version). This installs both `node` and `npm`.

#### 2. Build the extension

Open **Command Prompt** or **PowerShell** and run:

```bat
cd %USERPROFILE%\better-youtube-subscriptions
npm install
npm run build
```

This creates a `dist/` folder — that's your extension.

#### 3. Load in Brave (or Chrome)

1. Open Brave and go to `brave://extensions`
2. Toggle **Developer mode** on (top right)
3. Click **Load unpacked**
4. Navigate to `better-youtube-subscriptions\dist` and select it
5. The extension is now installed!

#### 4. First launch

Open a new tab. You'll be prompted to enter your YouTube API key. Paste it in and click **Get started**.

---

### Linux

#### 1. Install dependencies

**Ubuntu / Debian:**
```bash
sudo apt update && sudo apt install nodejs npm
```

**Arch / Steam Deck:**
```bash
sudo pacman -Syu
sudo pacman -S nodejs npm
```

**Fedora:**
```bash
sudo dnf install nodejs npm
```

#### 2. Build the extension

```bash
cd ~/better-youtube-subscriptions
npm install
npm run build
```

This creates a `dist/` folder — that's your extension.

#### 3. Load in Brave (or Chrome)

1. Open Brave and go to `brave://extensions`
2. Toggle **Developer mode** on (top right)
3. Click **Load unpacked**
4. Navigate to `~/better-youtube-subscriptions/dist` and select it
5. The extension is now installed!

#### 4. First launch

Open a new tab. You'll be prompted to enter your YouTube API key. Paste it in and click **Get started**.

---

### macOS

#### 1. Install Node.js

Option A — download the installer from [nodejs.org](https://nodejs.org) (LTS version).

Option B — use Homebrew:
```bash
brew install node
```

#### 2. Build the extension

Open **Terminal** and run:

```bash
cd ~/better-youtube-subscriptions
npm install
npm run build
```

This creates a `dist/` folder — that's your extension.

#### 3. Load in Brave (or Chrome)

1. Open Brave and go to `brave://extensions`
2. Toggle **Developer mode** on (top right)
3. Click **Load unpacked**
4. Navigate to `~/better-youtube-subscriptions/dist` and select it
5. The extension is now installed!

#### 4. First launch

Open a new tab. You'll be prompted to enter your YouTube API key. Paste it in and click **Get started**.

---

## Usage

- **New tab** → full app with your lists, Netflix-style video scrollers
- **Extension icon** → opens the side panel for quick access
- **Create a list** → name it, add channels by search, @handle, or URL
- **Click a video** → opens it on YouTube in a new tab
- **Click a channel name** → goes to their YouTube channel page

---

## Iterating / making changes

Edit files in `src/`, then rebuild:

```bash
npm run build
```

Then in `brave://extensions`, click the **refresh icon** on the BYS card.

---

## File structure

```
src/
  App.jsx               Main new tab app with routing
  SidePanel.jsx         Side panel component
  context/
    ListsContext.jsx    Global state (lists + API key)
  pages/
    Home.jsx            Lists overview
    ListPage.jsx        Netflix-style channel rows
    ListEditor.jsx      Add/remove channels, rename list
    Search.jsx          Search across lists and channels
    Settings.jsx        API key setup
  components/
    Navbar.jsx          Top navigation bar
    ChannelRow.jsx      Horizontal video scroll row
    VideoCard.jsx       Individual video thumbnail card
    ChannelSearch.jsx   Channel search/add component
    ListCard.jsx        List preview card
  utils/
    youtube.js          YouTube API calls
    storage.js          chrome.storage wrapper
  styles/
    index.css           Global styles + CSS variables
```

---

## Notes

- The YouTube Data API free tier gives 10,000 units/day, plenty for personal use
