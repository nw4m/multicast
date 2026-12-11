/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
const state = require("./state");

const broadcastQueue = new Map();

function splitMessage(text, maxLength = 1000) {
  const result = [];
  for (let i = 0; i < text.length; i += maxLength)
    result.push(text.substring(i, i + maxLength));
  return result;
}

async function replyOrEdit(msg, text) {
  try {
    if (typeof msg.edit === "function")
      await msg.edit({ content: text });
  } catch (e) {
    console.warn("[replyOrEdit]", e.message);
  }
}

async function intelligentBroadcast(workers, guild, text, mode, progressMsg, sendDelay, t) {
  if (broadcastQueue.get(guild.id))
    return replyOrEdit(progressMsg, t.broadcastRunning);

  broadcastQueue.set(guild.id, true);

  try {
    const msgChunks        = splitMessage(text);
    const availableWorkers = workers.filter(w => w.guilds.cache.has(guild.id));

    if (availableWorkers.length === 0)
      return replyOrEdit(progressMsg, t.noBotsAvailable);

    const g = availableWorkers[0].guilds.cache.get(guild.id);
    if (!g) return;

    await replyOrEdit(progressMsg, t.fetchingMembers);

    try {
      let lastId       = undefined;
      let totalFetched = 0;
      while (true) {
        const opts = { limit: 1000 };
        if (lastId) opts.after = lastId;
        const batch = await g.members.list(opts);
        if (batch.size === 0) break;
        totalFetched += batch.size;
        lastId = batch.last()?.id;
        console.log(`[FETCH] batch: ${batch.size} | total: ${totalFetched}`);
        if (batch.size < 1000) break;
      }
    } catch (err) {
      console.warn("[FETCH] members.list failed, using cache:", err.message);
    }

    const members = mode === "all"
      ? g.members.cache.filter(m => !m.user.bot)
      : g.members.cache.filter(m => !m.user.bot && m.presence?.status && m.presence.status !== "offline");

    const memberIds = Array.from(members.keys());
    if (memberIds.length === 0)
      return replyOrEdit(progressMsg, t.noMembersFound);

    const workerCount   = availableWorkers.length;
    const sentInSession = new Set();
    const sentMutex     = new Set();
    let totalSuccess = 0;
    let totalFailed  = 0;

    const updateStats = async () => {
      const done = totalSuccess + totalFailed;
      const pct  = memberIds.length > 0 ? Math.round((done / memberIds.length) * 100) : 0;
      await replyOrEdit(progressMsg, t.broadcastProgress(pct, totalSuccess, totalFailed, memberIds.length - done, workerCount));
    };

    const workerChunks = Array.from({ length: workerCount }, () => []);
    memberIds.forEach((id, idx) => workerChunks[idx % workerCount].push(id));

    const workerTasks = availableWorkers.map(async (worker, wIdx) => {
      for (const memberId of workerChunks[wIdx]) {
        if (sentInSession.has(memberId) || sentMutex.has(memberId)) continue;
        sentMutex.add(memberId);

        let sent = false;

        for (let attempt = 0; attempt < workerCount; attempt++) {
          const tryWorker = availableWorkers[(wIdx + attempt) % workerCount];
          try {
            const targetUser = await tryWorker.users.fetch(memberId).catch(() => null);
            if (!targetUser) continue;

            for (const chunk of msgChunks) {
              await targetUser.send({
                content: `${chunk}\n<@${memberId}>`,
                allowedMentions: { parse: ["users"] },
              });
            }

            sentInSession.add(memberId);
            totalSuccess++;
            sent = true;
            await new Promise(r => setTimeout(r, sendDelay));
            break;

          } catch (err) {
            console.log(`[RETRY] Worker[${wIdx}] → ${memberId}: ${err.message}`);
            if (err.message?.includes("rate limit") || err.retry_after)
              await new Promise(r => setTimeout(r, 15000));
          }
        }

        sentMutex.delete(memberId);
        if (!sent) totalFailed++;

        const done = totalSuccess + totalFailed;
        if (done % (workerCount * 10) === 0) await updateStats();
      }
    });

    await Promise.all(workerTasks);

    const finalPct = memberIds.length > 0 ? Math.round((totalSuccess / memberIds.length) * 100) : 0;
    await replyOrEdit(progressMsg, t.broadcastDone(totalSuccess, totalFailed, finalPct));

    sentInSession.forEach(id => state.sentTo.add(id));
    state.saveSentTo();

  } catch (err) {
    console.error("Broadcast error:", err);
    await replyOrEdit(progressMsg, t.broadcastError(err.message));
  } finally {
    broadcastQueue.delete(guild.id);
  }
}

module.exports = { intelligentBroadcast, replyOrEdit };
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
