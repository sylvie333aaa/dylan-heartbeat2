const { isSpecialEventContent } = require("./special_events");

function cleanConversationContent(content, maxChars = 1200) {
  return String(content || "")
    .replace(/<user_profile>[\s\S]*?<\/user_profile>/gi, "")
    .replace(/<user_memory[\s\S]*?<\/user_memory>/gi, "")
    .replace(/<current_time>[\s\S]*?<\/current_time>/gi, "")
    .replace(/## Memories[\s\S]*$/i, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, maxChars);
}

function selectLastRound(messages) {
  const list = Array.isArray(messages) ? messages : [];
  const realIndexes = [];
  for (let index = 0; index < list.length; index += 1) {
    const msg = list[index];
    if (msg.role !== "user" && msg.role !== "assistant") continue;
    if (msg.role === "assistant" && isSpecialEventContent(msg.content)) continue;
    realIndexes.push(index);
  }

  const lastUserIndex = [...realIndexes].reverse().find(index => list[index].role === "user");
  const lastAssistantIndex = [...realIndexes].reverse().find(index => list[index].role === "assistant");
  const selectedIndexes = [lastUserIndex, lastAssistantIndex]
    .filter(index => index !== undefined)
    .sort((a, b) => a - b);

  return selectedIndexes.map(index => ({
    role: list[index].role,
    content: cleanConversationContent(list[index].content)
  })).filter(item => item.content);
}

module.exports = { cleanConversationContent, selectLastRound };
