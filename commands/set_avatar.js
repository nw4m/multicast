/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
module.exports = {
  name: "set_avatar",
  async execute({ message, args, tr, subClients }) {
    const url = args[1];
    if (!url) return message.reply(tr.setAvatarNoArg);
    let count = 0;
    for (const sub of subClients.values())
      try { await sub.user.setAvatar(url); count++; } catch {}
    return message.reply(tr.setAvatarDone(count));
  },
};
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
