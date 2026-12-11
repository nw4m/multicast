/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
module.exports = {
  name: "help",
  async execute({ message, tr, PREFIX, currentLang }) {
    const cmds   = tr.helpCommands(PREFIX);
    const lines  = cmds.map(c => `\`${c.cmd}\` , ${c.desc}`);
    const footer = tr.helpFooter
      .replace("{prefix}", PREFIX)
      .replace("{lang}", currentLang);
    return message.reply(tr.helpTitle + lines.join("\n") + footer);
  },
};
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
