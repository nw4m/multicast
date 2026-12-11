/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
module.exports = {
  missingMainToken:   "MAIN_TOKEN is missing from .env , add it first.",
  missingOwners:      "OWNERS is missing from .env , add it first.",
  tokensCreated:      "[INFO] tokens.json created automatically.",
  tokensBroken:       (msg) => `[ERROR] tokens.json is corrupted: ${msg}`,
  duplicatesRemoved:  (n)   => `[INFO] Removed ${n} duplicate token(s)`,

  bcPrompt:           "Write your message now (all members) , you have 10 seconds:",
  obcPrompt:          "Write your message now (online only) , you have 10 seconds:",
  bcTimeout:          "Broadcast cancelled , time ran out.",

  setNameNoArg:       "Write the new name.",
  setNameDone:        (n) => `Done, updated ${n} sub-bot(s).`,
  setAvatarNoArg:     "Provide an image URL.",
  setAvatarDone:      (n) => `Done, updated ${n} sub-bot(s).`,
  addTokenPrompt:     "Drop the tokens here:",
  addTokenDone:       (n) => `Done, added ${n} bot(s).`,
  removeTokensDone:   "Cleared all tokens and stopped bots.",
  removeBotsDone:     (n) => `Kicked ${n} sub-bot(s).`,
  restartDone:        "Restarted.",
  activeBots:         (n) => `Active bots: ${n}`,
  noBots:             "No sub-bots running.",
  noBotsInGuild:      "No sub-bots in this server.",
  noBanned:           "No banned bots.",
  bannedList:         "Banned bots (removed from system):\n",
  bannedEntry:        (tag, tok) => `- ${tag} | Token: \`${tok.substring(0, 20)}***[MASKED]***\``,
  needResult:         (count, rec) => `This server has ${count} members. You need ~${rec} sub-bots to finish fast without getting banned.`,
  guildOnly:          "This command only works inside a server.",

  langChanged:        (l) => `Language changed to **${l}**.`,
  langInvalid:        "Invalid language. Use: `lang en` or `lang ar`.",

  fetchingMembers:    "Fetching member list...",
  noBotsAvailable:    "No bots are in this server.",
  noMembersFound:     "No members available to send to.",
  broadcastRunning:   "A broadcast is already running, wait for it to finish.",
  broadcastStarted:   "Broadcast started , follow updates in chat.",
  broadcastBegin:     "Starting broadcast...",
  broadcastProgress:  (pct, ok, fail, left, bots) =>
    `**Sending... ${pct}%**\n\nSuccess: **${ok}**\nFailed: **${fail}**\nRemaining: **${left}**\nActive bots: **${bots}**`,
  broadcastDone:      (ok, fail, pct) =>
    `**Done!**\n\nSucceeded: **${ok}**\nFailed: **${fail}**\nSuccess rate: **${pct}%**`,
  broadcastError:     (msg) => `Broadcast error:\n\`${msg}\``,

  botNotFound:        "Bot not found.",
  kickFailed:         "Failed to kick bot.",
  kickDone:           (id) => `Kicked bot <@${id}>.`,
  botsOff:            "Stopped all bots.",
  botsOn:             "Starting bots...",
  oauthTitle:         "**Bot Invite Links:**\n\n",
  oauthTruncated:     "\n... (too many links)",
  nameShort:          "Name is too short or invalid.",
  nameDone:           (n, name) => `Changed name of **${n}** bot(s) to **${name}**`,
  avatarInvalid:      "Invalid URL. Must start with http:// or https://",
  avatarDone:         (n) => `Changed avatar of **${n}** bot(s)`,
  presenceInvalid:    "Invalid status. Use: online / idle / dnd / invisible",
  presenceDone:       (n, s) => `Changed status of **${n}** bot(s) to **${s}**`,
  activityDone:       (n, a) => `Changed activity of **${n}** bot(s) to **Playing ${a}**`,
  mustBeInGuild:      "You must use this command inside a server.",
  noBotsRunning:      "No bots are running , start them first.",

  panelTitle:         "## Slayer Control Panel\n**What do you want to do?**",
  panelStats:         (n) => `**Stats**\n> Active bots: **${n}**`,
  panelPlaceholder:   "Choose an action",
  panelFooter:        "-# System v5.3 | Developed by [wisky](https://github.com/nw4m/multicast)",
  panelOptions: [
    { label: "Broadcast to all",     value: "send_all",    description: "Send a message to all members" },
    { label: "Broadcast online only", value: "send_online", description: "Send to online members only" },
    { label: "Set status",           value: "set_presence", description: "Change bot status (online/idle/dnd)" },
    { label: "Set activity",         value: "set_activity", description: "Change bot activity (Playing...)" },
    { label: "Toggle bots",          value: "toggle_bots", description: "Start or stop all bots" },
    { label: "Rename bots",          value: "set_names",   description: "Change all bot usernames" },
    { label: "Change avatars",       value: "set_avatars", description: "Change all bot avatars" },
    { label: "Invite links",         value: "oauth_links", description: "Get bot invite links" },
  ],

  modalEnterData:       "Enter Data",
  modalNamesTitle:      "Rename Bots",
  modalNamesLabel:      "New username",
  modalAvatarsTitle:    "Change Avatars",
  modalAvatarsLabel:    "Image URL",
  modalAvatarsHolder:   "https://example.com/image.png",
  modalBroadcastLabel:  "Write your message",
  modalPresenceLabel:   "Status (online / idle / dnd / invisible)",
  modalActivityLabel:   "Activity (e.g. Minecraft)",
  modalGenericLabel:    "Enter text",

  listBotsInside:   "inside",
  listBotsOutside:  "outside",
  listBotsKick:     (n) => `Kick ${n}`,

  helpTitle:  "**Slayer , Command List**\n",
  helpFooter: "\n-# Prefix: `{prefix}` | Language: `{lang}`",
  helpCommands: (prefix) => [
    { cmd: `${prefix}bc`,             desc: "Broadcast to all members" },
    { cmd: `${prefix}obc`,            desc: "Broadcast to online members only" },
    { cmd: `${prefix}panel`,          desc: "Open the control panel" },
    { cmd: `${prefix}active`,         desc: "Show active bot count" },
    { cmd: `${prefix}add_token`,      desc: "Add sub-bot tokens" },
    { cmd: `${prefix}remove_tokens`,  desc: "Remove all tokens and stop bots" },
    { cmd: `${prefix}remove_bots`,    desc: "Kick all sub-bots from this server" },
    { cmd: `${prefix}listbots`,       desc: "List sub-bots with kick buttons" },
    { cmd: `${prefix}set_name <name>`,desc: "Rename all sub-bots" },
    { cmd: `${prefix}set_avatar <url>`,desc: "Change all sub-bot avatars" },
    { cmd: `${prefix}oauth2`,         desc: "Get invite links for all bots" },
    { cmd: `${prefix}ban`,            desc: "Show and purge banned tokens" },
    { cmd: `${prefix}need`,           desc: "Calculate recommended bot count" },
    { cmd: `${prefix}restart`,        desc: "Restart all sub-bots" },
    { cmd: `${prefix}lang <en|ar>`,   desc: "Change bot language" },
    { cmd: `${prefix}help`,           desc: "Show this list" },
  ],
};
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
