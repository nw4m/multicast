/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
  name: "listbots",
  async execute({ message, tr, subClients, makeInviteLink }) {
    if (!message.guild || subClients.size === 0)
      return message.reply(tr.noBotsInGuild);
    let idx = 1;
    for (const [id, sub] of subClients) {
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`kick_bot_${id}`)
          .setLabel(tr.listBotsKick(idx))
          .setStyle(ButtonStyle.Danger)
      );
      await message.channel.send({
        content: `${idx++}. [${makeInviteLink(id)}] - ${sub.guilds.cache.has(message.guild.id) ? tr.listBotsInside : tr.listBotsOutside}`,
        components: [row],
      });
    }
  },
};
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
