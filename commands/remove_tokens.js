/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
module.exports = {
  name: "remove_tokens",
  async execute({ message, tr, subClients, state }) {
    state.tokensData.subtokens = [];
    state.saveTokens();
    for (const c of subClients.values()) try { c.destroy(); } catch {}
    subClients.clear();
    return message.reply(tr.removeTokensDone);
  },
};
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
