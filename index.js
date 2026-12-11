require("dotenv").config();

const fs   = require("fs");
const path = require("path");

const {
  Client,
  GatewayIntentBits,
  Partials,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  StringSelectMenuBuilder,
  ActivityType,
  ContainerBuilder,
  TextDisplayBuilder,
  SeparatorBuilder,
  SeparatorSpacingSize,
  MessageFlags,
} = require("discord.js");

const mainToken = process.env.MAIN_TOKEN;
const owners    = (process.env.OWNERS || "").split(",").map(s => s.trim()).filter(Boolean);
const sendDelay = parseInt(process.env.SEND_DELAY ?? "3000", 10);
const PREFIX    = process.env.PREFIX || "5";

if (!mainToken) {
  console.error("MAIN_TOKEN مش موجود في ملف .env — قم بإضافته أولاً.");
  process.exit(1);
}
if (owners.length === 0) {
  console.error("OWNERS مش موجود في ملف .env — قم بإضافته أولاً.");
  process.exit(1);
}

const TOKENS_PATH      = path.join(__dirname, "tokens.json");
const ASSIGNMENTS_PATH = path.join(__dirname, "assignments.json");

if (!fs.existsSync(TOKENS_PATH)) {
  fs.writeFileSync(TOKENS_PATH, JSON.stringify({ subtokens: [] }, null, 2));
  console.log("[INFO] تم إنشاء tokens.json تلقائياً.");
}

let tokensData;
try {
  tokensData = JSON.parse(fs.readFileSync(TOKENS_PATH, "utf8"));
} catch (err) {
  console.error(`[ERROR] tokens.json تالف أو غير صالح: ${err.message}`);
  process.exit(1);
}

tokensData.subtokens = tokensData.subtokens || [];

function saveTokens() {
  fs.writeFileSync(TOKENS_PATH, JSON.stringify({ subtokens: tokensData.subtokens }, null, 2));
}

const subClients = new Map();
const bannedBots = new Map();
let   sentTo     = new Set();

function loadSentTo() {
  if (!fs.existsSync(ASSIGNMENTS_PATH)) return;
  try {
    const data = JSON.parse(fs.readFileSync(ASSIGNMENTS_PATH, "utf8"));
    sentTo = new Set(data.sentTo || []);
  } catch { sentTo = new Set(); }
}

function saveSentTo() {
  fs.writeFileSync(ASSIGNMENTS_PATH, JSON.stringify({ sentTo: Array.from(sentTo) }, null, 2));
}

loadSentTo();

function makeInviteLink(clientId) {
  return `https://discord.com/oauth2/authorize?client_id=${clientId}&scope=bot%20applications.commands&permissions=0`;
}

function splitMessage(text, maxLength = 1000) {
  const result = [];
  for (let i = 0; i < text.length; i += maxLength)
    result.push(text.substring(i, i + maxLength));
  return result;
}

function isOwner(userId) {
  return owners.includes(userId);
}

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

function startAllSubClients() {
  tokensData.subtokens = tokensData.subtokens || [];
  const before = tokensData.subtokens.length;
  tokensData.subtokens = [...new Set(tokensData.subtokens)];
  const removed = before - tokensData.subtokens.length;
  if (removed > 0) {
    saveTokens();
    console.log(`[INFO] أُزيل ${removed} توكن مكرر`);
  }
  for (const tok of tokensData.subtokens) createSubClient(tok, false);
}

function buildControlPanel(activeBots) {
  const container = new ContainerBuilder();

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent("## لوحة تحكم Slayer\n**عايز تعمل إيه؟**")
  );

  container.addSeparatorComponents(
    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
  );

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(`**الإحصائيات**\n> البوتات النشطة: **${activeBots}**`)
  );

  container.addSeparatorComponents(
    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
  );

  const select = new StringSelectMenuBuilder()
    .setCustomId("panel_select")
    .setPlaceholder("اختار عايز تعمل إيه")
    .addOptions(
      { label: "نشر للكل",             value: "send_all",    description: "إرسال رسالة لكل الأعضاء" },
      { label: "نشر للمتصلين بس",      value: "send_online", description: "إرسال للأعضاء المتصلين فقط" },
      { label: "تغيير الحالة",         value: "set_presence", description: "تغيير حالة البوتات (online/idle/dnd)" },
      { label: "تغيير النشاط",         value: "set_activity", description: "تغيير نشاط البوتات (Playing...)" },
      { label: "تشغيل/إيقاف البوتات", value: "toggle_bots", description: "تشغيل أو إيقاف جميع البوتات" },
      { label: "تغيير الأسماء",        value: "set_names",   description: "تغيير أسماء جميع البوتات" },
      { label: "تغيير الصور",          value: "set_avatars", description: "تغيير صور جميع البوتات" },
      { label: "رابط الدعوة",          value: "oauth_links", description: "الحصول على روابط دعوة البوتات" }
    );

  container.addActionRowComponents(new ActionRowBuilder().addComponents(select));

  container.addSeparatorComponents(
    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(false)
  );

  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent("-# System v5.3 | Developed by wisky")
  );

  return container;
}

function buildResultMessage(text) {
  const container = new ContainerBuilder();
  container.addTextDisplayComponents(new TextDisplayBuilder().setContent(text));
  return container;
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
  startAllSubClients();
});

const awaitingResponses = new Map();

mainClient.on("messageCreate", async (message) => {
  if (message.author.bot)          return;
  if (!isOwner(message.author.id)) return;

  const content = message.content.trim();
  const args    = content.split(/\s+/);
  const command = args[0].toLowerCase();

  if (command === `${PREFIX}bc`) {
    const reply = await message.reply("أكتب رسالتك دلوقتي للكل - معاك عشر ثواني تكتب فيهم :");
    const timer = setTimeout(() => {
      if (awaitingResponses.has(message.author.id)) {
        awaitingResponses.delete(message.author.id);
        reply.edit("وقفت النشر شكلك كتبت الأمر بلغلط").catch(() => {});
      }
    }, 10000);
    awaitingResponses.set(message.author.id, { type: "broadcast", mode: "all", timer, reply });
    return;
  }

  if (command === `${PREFIX}obc`) {
    const reply = await message.reply("أكتب رسالتك دلوقتي أونلاين بس - معاك عشر ثواني تكتب فيهم :");
    const timer = setTimeout(() => {
      if (awaitingResponses.has(message.author.id)) {
        awaitingResponses.delete(message.author.id);
        reply.edit("وقفت النشر شكلك كتبت الأمر بلغلط").catch(() => {});
      }
    }, 10000);
    awaitingResponses.set(message.author.id, { type: "broadcast", mode: "online", timer, reply });
    return;
  }

  if (command === `${PREFIX}set_name`) {
    const newName = args.slice(1).join(" ").trim();
    if (!newName) return message.reply("اكتب الاسم الجديد.");
    let count = 0;
    for (const sub of subClients.values())
      try { await sub.user.setUsername(newName); count++; } catch {}
    return message.reply(`تمام، حدثت الأسماء في ${count} بوت فرعي.`);
  }

  if (command === `${PREFIX}set_avatar`) {
    const url = args[1];
    if (!url) return message.reply("حط رابط الصورة.");
    let count = 0;
    for (const sub of subClients.values())
      try { await sub.user.setAvatar(url); count++; } catch {}
    return message.reply(`تمام، حدثت الصور في ${count} بوت فرعي.`);
  }

  if (command === `${PREFIX}add_token`) {
    await message.reply("ارمي التوكنات هنا :");
    awaitingResponses.set(message.author.id, { type: "add_tokens" });
    return;
  }

  if (command === `${PREFIX}remove_tokens`) {
    tokensData.subtokens = [];
    saveTokens();
    for (const c of subClients.values()) try { c.destroy(); } catch {}
    subClients.clear();
    return message.reply("مسحت كل التوكنات القديمة ووقفت البوتات.");
  }

  if (command === `${PREFIX}remove_bots`) {
    if (!message.guild) return message.reply("الأمر ده في السيرفر بس.");
    let count = 0;
    for (const c of subClients.values()) {
      const g = c.guilds.cache.get(message.guild.id);
      if (g) try { await g.leave(); count++; } catch {}
    }
    return message.reply(`طردت ${count} بوت فرعي.`);
  }

  if (command === `${PREFIX}restart`) {
    subClients.forEach(c => c.destroy());
    subClients.clear();
    startAllSubClients();
    return message.reply("عملت ريستارت");
  }

  if (command === `${PREFIX}active`)
    return message.reply(`البوتات الشغالة دلوقتي: ${subClients.size}`);

  if (command === `${PREFIX}oauth2`) {
    const pairs = [{ id: mainClient.user.id }, ...Array.from(subClients.keys()).map(id => ({ id }))];
    let batch = [];
    for (let i = 0; i < pairs.length; i++) {
      batch.push(`${i + 1} - <@${pairs[i].id}> - ${makeInviteLink(pairs[i].id)}`);
      if (batch.length === 5 || i === pairs.length - 1) {
        await message.channel.send(batch.join("\n"));
        batch = [];
      }
    }
    return;
  }

  if (command === `${PREFIX}listbots`) {
    if (!message.guild || subClients.size === 0)
      return message.reply("مفيش بوتات فرعية ");
    let idx = 1;
    for (const [id, sub] of subClients) {
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`kick_bot_${id}`)
          .setLabel(`مسح ${idx}`)
          .setStyle(ButtonStyle.Danger)
      );
      await message.channel.send({
        content: `${idx++}. [${makeInviteLink(id)}] - ${sub.guilds.cache.has(message.guild.id) ? "جوه" : "بره"}`,
        components: [row],
      });
    }
    return;
  }

  if (command === `${PREFIX}ban`) {
    if (bannedBots.size === 0) return message.reply("مفيش بوتات متبندة");
    const lines = ["قائمة البوتات المتبندة (تم مسحها من النظام):\n"];
    const bannedTokens = [];
    bannedBots.forEach((info) => {
      lines.push(`- ${info.tag} | التوكن: \`${info.token.substring(0, 20)}***[MASKED]***\``);
      bannedTokens.push(info.token);
    });
    tokensData.subtokens = tokensData.subtokens.filter(t => !bannedTokens.includes(t));
    saveTokens();
    bannedBots.clear();
    return message.reply(lines.join("\n"));
  }

  if (command === `${PREFIX}need`) {
    if (!message.guild) return message.reply("الأمر ده في السيرفر بس.");
    const recommended = Math.ceil(message.guild.memberCount / 50);
    return message.reply(
      `السيرفر فيه ${message.guild.memberCount} عضو. محتاج حوالي ${recommended} بوت فرعي عشان تخلص بسرعة ومن غير بند.`
    );
  }

  if (command === `${PREFIX}panel` || command === `${PREFIX}embtest`) {
    await message.reply({
      components: [buildControlPanel(subClients.size)],
      flags: MessageFlags.IsComponentsV2,
    });
    return;
  }

  if (awaitingResponses.has(message.author.id)) {
    const state = awaitingResponses.get(message.author.id);
    if (state.timer) clearTimeout(state.timer);
    awaitingResponses.delete(message.author.id);

    if (state.type === "broadcast") {
      if (!message.guild) return message.reply("الأمر ده في السيرفر بس.");
      const workers = Array.from(subClients.values());
      if (workers.length === 0) return message.reply("مفيش بوتات شغالة");
      const progressMsg = await message.reply("بدأت النشر ...");
      intelligentBroadcast(workers, message.guild, content, state.mode, progressMsg);

    } else if (state.type === "add_tokens") {
      const newTokens = [...new Set(content.split(/\s+/).filter(t => t.length > 10))];
      let added = 0;
      for (const tok of newTokens) {
        if (!tokensData.subtokens.includes(tok)) {
          tokensData.subtokens.push(tok);
          createSubClient(tok, false);
          added++;
        }
      }
      saveTokens();
      try { await message.delete(); } catch {}
      return message.channel.send(`تم، ضفت ${added} بوت بنجاح.`);
    }

    return;
  }
});

mainClient.on("interactionCreate", async (interaction) => {
  if (!isOwner(interaction.user.id)) return;

  if (interaction.isButton() && interaction.customId.startsWith("kick_bot_")) {
    const botId = interaction.customId.replace("kick_bot_", "");
    const sub   = subClients.get(botId);
    if (!sub || !interaction.guild) {
      return interaction.reply({ content: "البوت مش موجود.", flags: MessageFlags.Ephemeral });
    }
    try {
      await sub.guilds.cache.get(interaction.guild.id)?.leave();
      await interaction.message.delete().catch(() => {});
      return interaction.reply({ content: `خرجت البوت <@${botId}> .`, flags: MessageFlags.Ephemeral });
    } catch {
      return interaction.reply({ content: "فشل الطرد.", flags: MessageFlags.Ephemeral });
    }
  }

  if (interaction.isStringSelectMenu() && interaction.customId === "panel_select") {
    const val = interaction.values[0];

    if (val === "toggle_bots") {
      if (subClients.size > 0) {
        subClients.forEach(c => c.destroy());
        subClients.clear();
        await interaction.reply({
          components: [buildResultMessage("وقفت كل البوتات.")],
          flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
        });
      } else {
        startAllSubClients();
        await interaction.reply({
          components: [buildResultMessage("جاري تشغيل البوتات...")],
          flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
        });
      }
      return;
    }

    if (val === "oauth_links") {
      const pairs = [{ id: mainClient.user.id }, ...Array.from(subClients.keys()).map(id => ({ id }))];
      let linksText = "**روابط دعوة البوتات:**\n\n";
      pairs.forEach((pair, i) => {
        linksText += `${i + 1}. <@${pair.id}>:\n\`${makeInviteLink(pair.id)}\`\n\n`;
      });
      if (linksText.length > 1950) linksText = linksText.substring(0, 1950) + "\n... (روابط كثيرة)";
      await interaction.reply({
        components: [buildResultMessage(linksText)],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
      });
      return;
    }

    if (val === "set_names") {
      const modal = new ModalBuilder().setCustomId("set_names_modal").setTitle("تغيير أسماء البوتات");
      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder()
            .setCustomId("name_input")
            .setLabel("الاسم الجديد للبوتات")
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setMaxLength(32)
        )
      );
      await interaction.showModal(modal);
      return;
    }

    if (val === "set_avatars") {
      const modal = new ModalBuilder().setCustomId("set_avatars_modal").setTitle("تغيير صور البوتات");
      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder()
            .setCustomId("avatar_input")
            .setLabel("رابط الصورة الجديدة")
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setPlaceholder("https://example.com/image.png")
        )
      );
      await interaction.showModal(modal);
      return;
    }

    let inputLabel = "اكتب النص هنا";
    let inputStyle = TextInputStyle.Short;
    if (val.includes("send")) {
      inputLabel = "اكتب الرسالة للإرسال";
      inputStyle  = TextInputStyle.Paragraph;
    } else if (val === "set_presence") {
      inputLabel = "اكتب الحالة (online / idle / dnd / invisible)";
    } else if (val === "set_activity") {
      inputLabel = "اكتب النشاط (مثال: Minecraft)";
    }

    const modal = new ModalBuilder().setCustomId(`${val}_modal`).setTitle("أدخل البيانات");
    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("input_val")
          .setLabel(inputLabel)
          .setStyle(inputStyle)
          .setRequired(true)
      )
    );
    await interaction.showModal(modal);
    return;
  }

  if (!interaction.isModalSubmit()) return;

  if (interaction.customId === "set_names_modal") {
    const newName = interaction.fields.getTextInputValue("name_input").trim();
    if (!newName || newName.length < 2) {
      return interaction.reply({
        components: [buildResultMessage("الاسم قصير جداً أو غير صالح.")],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
      });
    }
    let count = 0;
    for (const sub of subClients.values())
      try { await sub.user.setUsername(newName); count++; } catch (e) {
        console.log(`[RENAME] فشل ${sub.user.tag}:`, e.message);
      }
    return interaction.reply({
      components: [buildResultMessage(`تم تغيير اسم ${count} بوت لـ **${newName}**`)],
      flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    });
  }

  if (interaction.customId === "set_avatars_modal") {
    const avatarUrl = interaction.fields.getTextInputValue("avatar_input").trim();
    if (!avatarUrl.startsWith("http")) {
      return interaction.reply({
        components: [buildResultMessage("الرابط غير صالح. يجب أن يبدأ بـ http:// أو https://")],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
      });
    }
    let count = 0;
    for (const sub of subClients.values())
      try { await sub.user.setAvatar(avatarUrl); count++; } catch (e) {
        console.log(`[AVATAR] فشل ${sub.user.tag}:`, e.message);
      }
    return interaction.reply({
      components: [buildResultMessage(`تم تغيير صورة ${count} بوت`)],
      flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    });
  }

  if (interaction.customId === "set_presence_modal") {
    const validStatuses = ["online", "idle", "dnd", "invisible"];
    const status = interaction.fields.getTextInputValue("input_val").toLowerCase().trim();
    if (!validStatuses.includes(status)) {
      return interaction.reply({
        components: [buildResultMessage("الحالة غير صحيحة. استخدم: online / idle / dnd / invisible")],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
      });
    }
    let count = 0;
    for (const sub of subClients.values())
      try { await sub.user.setPresence({ status }); count++; } catch {}
    return interaction.reply({
      components: [buildResultMessage(`تم تغيير حالة ${count} بوت لـ **${status}**`)],
      flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    });
  }

  if (interaction.customId === "set_activity_modal") {
    const activity = interaction.fields.getTextInputValue("input_val").trim();
    let count = 0;
    for (const sub of subClients.values())
      try { await sub.user.setActivity(activity, { type: ActivityType.Playing }); count++; } catch {}
    return interaction.reply({
      components: [buildResultMessage(`تم تغيير نشاط ${count} بوت لـ **Playing ${activity}**`)],
      flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    });
  }

  if (interaction.customId === "send_all_modal" || interaction.customId === "send_online_modal") {
    if (!interaction.guild) {
      return interaction.reply({
        components: [buildResultMessage("لازم تستخدم الأمر ده في سيرفر.")],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
      });
    }
    const workers = Array.from(subClients.values());
    if (workers.length === 0) {
      return interaction.reply({
        components: [buildResultMessage("مفيش بوتات شغالة - شغّلهم أول.")],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
      });
    }

    const text        = interaction.fields.getTextInputValue("input_val").trim();
    const mode        = interaction.customId.includes("all") ? "all" : "online";
    const progressMsg = await interaction.channel.send("بدأت النشر ...");

    await interaction.reply({
      components: [buildResultMessage("بدأت النشر - تابع التحديثات في الشات.")],
      flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    });

    intelligentBroadcast(workers, interaction.guild, text, mode, progressMsg);
  }
});

async function replyOrEdit(msgOrProgress, text) {
  try {
    if (typeof msgOrProgress.edit === "function") {
      await msgOrProgress.edit({ content: text });
    }
  } catch (e) {
    console.warn("[replyOrEdit]", e.message);
  }
}

const broadcastQueue = new Map();

async function intelligentBroadcast(workers, guild, text, mode, progressMsg) {
  if (broadcastQueue.get(guild.id)) {
    return replyOrEdit(progressMsg, "فيه broadcast شغال دلوقتي، استنى يخلص الأول.");
  }
  broadcastQueue.set(guild.id, true);

  try {
    const msgChunks        = splitMessage(text);
    const availableWorkers = workers.filter(w => w.guilds.cache.has(guild.id));

    if (availableWorkers.length === 0) {
      return replyOrEdit(progressMsg, "مفيش بوتات في السيرفر ده.");
    }

    const g = availableWorkers[0].guilds.cache.get(guild.id);
    if (!g) return;

    await replyOrEdit(progressMsg, "جاري جلب قائمة الأعضاء...");
    try {
      let lastId       = undefined;
      let totalFetched = 0;
      while (true) {
        const opts = { limit: 1000 };
        if (lastId) opts.after = lastId;
        const batch = await g.members.list(opts);
        if (batch.size === 0) break;
        totalFetched += batch.size;
        lastId = batch.last()?.id;
        console.log(`[FETCH] batch: ${batch.size} | total: ${totalFetched}`);
        if (batch.size < 1000) break;
      }
    } catch (err) {
      console.warn("[FETCH] members.list فشل، هنستخدم الـ cache:", err.message);
    }

    const members = mode === "all"
      ? g.members.cache.filter(m => !m.user.bot)
      : g.members.cache.filter(m => !m.user.bot && m.presence?.status && m.presence.status !== "offline");

    const memberIds = Array.from(members.keys());
    if (memberIds.length === 0) {
      return replyOrEdit(progressMsg, "مفيش أعضاء متاحين للإرسال.");
    }

    const workerCount   = availableWorkers.length;
    const sentInSession = new Set();
    const sentMutex     = new Set();
    let totalSuccess = 0;
    let totalFailed  = 0;

    const updateStats = async () => {
      const done = totalSuccess + totalFailed;
      const pct  = memberIds.length > 0 ? Math.round((done / memberIds.length) * 100) : 0;
      await replyOrEdit(progressMsg,
        `**جاري الإرسال... ${pct}%**\n\n` +
        `نجح: **${totalSuccess}** عضو\n` +
        `فشل: **${totalFailed}** عضو\n` +
        `متبقي: **${memberIds.length - done}** عضو\n` +
        `بوتات شغالة: **${workerCount}**`
      );
    };

    const workerChunks = Array.from({ length: workerCount }, () => []);
    memberIds.forEach((id, idx) => workerChunks[idx % workerCount].push(id));

    const workerTasks = availableWorkers.map(async (worker, wIdx) => {
      for (const memberId of workerChunks[wIdx]) {
        if (sentInSession.has(memberId) || sentMutex.has(memberId)) continue;
        sentMutex.add(memberId);

        let sent = false;

        for (let attempt = 0; attempt < workerCount; attempt++) {
          const tryWorker = availableWorkers[(wIdx + attempt) % workerCount];
          try {
            const targetUser = await tryWorker.users.fetch(memberId).catch(() => null);
            if (!targetUser) continue;

            for (const chunk of msgChunks) {
              await targetUser.send({
                content: `${chunk}\n<@${memberId}>`,
                allowedMentions: { parse: ["users"] },
              });
            }

            sentInSession.add(memberId);
            totalSuccess++;
            sent = true;
            await new Promise(r => setTimeout(r, sendDelay));
            break;

          } catch (err) {
            console.log(`[RETRY] Worker[${wIdx}] → ${memberId}: ${err.message}`);
            if (err.message?.includes("rate limit") || err.retry_after)
              await new Promise(r => setTimeout(r, 15000));
          }
        }

        sentMutex.delete(memberId);
        if (!sent) totalFailed++;

        const done = totalSuccess + totalFailed;
        if (done % (workerCount * 10) === 0) await updateStats();
      }
    });

    await Promise.all(workerTasks);

    const finalPct = memberIds.length > 0 ? Math.round((totalSuccess / memberIds.length) * 100) : 0;
    await replyOrEdit(progressMsg,
      `**تم الانتهاء!**\n\n` +
      `نجح الإرسال لـ: **${totalSuccess}** عضو\n` +
      `فشل الإرسال لـ: **${totalFailed}** عضو\n` +
      `نسبة النجاح: **${finalPct}%**`
    );

    sentInSession.forEach(id => sentTo.add(id));
    saveSentTo();

  } catch (err) {
    console.error("Broadcast error:", err);
    await replyOrEdit(progressMsg, `حدث خطأ في عملية النشر:\n\`${err.message}\``);
  } finally {
    broadcastQueue.delete(guild.id);
  }
}

mainClient.login(mainToken).catch(() => process.exit(1));
