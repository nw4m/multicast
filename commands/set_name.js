/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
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
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
