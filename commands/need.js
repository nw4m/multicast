module.exports = {
  name: "need",
  async execute({ message, tr }) {
    if (!message.guild) return message.reply(tr.guildOnly);
    const recommended = Math.ceil(message.guild.memberCount / 50);
    return message.reply(tr.needResult(message.guild.memberCount, recommended));
  },
};
