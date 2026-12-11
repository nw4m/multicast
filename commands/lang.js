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
