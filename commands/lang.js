/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
module.exports = {
  name: "lang",
  async execute({ message, args, tr, setLang }) {
    const lang = args[1]?.toLowerCase();
    if (lang !== "en" && lang !== "ar")
      return message.reply(tr.langInvalid);
    setLang(lang);
    const newTr = require(`../lang/${lang}`);
    return message.reply(newTr.langChanged(lang));
  },
};
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
