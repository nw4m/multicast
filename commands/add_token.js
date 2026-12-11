/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
module.exports = {
  name: "add_token",
  async execute({ message, tr, awaitingResponses }) {
    await message.reply(tr.addTokenPrompt);
    awaitingResponses.set(message.author.id, { type: "add_tokens" });
  },
};
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
