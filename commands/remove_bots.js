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
