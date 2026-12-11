module.exports = {
  name: "set_name",
  async execute({ message, args, tr, subClients }) {
    const newName = args.slice(1).join(" ").trim();
    if (!newName) return message.reply(tr.setNameNoArg);
    let count = 0;
    for (const sub of subClients.values())
      try { await sub.user.setUsername(newName); count++; } catch {}
    return message.reply(tr.setNameDone(count));
  },
};
