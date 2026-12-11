/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
module.exports = {
  name: "remove_bots",
  async execute({ message, tr, subClients }) {
    if (!message.guild) return message.reply(tr.guildOnly);
    let count = 0;
    for (const c of subClients.values()) {
      const g = c.guilds.cache.get(message.guild.id);
      if (g) try { await g.leave(); count++; } catch {}
    }
    return message.reply(tr.removeBotsDone(count));
  },
};
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
