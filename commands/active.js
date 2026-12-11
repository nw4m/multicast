module.exports = {
  name: "active",
  async execute({ message, tr, subClients }) {
    return message.reply(tr.activeBots(subClients.size));
  },
};
