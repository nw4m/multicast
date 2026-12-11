/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
module.exports = {
  missingMainToken:   "MAIN_TOKEN مش موجود في ملف .env , قم بإضافته أولاً.",
  missingOwners:      "OWNERS مش موجود في ملف .env , قم بإضافته أولاً.",
  tokensCreated:      "[INFO] تم إنشاء tokens.json تلقائياً.",
  tokensBroken:       (msg) => `[ERROR] tokens.json تالف أو غير صالح: ${msg}`,
  duplicatesRemoved:  (n)   => `[INFO] أُزيل ${n} توكن مكرر`,

  bcPrompt:           "أكتب رسالتك دلوقتي للكل - معاك عشر ثواني تكتب فيهم :",
  obcPrompt:          "أكتب رسالتك دلوقتي أونلاين بس - معاك عشر ثواني تكتب فيهم :",
  bcTimeout:          "وقفت النشر شكلك كتبت الأمر بلغلط",

  setNameNoArg:       "اكتب الاسم الجديد.",
  setNameDone:        (n) => `تمام، حدثت الأسماء في ${n} بوت فرعي.`,
  setAvatarNoArg:     "حط رابط الصورة.",
  setAvatarDone:      (n) => `تمام، حدثت الصور في ${n} بوت فرعي.`,
  addTokenPrompt:     "ارمي التوكنات هنا :",
  addTokenDone:       (n) => `تم، ضفت ${n} بوت بنجاح.`,
  removeTokensDone:   "مسحت كل التوكنات القديمة ووقفت البوتات.",
  removeBotsDone:     (n) => `طردت ${n} بوت فرعي.`,
  restartDone:        "عملت ريستارت",
  activeBots:         (n) => `البوتات الشغالة دلوقتي: ${n}`,
  noBots:             "مفيش بوتات شغالة",
  noBotsInGuild:      "مفيش بوتات فرعية",
  noBanned:           "مفيش بوتات متبندة",
  bannedList:         "قائمة البوتات المتبندة (تم مسحها من النظام):\n",
  bannedEntry:        (tag, tok) => `- ${tag} | التوكن: \`${tok.substring(0, 20)}***[MASKED]***\``,
  needResult:         (count, rec) => `السيرفر فيه ${count} عضو. محتاج حوالي ${rec} بوت فرعي عشان تخلص بسرعة ومن غير بند.`,
  guildOnly:          "الأمر ده في السيرفر بس.",

  langChanged:        (l) => `تم تغيير اللغة لـ **${l}**.`,
  langInvalid:        "لغة غير صحيحة. استخدم: `lang en` أو `lang ar`.",

  fetchingMembers:    "جاري جلب قائمة الأعضاء...",
  noBotsAvailable:    "مفيش بوتات في السيرفر ده.",
  noMembersFound:     "مفيش أعضاء متاحين للإرسال.",
  broadcastRunning:   "فيه broadcast شغال دلوقتي، استنى يخلص الأول.",
  broadcastStarted:   "بدأت النشر - تابع التحديثات في الشات.",
  broadcastBegin:     "بدأت النشر ...",
  broadcastProgress:  (pct, ok, fail, left, bots) =>
    `**جاري الإرسال... ${pct}%**\n\nنجح: **${ok}** عضو\nفشل: **${fail}** عضو\nمتبقي: **${left}** عضو\nبوتات شغالة: **${bots}**`,
  broadcastDone:      (ok, fail, pct) =>
    `**تم الانتهاء!**\n\nنجح الإرسال لـ: **${ok}** عضو\nفشل الإرسال لـ: **${fail}** عضو\nنسبة النجاح: **${pct}%**`,
  broadcastError:     (msg) => `حدث خطأ في عملية النشر:\n\`${msg}\``,

  botNotFound:        "البوت مش موجود.",
  kickFailed:         "فشل الطرد.",
  kickDone:           (id) => `خرجت البوت <@${id}>.`,
  botsOff:            "وقفت كل البوتات.",
  botsOn:             "جاري تشغيل البوتات...",
  oauthTitle:         "**روابط دعوة البوتات:**\n\n",
  oauthTruncated:     "\n... (روابط كثيرة)",
  nameShort:          "الاسم قصير جداً أو غير صالح.",
  nameDone:           (n, name) => `تم تغيير اسم **${n}** بوت لـ **${name}**`,
  avatarInvalid:      "الرابط غير صالح. يجب أن يبدأ بـ http:// أو https://",
  avatarDone:         (n) => `تم تغيير صورة **${n}** بوت`,
  presenceInvalid:    "الحالة غير صحيحة. استخدم: online / idle / dnd / invisible",
  presenceDone:       (n, s) => `تم تغيير حالة **${n}** بوت لـ **${s}**`,
  activityDone:       (n, a) => `تم تغيير نشاط **${n}** بوت لـ **Playing ${a}**`,
  mustBeInGuild:      "لازم تستخدم الأمر ده في سيرفر.",
  noBotsRunning:      "مفيش بوتات شغالة - شغّلهم أول.",

  panelTitle:         "## لوحة تحكم Slayer\n**عايز تعمل إيه؟**",
  panelStats:         (n) => `**الإحصائيات**\n> البوتات النشطة: **${n}**`,
  panelPlaceholder:   "اختار عايز تعمل إيه",
  panelFooter:        "-# System v5.3 | Developed by [wisky](https://github.com/nw4m/multicast)",
  panelOptions: [
    { label: "نشر للكل",              value: "send_all",    description: "إرسال رسالة لكل الأعضاء" },
    { label: "نشر للمتصلين بس",       value: "send_online", description: "إرسال للأعضاء المتصلين فقط" },
    { label: "تغيير الحالة",          value: "set_presence", description: "تغيير حالة البوتات (online/idle/dnd)" },
    { label: "تغيير النشاط",          value: "set_activity", description: "تغيير نشاط البوتات (Playing...)" },
    { label: "تشغيل/إيقاف البوتات",  value: "toggle_bots", description: "تشغيل أو إيقاف جميع البوتات" },
    { label: "تغيير الأسماء",         value: "set_names",   description: "تغيير أسماء جميع البوتات" },
    { label: "تغيير الصور",           value: "set_avatars", description: "تغيير صور جميع البوتات" },
    { label: "رابط الدعوة",           value: "oauth_links", description: "الحصول على روابط دعوة البوتات" },
  ],

  modalEnterData:       "أدخل البيانات",
  modalNamesTitle:      "تغيير أسماء البوتات",
  modalNamesLabel:      "الاسم الجديد للبوتات",
  modalAvatarsTitle:    "تغيير صور البوتات",
  modalAvatarsLabel:    "رابط الصورة الجديدة",
  modalAvatarsHolder:   "https://example.com/image.png",
  modalBroadcastLabel:  "اكتب الرسالة للإرسال",
  modalPresenceLabel:   "اكتب الحالة (online / idle / dnd / invisible)",
  modalActivityLabel:   "اكتب النشاط (مثال: Minecraft)",
  modalGenericLabel:    "اكتب النص هنا",

  listBotsInside:   "جوه",
  listBotsOutside:  "بره",
  listBotsKick:     (n) => `مسح ${n}`,

  helpTitle:  "**Slayer , قائمة الأوامر**\n",
  helpFooter: "\n-# البريفكس: `{prefix}` | اللغة: `{lang}`",
  helpCommands: (prefix) => [
    { cmd: `${prefix}bc`,             desc: "نشر لكل الأعضاء" },
    { cmd: `${prefix}obc`,            desc: "نشر للأعضاء المتصلين فقط" },
    { cmd: `${prefix}panel`,          desc: "فتح لوحة التحكم" },
    { cmd: `${prefix}active`,         desc: "عرض عدد البوتات الشغالة" },
    { cmd: `${prefix}add_token`,      desc: "إضافة توكنات بوتات فرعية" },
    { cmd: `${prefix}remove_tokens`,  desc: "مسح كل التوكنات وإيقاف البوتات" },
    { cmd: `${prefix}remove_bots`,    desc: "طرد كل البوتات الفرعية من السيرفر" },
    { cmd: `${prefix}listbots`,       desc: "عرض البوتات الفرعية مع أزرار الطرد" },
    { cmd: `${prefix}set_name <اسم>`, desc: "تغيير اسم كل البوتات الفرعية" },
    { cmd: `${prefix}set_avatar <رابط>`, desc: "تغيير صورة كل البوتات الفرعية" },
    { cmd: `${prefix}oauth2`,         desc: "الحصول على روابط دعوة كل البوتات" },
    { cmd: `${prefix}ban`,            desc: "عرض وحذف التوكنات المتبندة" },
    { cmd: `${prefix}need`,           desc: "حساب عدد البوتات المطلوبة" },
    { cmd: `${prefix}restart`,        desc: "إعادة تشغيل كل البوتات الفرعية" },
    { cmd: `${prefix}lang <en|ar>`,   desc: "تغيير لغة البوت" },
    { cmd: `${prefix}help`,           desc: "عرض هذه القائمة" },
  ],
};
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
