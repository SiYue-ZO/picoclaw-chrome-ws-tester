const LAUNCHER_ORIGINS = new Set([
  "http://127.0.0.1:18800",
  "http://localhost:18800"
]);

const tabUrlEl = document.getElementById("tab-url");
const statusEl = document.getElementById("status");
const openLauncherButton = document.getElementById("open-launcher");
const injectTesterButton = document.getElementById("inject-tester");

function setStatus(message, kind) {
  statusEl.textContent = message;
  statusEl.className = `status ${kind || ""}`.trim();
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });
  return tab;
}

function getOrigin(url) {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

async function refreshTabState() {
  const tab = await getActiveTab();
  const url = tab && tab.url ? tab.url : "无法读取当前标签页 URL";
  const origin = getOrigin(tab && tab.url);

  tabUrlEl.textContent = url;

  if (origin && LAUNCHER_ORIGINS.has(origin)) {
    setStatus("当前标签页是 Launcher 页面，可以注入测试面板。", "ok");
    injectTesterButton.disabled = false;
    return;
  }

  injectTesterButton.disabled = false;
  setStatus("当前标签页不是 Launcher 页面。先打开 Launcher，再回到对应标签页注入。", "warn");
}

openLauncherButton.addEventListener("click", async () => {
  await chrome.tabs.create({ url: "http://127.0.0.1:18800/" });
  setStatus("已打开 Launcher 页面。先登录，再回到该页注入测试面板。", "ok");
});

injectTesterButton.addEventListener("click", async () => {
  const tab = await getActiveTab();

  if (!tab || !tab.id) {
    setStatus("找不到可用的活动标签页。", "error");
    return;
  }

  const origin = getOrigin(tab.url);
  if (!origin || !LAUNCHER_ORIGINS.has(origin)) {
    setStatus("请先切到 Launcher 页面标签页，再注入测试面板。", "error");
    return;
  }

  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["inject.js"],
      world: "MAIN"
    });
    setStatus("测试面板已注入。请在页面右下角操作。", "ok");
  } catch (error) {
    setStatus(`注入失败: ${error.message}`, "error");
  }
});

refreshTabState().catch((error) => {
  setStatus(`初始化失败: ${error.message}`, "error");
});
