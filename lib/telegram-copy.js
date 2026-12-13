export const telegramCopy = {
  start:
    "ဟိုင်းရှင့် 💕\nကျွန်မက Phat Hmat Tway ရဲ့ ကူညီသူလေးပါနော်။\nAdmin ထဲက Telegram မှာ ဂဏန်း ၆ လုံး ကုဒ် ထုတ်ပြီး ဒီမှာ ပို့ပေးပါ။ ပို့ပြီးရင် ချိတ်ပေးမယ် ✨\n\nချိတ်ပြီးရင် /help လို့ ပို့ရင် လုပ်နိုင်တာတွေ ပြောပြမယ်နော်။",
  help:
    [
      "ကျွန်မ လုပ်ပေးနိုင်တာတွေပါ ရှင့် 💕",
      "",
      "/help — ဒီစာရင်း",
      "/ping — ဘော့ အသက်ရှိလား စစ်မယ်",
      "/today သို့ ယနေ့ သို့ စာရင်း — ဒီနေ့က လာလည်သူ၊ ဝယ်ယူမှု၊ အကောင့်",
      "/buys — နောက်ဆုံး ဝယ်ယူမှု ၁၀ ခု",
      "/users — အကောင့် စုစုပေါင်း",
      "/drafts — မထုတ်ရသေးတဲ့ စာအုပ် အရေအတွက်",
      "",
      "ကျွန်မ ကိုယ်တိုင် ပို့ပေးမှာ:",
      "• ငွေလွှဲ screenshot ရောက်ရင် Approve / Decline",
      "• စာအုပ်ဝယ်တိုင်း ပြောပြမယ်",
      "• မိနစ် ၁၀ ပိုင်းထဲ ဝယ်များရင် QR စစ်ခိုင်းမယ်",
      "• အကောင့်အသစ် ဖွင့်ရင် ပြောမယ်",
      "• ဈေးပြောင်းရင် ပြောမယ်",
      "• ည ၉ နာရီမှာ မနေ့က စာရင်း",
      "• တနင်္ဂနွေမှာ Weekly picks သတိပေးမယ်",
    ].join("\n"),
  invalidCode:
    "ကုဒ်လေး မမှန်သေးဘူး ရှင့် 🥺\nသက်တမ်းကုန်သွားတာလည်း ဖြစ်နိုင်တယ်။ Admin → Telegram မှာ ကုဒ်အသစ် ထုတ်ပြီး ပြန်ပို့ပေးနော်။",
  connected:
    "ချိတ်ပြီးပြီရှင့် 🎉\nဒီကနေ စာအုပ်ဝယ်တိုင်း ပြောပြမယ်။ နေ့စဉ် လာရောက်သူ အရေအတွက်လည်း ပို့ပေးမယ်နော် 💕\nဘာတွေ လုပ်လို့ရလဲ သိချင်ရင် /help ပို့လိုက်ပါ။",
  unknown:
    "နားမလည်သေးဘူး ရှင့် 🥺\n/help ပို့ပြီး ကြည့်ပေးနော်။",
  ping: "ရှိပါတယ်ရှင့် ✨ ကျွန်မ ဒီမှာပဲ ရှိတယ်နော်။",
  notAdmin: "ဒီချတ်က Admin နဲ့ မချိတ်ရသေးဘူး ရှင့်။ အရင်ဆုံး ကုဒ်လေး ပို့ပေးနော်။",
  purchase({ title, amount, email }) {
    return ["ဝယ်ပြီးသွားပြီရှင့် 🛍️", `စာအုပ်: ${title}`, `ဈေး: ${amount} ကျပ်`, `ဝယ်သူ: ${email}`].join("\n")
  },
  paymentReview({ title, amount, email }) {
    return [
      "ငွေလွှဲ စစ်ပေးပါရှင့် 🧾",
      `စာအုပ်: ${title}`,
      `ဈေး: ${amount} ကျပ်`,
      `အကောင့်: ${email}`,
      "",
      "Approve နှိပ်ရင် စာအုပ် ဖွင့်ပေးမယ်။ Decline နှိပ်ရင် ပယ်မယ်။",
    ].join("\n")
  },
  paymentApproved({ title, email }) {
    return `အတည်ပြုပြီးပြီရှင့် ✅\n${title}\n${email}\nစာအုပ် ဝယ်ပြီးသား အဖြစ် သိမ်းပြီးပါပြီ။`
  },
  paymentDeclined({ title, email }) {
    return `ပယ်လိုက်ပြီရှင့် ❌\n${title}\n${email}\nဒီငွေလွှဲကို လက်မခံပါ။`
  },
  paymentAlready: "ဒီအမှာကို စစ်ပြီးသားပါရှင့်။",
  paymentMissing: "ဒီငွေလွှဲ စာရင်း မတွေ့ဘူးရှင့်။",
  notAdminButton: "Approve / Decline က Admin ချတ်ကပဲ နှိပ်လို့ရတယ်ရှင့်။",
  burst(count) {
    return `သတိပေးချက်နော် ⚠️\nမိနစ် ၁၀ ပိုင်းထဲ ဝယ်ယူမှု ${count} ခု ရှိသွားပြီ။ QR လွှဲငွေတွေ လိုက်စစ်ပေးပါရှင့်။`
  },
  signup(email) {
    return `အကောင့်အသစ် ဖွင့်တယ်ရှင့် 🌸\nအီးမေးလ်: ${email}`
  },
  priceChange({ title, from, to }) {
    return `ဈေးပြောင်းပြီးပြီရှင့် 💸\n${title}\n${from} ကျပ် → ${to} ကျပ်`
  },
  unpublished({ title }) {
    return `စာအုပ်လေး ခဏ ချထားလိုက်ပြီရှင့် 📚\n${title}`
  },
  daily({ reportDay, visitors, purchases, signups, drafts, weekly, sunday }) {
    const lines = [
      "ဒီနေ့ စာရင်းလေးပါ ရှင့် 📊",
      `နေ့: ${reportDay} (မြန်မာစံတော်ချိန်)`,
      `လာလည်သူ: ${visitors} ယောက်`,
      `ဝယ်ယူမှု: ${purchases} ခု`,
      `အကောင့်အသစ်: ${signups} ခု`,
      `မထုတ်ရသေးသော စာအုပ်: ${drafts} အုပ်`,
      `Weekly picks: ${weekly} အုပ်`,
    ]
    if (sunday) {
      lines.push("", "တနင်္ဂနွေ ရောက်ပြီနော် 🗓️", "ပင်မစာမျက်နှာ Weekly picks ကို ပြောင်းပေးဖို့ မမေ့ပါနဲ့ 💕")
    } else {
      lines.push("ဒီနေ့လည်း ကောင်းကောင်း ရောက်နေတယ်နော် ✨")
    }
    return lines.join("\n")
  },
  today(stats) {
    return [
      `ဒီနေ့ စာရင်းပါ ရှင့် ✨ (${stats.today})`,
      `လာလည်သူ: ${stats.visitors} ယောက်`,
      `ဝယ်ယူမှု: ${stats.purchases} ခု`,
      `အကောင့်အသစ်: ${stats.signups} ခု`,
      `အကောင့်စုစုပေါင်း: ${stats.accounts} ခု`,
      `မူကြမ်း: ${stats.drafts} အုပ်`,
      `Weekly picks: ${stats.weekly} အုပ်`,
    ].join("\n")
  },
  users(count) {
    return `အခု အကောင့် ${count} ခု ရှိနေတယ်ရှင့် 👥`
  },
  drafts(count) {
    return count
      ? `မထုတ်ရသေးတဲ့ စာအုပ် ${count} အုပ် ရှိသေးတယ်ရှင့် 📝`
      : "မူကြမ်း မရှိတော့ဘူးရှင့်၊ အကုန် ထုတ်ပြီးပါပြီ ✨"
  },
  buys(rows) {
    if (!rows.length) return "ဝယ်ယူမှု မရှိသေးဘူးရှင့် 🛒"
    const list = rows
      .map((row, index) => {
        const when = row.created_at ? new Date(row.created_at).toLocaleString("en-GB", { timeZone: "Asia/Yangon" }) : ""
        const price = Number(row.price_mmk || 0).toLocaleString("en-US")
        return `${index + 1}. ${row.book_title} — ${price} ကျပ်\n${when}`
      })
      .join("\n")
    return `နောက်ဆုံး ဝယ်ယူမှုတွေပါ ရှင့် 🛍️\n${list}`
  },
}

export function parseAdminCommand(text) {
  const raw = String(text || "").trim()
  const lowered = raw.replace(/^\/([a-z]+)(?:@[A-Za-z0-9_]+)?/i, (_, name) => `/${name.toLowerCase()}`)
  if (/^\/help$/i.test(lowered) || lowered === "အကူအညီ") return "help"
  if (/^\/ping$/i.test(lowered) || lowered === "ရှိလား") return "ping"
  if (/^\/today$/i.test(lowered) || lowered === "ယနေ့" || lowered === "စာရင်း") return "today"
  if (/^\/buys$/i.test(lowered) || lowered === "ဝယ်ယူမှု") return "buys"
  if (/^\/users$/i.test(lowered) || lowered === "အကောင့်") return "users"
  if (/^\/drafts$/i.test(lowered) || lowered === "မူကြမ်း") return "drafts"
  if (/^\/start/i.test(lowered)) return "start"
  return ""
}
