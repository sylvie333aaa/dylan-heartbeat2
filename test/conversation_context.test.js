const test = require("node:test");
const assert = require("node:assert/strict");
const { cleanConversationContent, selectLastRound } = require("../conversation_context");

test("selects only the latest user message and latest assistant reply", () => {
  const selected = selectLastRound([
    { role: "user", content: "旧问题" },
    { role: "assistant", content: "旧回复" },
    { role: "user", content: "新问题" },
    { role: "assistant", content: "新回复" }
  ]);

  assert.deepEqual(selected, [
    { role: "user", content: "新问题" },
    { role: "assistant", content: "新回复" }
  ]);
});

test("removes user profile and memory blocks from selected round", () => {
  const selected = selectLastRound([
    { role: "user", content: "<user_profile>资料</user_profile>\n<current_time>2026</current_time>\n只聊一句" },
    { role: "assistant", content: "好的" }
  ]);

  assert.deepEqual(selected, [
    { role: "user", content: "只聊一句" },
    { role: "assistant", content: "好的" }
  ]);
});

test("does not select proactive special events as chat replies", () => {
  const selected = selectLastRound([
    { role: "user", content: "最后一句" },
    { role: "assistant", content: "（2026-12-29 10:00 刚刚给用户发了Bark推送：测试）" }
  ]);

  assert.deepEqual(selected, [{ role: "user", content: "最后一句" }]);
});

test("truncates oversized context", () => {
  assert.equal(cleanConversationContent("a".repeat(4000), 1200).length, 1200);
});
