/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
const fs   = require("fs");
const path = require("path");

const ENV_PATH         = path.join(__dirname, ".env");
const TOKENS_PATH      = path.join(__dirname, "tokens.json");
const ASSIGNMENTS_PATH = path.join(__dirname, "assignments.json");

let tokensData = { subtokens: [] };
let sentTo     = new Set();

function loadTokens() {
  if (!fs.existsSync(TOKENS_PATH)) {
    fs.writeFileSync(TOKENS_PATH, JSON.stringify({ subtokens: [] }, null, 2));
  }
  try {
    tokensData = JSON.parse(fs.readFileSync(TOKENS_PATH, "utf8"));
    tokensData.subtokens = tokensData.subtokens || [];
  } catch (err) {
    throw new Error(`tokens.json corrupted: ${err.message}`);
  }
}

function saveTokens() {
  fs.writeFileSync(TOKENS_PATH, JSON.stringify({ subtokens: tokensData.subtokens }, null, 2));
}

function loadSentTo() {
  if (!fs.existsSync(ASSIGNMENTS_PATH)) return;
  try {
    const data = JSON.parse(fs.readFileSync(ASSIGNMENTS_PATH, "utf8"));
    sentTo = new Set(data.sentTo || []);
  } catch {
    sentTo = new Set();
  }
}

function saveSentTo() {
  fs.writeFileSync(ASSIGNMENTS_PATH, JSON.stringify({ sentTo: Array.from(sentTo) }, null, 2));
}

function saveLang(lang) {
  let raw = fs.readFileSync(ENV_PATH, "utf8");
  if (/^LANG=/m.test(raw)) {
    raw = raw.replace(/^LANG=.*/m, `LANG=${lang}`);
  } else {
    raw = raw.trimEnd() + `\nLANG=${lang}\n`;
  }
  fs.writeFileSync(ENV_PATH, raw);
}

module.exports = {
  get tokensData()  { return tokensData; },
  get sentTo()      { return sentTo; },
  loadTokens,
  saveTokens,
  loadSentTo,
  saveSentTo,
  saveLang,
};
/**
 * Copyright (c) 2026 wisky
 * Code by nw4m 
 * MIT License
 *  github.com/nw4m/multicast
 */
