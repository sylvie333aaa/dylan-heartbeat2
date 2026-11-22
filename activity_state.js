const fs = require("fs");
const { writeJsonAtomicSync } = require("./runtime_paths");

function recordChatActivity(filePath, model = "") {
  try {
    writeJsonAtomicSync(filePath, {
      lastChatAt: new Date().toISOString(),
      model: String(model || "")
    });
  } catch (error) {
    console.warn("记录聊天活动时间失败：", error.message || error);
  }
}

function readLastChatAt(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const parsed = new Date(data.lastChatAt);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  } catch {
    return null;
  }
}

module.exports = { readLastChatAt, recordChatActivity };
