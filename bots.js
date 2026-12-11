/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
const {
  Client,
  GatewayIntentBits,
  Partials,
} = require("discord.js");

const state = require("./state");

const subClients = new Map();
const bannedBots = new Map();

function createSubClient(token, temporary = false) {
  const alreadyRunning = [...subClients.values()].some(c => c.__token === token);
  if (!temporary && alreadyRunning) return null;

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMembers,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.GuildPresences,
      GatewayIntentBits.DirectMessages,
    ],
    partials: [Partials.Channel, Partials.GuildMember, Partials.Message],
  });

  client.__token = token;

  client.once("clientReady", () => {
    console.log(`[READY] ${client.user.tag} (${client.user.id})`);
    if (!temporary) {
      subClients.set(client.user.id, client);
      bannedBots.delete(client.user.id);
    }
  });

  client.on("error", (e) => {
    if (e.message.includes("401") || e.message.includes("Unauthorized"))
      bannedBots.set(token.substring(0, 15), { tag: "Banned Bot", token });
  });

  client.login(token).catch((err) => {
    if (err.message.includes("401"))
      bannedBots.set(token.substring(0, 15), { tag: "Banned Token", token });
    try { client.destroy(); } catch {}
  });

  return { client };
}

function startAllSubClients(t) {
  const td = state.tokensData;
  td.subtokens = td.subtokens || [];
  const before = td.subtokens.length;
  td.subtokens = [...new Set(td.subtokens)];
  const removed = before - td.subtokens.length;
  if (removed > 0) {
    state.saveTokens();
    console.log(t.duplicatesRemoved(removed));
  }
  for (const tok of td.subtokens) createSubClient(tok, false);
}

module.exports = { subClients, bannedBots, createSubClient, startAllSubClients };
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
