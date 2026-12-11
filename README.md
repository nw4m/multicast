# Multicast Discord Mass DM Bot

A main control bot that manages multiple sub-bots to broadcast direct messages to server members.

---

## Setup

**1. Clone the repository**
```bash
git clone https://github.com/nw4m/multicast
cd multicast
```

**2. Install dependencies**
```bash
npm install
```

**2. Configure `.env`**
```env
MAIN_TOKEN=your_main_bot_token
OWNERS=owner_id1,owner_id2
SEND_DELAY=3000
PREFIX=5
LANG=en
```

**3. Run**
```bash
node index.js
```

> `tokens.json` is created automatically on first run.

---

## Commands

![help](pics/help.png)

| Command | Description |
|---|---|
| `5bc` | Broadcast to all members |
| `5obc` | Broadcast to online members only |
| `5panel` | Open the control panel |
| `5active` | Show active bot count |
| `5add_token` | Add sub-bot tokens |
| `5remove_tokens` | Remove all tokens and stop bots |
| `5remove_bots` | Kick all sub-bots from this server |
| `5listbots` | List sub-bots with kick buttons |
| `5set_name <name>` | Rename all sub-bots |
| `5set_avatar <url>` | Change all sub-bot avatars |
| `5oauth2` | Get invite links for all bots |
| `5ban` | Show and purge banned tokens |
| `5need` | Calculate recommended bot count |
| `5restart` | Restart all sub-bots |
| `5lang <en\|ar>` | Change bot language |
| `5help` | Show command list |

---

## Control Panel

![panel](pics/panel.png)

The panel (`5panel`) lets you manage everything through a dropdown menu without typing commands.

---

## File Structure

```
malt/
├── index.js          — entry point
├── bots.js           — sub-bot factory
├── broadcast.js      — broadcast logic
├── panel.js          — UI components
├── state.js          — file I/O (tokens, assignments, lang)
├── commands/         — one file per command
├── lang/
│   ├── en.js
│   └── ar.js
├── .env              — secrets (not committed)
├── .env.example      — template
└── tokens.json       — sub-bot tokens (not committed)
```

---

## Notes

- The bot supports **Arabic and English**. Change language with `5lang ar` or `5lang en`. The setting persists across restarts.
- `tokens.json` and `.env` are excluded from git.
- Default prefix is `5`, configurable in `.env`.

---

  **Author:** wisky | **License:** MIT
