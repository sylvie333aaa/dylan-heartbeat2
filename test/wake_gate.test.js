const test = require("node:test");
const assert = require("node:assert/strict");
const { isInHourWindow, lastRoundFingerprint, shouldSkipUnchangedModelCall } = require("../wake_gate");

test("supports a cross-midnight window from 23:00 to 09:00", () => {
  assert.equal(isInHourWindow(23, 23, 9), true);
  assert.equal(isInHourWindow(2, 23, 9), true);
  assert.equal(isInHourWindow(8, 23, 9), true);
  assert.equal(isInHourWindow(9, 23, 9), false);
  assert.equal(isInHourWindow(22, 23, 9), false);
});

test("skips only unchanged rounds inside the configured window", () => {
  const base = {
    startHour: 23,
    endHour: 9,
    currentFingerprint: "same",
    savedFingerprint: "same"
  };
  assert.equal(shouldSkipUnchangedModelCall({ ...base, hour: 2 }), true);
  assert.equal(shouldSkipUnchangedModelCall({ ...base, hour: 22 }), false);
  assert.equal(shouldSkipUnchangedModelCall({ ...base, hour: 2, currentFingerprint: "changed" }), false);
});

test("changes fingerprint when the last round changes", () => {
  const first = lastRoundFingerprint([
    { role: "user", content: "旧消息" },
    { role: "assistant", content: "旧回复" }
  ]);
  const second = lastRoundFingerprint([
    { role: "user", content: "新消息" },
    { role: "assistant", content: "新回复" }
  ]);
  assert.notEqual(first, second);
});
