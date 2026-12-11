/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
module.exports = {
  name: "restart",
  async execute({ message, tr, subClients, startAllSubClients }) {
    subClients.forEach(c => c.destroy());
    subClients.clear();
    startAllSubClients(tr);
    return message.reply(tr.restartDone);
  },
};
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
