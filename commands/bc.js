module.exports = {
  name: "bc",
  async execute({ message, tr, awaitingResponses }) {
    const reply = await message.reply(tr.bcPrompt);
    const timer = setTimeout(() => {
      if (awaitingResponses.has(message.author.id)) {
        awaitingResponses.delete(message.author.id);
        reply.edit(tr.bcTimeout).catch(() => {});
      }
    }, 10000);
    awaitingResponses.set(message.author.id, { type: "broadcast", mode: "all", timer, reply });
  },
};
