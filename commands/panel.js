const { MessageFlags } = require("discord.js");
const { buildControlPanel } = require("../panel");

module.exports = {
  name: "panel",
  aliases: ["embtest"],
  async execute({ message, tr, subClients }) {
    await message.reply({
      components: [buildControlPanel(tr, subClients.size)],
      flags: MessageFlags.IsComponentsV2,
    });
  },
};
