const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { readLastChatAt, recordChatActivity } = require("../activity_state");

test("records and reads the latest chat activity timestamp", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "dylan-activity-"));
  const file = path.join(directory, "activity_state.json");

  try {
    recordChatActivity(file, "test-model");
    const parsed = readLastChatAt(file);
    assert.ok(parsed instanceof Date);
    assert.ok(Date.now() - parsed.getTime() < 1000);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
