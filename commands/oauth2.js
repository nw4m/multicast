module.exports = {
  name: "oauth2",
  async execute({ message, subClients, mainClient, makeInviteLink }) {
    const pairs = [{ id: mainClient.user.id }, ...Array.from(subClients.keys()).map(id => ({ id }))];
    let batch = [];
    for (let i = 0; i < pairs.length; i++) {
      batch.push(`${i + 1} - <@${pairs[i].id}> - ${makeInviteLink(pairs[i].id)}`);
      if (batch.length === 5 || i === pairs.length - 1) {
        await message.channel.send(batch.join("\n"));
        batch = [];
      }
    }
  },
};
