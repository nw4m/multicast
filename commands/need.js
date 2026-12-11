/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
module.exports = {
  name: "need",
  async execute({ message, tr }) {
    if (!message.guild) return message.reply(tr.guildOnly);
    const recommended = Math.ceil(message.guild.memberCount / 50);
    return message.reply(tr.needResult(message.guild.memberCount, recommended));
  },
};
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
