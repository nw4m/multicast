module.exports = {
  name: "restart",
  async execute({ message, tr, subClients, startAllSubClients }) {
    subClients.forEach(c => c.destroy());
    subClients.clear();
    startAllSubClients(tr);
    return message.reply(tr.restartDone);
  },
};
