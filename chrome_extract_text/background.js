chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "extract-readable-text",
    title: "Extract Readable Text",
    contexts: ["page"]
  });
});

function extractAndSave() {
  const raw = document.body ? document.body.innerText : "";
  const cleaned = raw.replace(/\n{3,}/g, "\n\n").trim();

  const safeTitle = (document.title || "page")
    .replace(/[\\/:*?"<>|]/g, "_")
    .trim()
    .slice(0, 80);

  const blob = new Blob([cleaned], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${safeTitle}_text.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function runOnTab(tab) {
  if (!tab || !tab.id) return;
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: extractAndSave
  });
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "extract-readable-text") {
    runOnTab(tab);
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command === "extract-text") {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    runOnTab(tab);
  }
});