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
