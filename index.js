/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
require("dotenv").config({ override: true });

const fs   = require("fs");
const path = require("path");

const {
  Client,
  GatewayIntentBits,
  Partials,
  ActionRowBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActivityType,
  MessageFlags,
} = require("discord.js");

const state                                        = require("./state");
const { subClients, bannedBots,
        createSubClient, startAllSubClients }      = require("./bots");
const { buildResultMessage }                       = require("./panel");
const { intelligentBroadcast }                     = require("./broadcast");

const mainToken = process.env.MAIN_TOKEN;
const owners    = (process.env.OWNERS || "").split(",").map(s => s.trim()).filter(Boolean);
const sendDelay = parseInt(process.env.SEND_DELAY ?? "3000", 10);
const PREFIX    = process.env.PREFIX || "5";

let currentLang = (() => {
  const envFile = path.join(__dirname, ".env");
  if (fs.existsSync(envFile)) {
    const match = fs.readFileSync(envFile, "utf8").match(/^LANG=(.+)$/m);
    if (match) {
      const l = match[1].trim().toLowerCase();
      if (l === "ar" || l === "en") return l;
    }
  }
  return (process.env.LANG || "en").toLowerCase() === "ar" ? "ar" : "en";
})();

function t() {
  return require(`./lang/${currentLang}`);
}

function setLang(lang) {
  currentLang = lang;
  state.saveLang(lang);
  delete require.cache[require.resolve(`./lang/${lang}`)];
}

if (!mainToken) {
  console.error(t().missingMainToken);
  process.exit(1);
}
if (owners.length === 0) {
  console.error(t().missingOwners);
  process.exit(1);
}

try {
  state.loadTokens();
} catch (err) {
  console.error(t().tokensBroken(err.message));
  process.exit(1);
}

state.loadSentTo();

function makeInviteLink(clientId) {
  return `https://discord.com/oauth2/authorize?client_id=${clientId}&scope=bot%20applications.commands&permissions=0`;
}

function isOwner(userId) {
  return owners.includes(userId);
}

const commands = new Map();
const commandsPath = path.join(__dirname, "commands");
for (const file of fs.readdirSync(commandsPath).filter(f => f.endsWith(".js"))) {
  const cmd = require(path.join(commandsPath, file));
  commands.set(cmd.name, cmd);
  if (cmd.aliases) cmd.aliases.forEach(a => commands.set(a, cmd));
}

const mainClient = new Client({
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

mainClient.once("clientReady", () => {
  console.log(`[MAIN] ${mainClient.user.tag} READY`);
  startAllSubClients(t());
});

const awaitingResponses = new Map();

mainClient.on("messageCreate", async (message) => {
  if (message.author.bot)          return;
  if (!isOwner(message.author.id)) return;

  const content = message.content.trim();
  const args    = content.split(/\s+/);
  const name    = args[0].toLowerCase().slice(PREFIX.length);
  const tr      = t();

  if (args[0].toLowerCase().startsWith(PREFIX) && commands.has(name)) {
    return commands.get(name).execute({
      message, args, tr, content,
      PREFIX, currentLang,
      subClients, bannedBots,
      state, mainClient,
      awaitingResponses,
      makeInviteLink,
      startAllSubClients,
      setLang,
    });
  }

  if (awaitingResponses.has(message.author.id)) {
    const st = awaitingResponses.get(message.author.id);
    if (st.timer) clearTimeout(st.timer);
    awaitingResponses.delete(message.author.id);

    if (st.type === "broadcast") {
      if (!message.guild) return message.reply(tr.guildOnly);
      const workers = Array.from(subClients.values());
      if (workers.length === 0) return message.reply(tr.noBots);
      const progressMsg = await message.reply(tr.broadcastBegin);
      intelligentBroadcast(workers, message.guild, content, st.mode, progressMsg, sendDelay, tr);

    } else if (st.type === "add_tokens") {
      const newTokens = [...new Set(content.split(/\s+/).filter(tok => tok.length > 10))];
      let added = 0;
      for (const tok of newTokens) {
        if (!state.tokensData.subtokens.includes(tok)) {
          state.tokensData.subtokens.push(tok);
          createSubClient(tok, false);
          added++;
        }
      }
      state.saveTokens();
      try { await message.delete(); } catch {}
      return message.channel.send(tr.addTokenDone(added));
    }
  }
});

mainClient.on("interactionCreate", async (interaction) => {
  if (!isOwner(interaction.user.id)) return;

  const tr = t();

  if (interaction.isButton() && interaction.customId.startsWith("kick_bot_")) {
    const botId = interaction.customId.replace("kick_bot_", "");
    const sub   = subClients.get(botId);
    if (!sub || !interaction.guild)
      return interaction.reply({ content: tr.botNotFound, flags: MessageFlags.Ephemeral });
    try {
      await sub.guilds.cache.get(interaction.guild.id)?.leave();
      await interaction.message.delete().catch(() => {});
      return interaction.reply({ content: tr.kickDone(botId), flags: MessageFlags.Ephemeral });
    } catch {
      return interaction.reply({ content: tr.kickFailed, flags: MessageFlags.Ephemeral });
    }
  }

  if (interaction.isStringSelectMenu() && interaction.customId === "panel_select") {
    const val = interaction.values[0];

    if (val === "toggle_bots") {
      if (subClients.size > 0) {
        subClients.forEach(c => c.destroy());
        subClients.clear();
        return interaction.reply({
          components: [buildResultMessage(tr.botsOff)],
          flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
        });
      } else {
        startAllSubClients(tr);
        return interaction.reply({
          components: [buildResultMessage(tr.botsOn)],
          flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
        });
      }
    }

    if (val === "oauth_links") {
      const pairs = [{ id: mainClient.user.id }, ...Array.from(subClients.keys()).map(id => ({ id }))];
      let linksText = tr.oauthTitle;
      pairs.forEach((pair, i) => {
        linksText += `${i + 1}. <@${pair.id}>:\n\`${makeInviteLink(pair.id)}\`\n\n`;
      });
      if (linksText.length > 1950) linksText = linksText.substring(0, 1950) + tr.oauthTruncated;
      return interaction.reply({
        components: [buildResultMessage(linksText)],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
      });
    }

    if (val === "set_names") {
      const modal = new ModalBuilder().setCustomId("set_names_modal").setTitle(tr.modalNamesTitle);
      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder()
            .setCustomId("name_input")
            .setLabel(tr.modalNamesLabel)
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setMaxLength(32)
        )
      );
      return interaction.showModal(modal);
    }

    if (val === "set_avatars") {
      const modal = new ModalBuilder().setCustomId("set_avatars_modal").setTitle(tr.modalAvatarsTitle);
      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder()
            .setCustomId("avatar_input")
            .setLabel(tr.modalAvatarsLabel)
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setPlaceholder(tr.modalAvatarsHolder)
        )
      );
      return interaction.showModal(modal);
    }

    let inputLabel = tr.modalGenericLabel;
    let inputStyle = TextInputStyle.Short;
    if (val.includes("send")) {
      inputLabel = tr.modalBroadcastLabel;
      inputStyle = TextInputStyle.Paragraph;
    } else if (val === "set_presence") {
      inputLabel = tr.modalPresenceLabel;
    } else if (val === "set_activity") {
      inputLabel = tr.modalActivityLabel;
    }

    const modal = new ModalBuilder().setCustomId(`${val}_modal`).setTitle(tr.modalEnterData);
    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("input_val")
          .setLabel(inputLabel)
          .setStyle(inputStyle)
          .setRequired(true)
      )
    );
    return interaction.showModal(modal);
  }

  if (!interaction.isModalSubmit()) return;

  if (interaction.customId === "set_names_modal") {
    const newName = interaction.fields.getTextInputValue("name_input").trim();
    if (!newName || newName.length < 2)
      return interaction.reply({
        components: [buildResultMessage(tr.nameShort)],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
      });
    let count = 0;
    for (const sub of subClients.values())
      try { await sub.user.setUsername(newName); count++; } catch (e) {
        console.log(`[RENAME] failed ${sub.user.tag}:`, e.message);
      }
    return interaction.reply({
      components: [buildResultMessage(tr.nameDone(count, newName))],
      flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    });
  }

  if (interaction.customId === "set_avatars_modal") {
    const avatarUrl = interaction.fields.getTextInputValue("avatar_input").trim();
    if (!avatarUrl.startsWith("http"))
      return interaction.reply({
        components: [buildResultMessage(tr.avatarInvalid)],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
      });
    let count = 0;
    for (const sub of subClients.values())
      try { await sub.user.setAvatar(avatarUrl); count++; } catch (e) {
        console.log(`[AVATAR] failed ${sub.user.tag}:`, e.message);
      }
    return interaction.reply({
      components: [buildResultMessage(tr.avatarDone(count))],
      flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    });
  }

  if (interaction.customId === "set_presence_modal") {
    const validStatuses = ["online", "idle", "dnd", "invisible"];
    const status = interaction.fields.getTextInputValue("input_val").toLowerCase().trim();
    if (!validStatuses.includes(status))
      return interaction.reply({
        components: [buildResultMessage(tr.presenceInvalid)],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
      });
    let count = 0;
    for (const sub of subClients.values())
      try { await sub.user.setPresence({ status }); count++; } catch {}
    return interaction.reply({
      components: [buildResultMessage(tr.presenceDone(count, status))],
      flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    });
  }

  if (interaction.customId === "set_activity_modal") {
    const activity = interaction.fields.getTextInputValue("input_val").trim();
    let count = 0;
    for (const sub of subClients.values())
      try { await sub.user.setActivity(activity, { type: ActivityType.Playing }); count++; } catch {}
    return interaction.reply({
      components: [buildResultMessage(tr.activityDone(count, activity))],
      flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    });
  }

  if (interaction.customId === "send_all_modal" || interaction.customId === "send_online_modal") {
    if (!interaction.guild)
      return interaction.reply({
        components: [buildResultMessage(tr.mustBeInGuild)],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
      });
    const workers = Array.from(subClients.values());
    if (workers.length === 0)
      return interaction.reply({
        components: [buildResultMessage(tr.noBotsRunning)],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
      });

    const text        = interaction.fields.getTextInputValue("input_val").trim();
    const mode        = interaction.customId.includes("all") ? "all" : "online";
    const progressMsg = await interaction.channel.send(tr.broadcastBegin);

    await interaction.reply({
      components: [buildResultMessage(tr.broadcastStarted)],
      flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    });

    intelligentBroadcast(workers, interaction.guild, text, mode, progressMsg, sendDelay, tr);
  }
});

mainClient.login(mainToken).catch(() => process.exit(1));
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
