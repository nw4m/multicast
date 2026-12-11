/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
module.exports = {
  name: "obc",
  async execute({ message, tr, awaitingResponses }) {
    const reply = await message.reply(tr.obcPrompt);
    const timer = setTimeout(() => {
      if (awaitingResponses.has(message.author.id)) {
        awaitingResponses.delete(message.author.id);
        reply.edit(tr.bcTimeout).catch(() => {});
      }
    }, 10000);
    awaitingResponses.set(message.author.id, { type: "broadcast", mode: "online", timer, reply });
  },
};
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
