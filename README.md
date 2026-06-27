# Artisanal Studios — Discord Bot

*Designs that scream confidence.*

A fully-featured Discord bot for the Artisanal Studios server. Built with discord.js v14.

---

## Commands

| Command | Description |
|---|---|
| `/dashboard` | Main studio hub with full navigation |
| `/partners` | Partner info + requirements |
| `/services` | Service catalogue with order menu |
| `/packages` | Bundled package options |
| `/portfolios` | Browse designer portfolios |
| `/terms` | Pricing and order policies (ephemeral) |
| `/feedback` | Submit a formatted designer review |

---

## Setup

### 1. Create the Discord Application

1. Go to [discord.com/developers/applications](https://discord.com/developers/applications)
2. **New Application** → name it *Artisanal Studios* (or whatever you prefer)
3. **Bot** → Add Bot → **Reset Token** → copy it (`DISCORD_TOKEN`)
4. **General Information** → copy Application ID (`CLIENT_ID`)
5. **OAuth2 → URL Generator:**
   - Scopes: `bot`, `applications.commands`
   - Permissions: `Send Messages`, `Embed Links`, `Use Slash Commands`
6. Open the generated URL to invite the bot to your server

### 2. Upload Your Banner Images

Upload each PNG from the branding zip to [imgur.com](https://imgur.com):
1. Drag and drop the image onto imgur
2. Right-click the displayed image → **Copy Image Address**
3. Make sure the URL ends in `.png` (not `/gallery/...`)

| Env Var | File |
|---|---|
| `BANNER_DASHBOARD` | `Banner.png` |
| `BANNER_SUPPORT` | `Banner (2).png` |
| `BANNER_MARKETPLACE` | `Banner (3).png` |
| `BANNER_SERVICES` | `Banner (4).png` |
| `BANNER_CLIENTS` | `Banner (5).png` |
| `BANNER_PARTNERS` | `Banner (6).png` |
| `BANNER_FEEDBACK` | `Banner (7).png` |
| `BANNER_MOVEMENTS` | `Banner (8).png` |
| `BANNER_EMPLOYEE` | `dont dupllcate.png` |
| `BANNER_PACKAGES` | `Banner (9).png` |
| `BANNER_PORTFOLIOS` | `Banner (10).png` |
| `BANNER_FOOTER` | `16.png` |
| `BANNER_FOOTER_ICON` | `15.png` |

### 3. Run Locally (optional)

```bash
npm install
# Create a .env file from .env.example and fill in values
node index.js
```

---

## Deploy to Render

1. Push this folder to a **GitHub repo** (`.env` must be in `.gitignore`)
2. Go to [render.com](https://render.com) → **New → Background Worker**
   - ⚠️ Use **Background Worker**, not Web Service. Bots don't serve HTTP.
3. Connect your GitHub repo
4. Build command: `npm install`
5. Start command: `npm start`
6. Under **Environment**, add all your variables from `.env.example`
7. **Create Background Worker** — it stays on 24/7

---

## Customization

### Adding Real Partners
In `partnersSelect()`, replace the placeholder options with your actual partner server names and set their values. Then in the `view_partners` select handler, reply with the invite link.

### Adding Real Designer Portfolios
In `portfoliosSelect()`, add an option per designer. In the `view_portfolio` handler, match on their value and reply with their portfolio link or embed.

### Adding / Removing Commands
Add new `SlashCommandBuilder` entries to the `commands` array, then handle them in the `isChatInputCommand` block.
