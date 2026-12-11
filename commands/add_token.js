module.exports = {
  name: "add_token",
  async execute({ message, tr, awaitingResponses }) {
    await message.reply(tr.addTokenPrompt);
    awaitingResponses.set(message.author.id, { type: "add_tokens" });
  },
};
