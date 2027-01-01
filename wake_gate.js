const crypto = require("crypto");
const fs = require("fs");
const { writeJsonAtomicSync } = require("./runtime_paths");
const { selectLastRound } = require("./conversation_context");

function isInHourWindow(hour, startHour, endHour) {
  const value = Number(hour);
  const start = Number(startHour);
  const end = Number(endHour);
  if (!Number.isFinite(value) || !Number.isFinite(start) || !Number.isFinite(end)) return false;
  if (start === end) return true;
  if (start < end) return value >= start && value < end;
  return value >= start || value < end;
}

function lastRoundFingerprint(messages) {
  const selected = selectLastRound(messages);
  return crypto.createHash("sha256").update(JSON.stringify(selected)).digest("hex");
}

function readWakeGateState(filePath) {
  if (!fs.existsSync(filePath)) return {};
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeWakeGateState(filePath, state) {
  try {
    writeJsonAtomicSync(filePath, state);
  } catch (error) {
    console.warn("保存唤醒门控状态失败：", error.message || error);
  }
}

function shouldSkipUnchangedModelCall({ hour, startHour, endHour, currentFingerprint, savedFingerprint }) {
  return isInHourWindow(hour, startHour, endHour)
    && Boolean(savedFingerprint)
    && savedFingerprint === currentFingerprint;
}

module.exports = {
  isInHourWindow,
  lastRoundFingerprint,
  readWakeGateState,
  shouldSkipUnchangedModelCall,
  writeWakeGateState
};
