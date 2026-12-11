/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
module.exports = {
  name: "ban",
  async execute({ message, tr, bannedBots, state }) {
    if (bannedBots.size === 0) return message.reply(tr.noBanned);
    const lines = [tr.bannedList];
    const bannedTokens = [];
    bannedBots.forEach((info) => {
      lines.push(tr.bannedEntry(info.tag, info.token));
      bannedTokens.push(info.token);
    });
    state.tokensData.subtokens = state.tokensData.subtokens.filter(tok => !bannedTokens.includes(tok));
    state.saveTokens();
    bannedBots.clear();
    return message.reply(lines.join("\n"));
  },
};
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
