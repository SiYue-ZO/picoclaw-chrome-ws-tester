(function () {
  const PANEL_ID = "picoclaw-ws-tester-panel";

  if (window.__PICOCLAW_WS_TESTER__ && document.getElementById(PANEL_ID)) {
    document.getElementById(PANEL_ID).style.display = "block";
    return;
  }

  const style = document.createElement("style");
  style.textContent = `
    #${PANEL_ID} {
      position: fixed;
      right: 16px;
      bottom: 16px;
      z-index: 2147483647;
      width: 380px;
      max-height: calc(100vh - 32px);
      overflow: hidden;
      border: 1px solid #d9e2ec;
      border-radius: 18px;
      background: #fffdf8;
      box-shadow: 0 24px 70px rgba(15, 23, 42, 0.25);
      color: #102a43;
      font: 13px/1.45 "Segoe UI", "PingFang SC", sans-serif;
    }
    #${PANEL_ID} * { box-sizing: border-box; }
    #${PANEL_ID} .hdr {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 14px;
      background: linear-gradient(135deg, #0f766e, #155e75);
      color: #fff;
    }
    #${PANEL_ID} .ttl { font-size: 15px; font-weight: 700; }
    #${PANEL_ID} .sub { font-size: 11px; opacity: 0.85; }
    #${PANEL_ID} .body {
      padding: 12px;
      display: grid;
      gap: 10px;
      max-height: calc(100vh - 94px);
      overflow: auto;
    }
    #${PANEL_ID} .row {
      display: grid;
      gap: 6px;
    }
    #${PANEL_ID} .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    #${PANEL_ID} label {
      font-weight: 600;
      color: #334e68;
    }
    #${PANEL_ID} input, #${PANEL_ID} textarea {
      width: 100%;
      border: 1px solid #cbd2d9;
      border-radius: 10px;
      background: #fff;
      color: #102a43;
      padding: 9px 10px;
      font: inherit;
    }
    #${PANEL_ID} textarea {
      min-height: 72px;
      resize: vertical;
      font-family: Consolas, "Courier New", monospace;
    }
    #${PANEL_ID} .actions {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }
    #${PANEL_ID} button {
      border: 0;
      border-radius: 999px;
      padding: 9px 10px;
      background: #0f766e;
      color: #fff;
      font: inherit;
      cursor: pointer;
    }
    #${PANEL_ID} button.alt { background: #475569; }
    #${PANEL_ID} button.warn { background: #b45309; }
    #${PANEL_ID} button.danger { background: #b91c1c; }
    #${PANEL_ID} button:hover { filter: brightness(0.95); }
    #${PANEL_ID} .status {
      padding: 9px 10px;
      border-radius: 12px;
      background: #e0f2fe;
      color: #075985;
      font-weight: 600;
    }
    #${PANEL_ID} .meta {
      padding: 9px 10px;
      border-radius: 12px;
      background: #f8fafc;
      color: #475569;
      font-family: Consolas, "Courier New", monospace;
      word-break: break-all;
    }
    #${PANEL_ID} pre {
      margin: 0;
      min-height: 180px;
      max-height: 320px;
      overflow: auto;
      border-radius: 12px;
      background: #0f172a;
      color: #dbeafe;
      padding: 12px;
      font: 12px/1.45 Consolas, "Courier New", monospace;
      white-space: pre-wrap;
      word-break: break-word;
    }
    #${PANEL_ID} .tiny {
      color: #64748b;
      font-size: 12px;
    }
  `;

  const panel = document.createElement("section");
  panel.id = PANEL_ID;
  panel.innerHTML = `
    <div class="hdr">
      <div>
        <div class="ttl">PicoClaw WS Tester</div>
        <div class="sub">在 Launcher 页面里测试 WebSocket</div>
      </div>
      <button id="${PANEL_ID}-close" class="danger" type="button">关闭</button>
    </div>
    <div class="body">
      <div class="status" id="${PANEL_ID}-status">等待获取 token</div>
      <div class="row">
        <label for="${PANEL_ID}-origin">Launcher Origin</label>
        <input id="${PANEL_ID}-origin" value="${location.origin}">
      </div>
      <div class="grid">
        <div class="row">
          <label for="${PANEL_ID}-session">Session ID</label>
          <input id="${PANEL_ID}-session">
        </div>
        <div class="row">
          <label for="${PANEL_ID}-ws">WS URL</label>
          <input id="${PANEL_ID}-ws" readonly>
        </div>
      </div>
      <div class="row">
        <label for="${PANEL_ID}-token">Pico Token</label>
        <input id="${PANEL_ID}-token" readonly>
      </div>
      <div class="actions">
        <button id="${PANEL_ID}-get-token" type="button">获取 Token</button>
        <button id="${PANEL_ID}-connect" type="button">连接</button>
        <button id="${PANEL_ID}-disconnect" class="alt" type="button">断开</button>
        <button id="${PANEL_ID}-send" type="button">发送消息</button>
        <button id="${PANEL_ID}-ping" class="warn" type="button">Ping</button>
        <button id="${PANEL_ID}-clear" class="alt" type="button">清空日志</button>
      </div>
      <div class="row">
        <label for="${PANEL_ID}-message">消息内容</label>
        <textarea id="${PANEL_ID}-message">Hello PicoClaw!</textarea>
      </div>
      <div class="meta" id="${PANEL_ID}-meta">尚未获取 token</div>
      <div class="tiny">如果拿到 302 或被重定向到登录页，请先在这个页面里完成 Launcher 登录。</div>
      <pre id="${PANEL_ID}-log"></pre>
    </div>
  `;

  document.documentElement.appendChild(style);
  document.documentElement.appendChild(panel);

  const state = {
    ws: null,
    picoInfo: null
  };

  const sessionInput = document.getElementById(`${PANEL_ID}-session`);
  const originInput = document.getElementById(`${PANEL_ID}-origin`);
  const tokenInput = document.getElementById(`${PANEL_ID}-token`);
  const wsInput = document.getElementById(`${PANEL_ID}-ws`);
  const messageInput = document.getElementById(`${PANEL_ID}-message`);
  const statusEl = document.getElementById(`${PANEL_ID}-status`);
  const metaEl = document.getElementById(`${PANEL_ID}-meta`);
  const logEl = document.getElementById(`${PANEL_ID}-log`);

  sessionInput.value = `chrome-ext-${Date.now()}`;

  function setStatus(message) {
    statusEl.textContent = message;
  }

  function log(title, payload) {
    const lines = [`[${new Date().toISOString()}] ${title}`];
    if (payload !== undefined) {
      if (typeof payload === "string") {
        lines.push(payload);
      } else {
        lines.push(JSON.stringify(payload, null, 2));
      }
    }
    logEl.textContent = `${lines.join("\n")}\n\n${logEl.textContent}`;
  }

  function buildSessionId() {
    const value = sessionInput.value.trim();
    if (value) {
      return value;
    }
    const generated = `chrome-ext-${Date.now()}`;
    sessionInput.value = generated;
    return generated;
  }

  async function fetchPicoInfo() {
    const origin = originInput.value.trim() || location.origin;
    const response = await fetch(`${origin}/api/pico/token`, {
      credentials: "include",
      redirect: "follow"
    });

    if (response.redirected) {
      throw new Error(`请求被重定向到 ${response.url}，通常说明当前页面还没有有效登录态`);
    }

    if (response.status === 401) {
      throw new Error("Launcher 登录态无效，请先重新登录");
    }

    if (!response.ok) {
      throw new Error(`获取 Pico token 失败: ${response.status}`);
    }

    const info = await response.json();
    if (!info.enabled) {
      throw new Error("Pico WebSocket 通道未启用");
    }

    state.picoInfo = info;
    tokenInput.value = info.token || "";
    wsInput.value = info.ws_url || "";
    metaEl.textContent = `ws_url=${info.ws_url} | enabled=${String(info.enabled)}`;
    setStatus("已获取 token，可以开始连接");
    log("pico token ready", info);
    return info;
  }

  async function connect() {
    const info = state.picoInfo || await fetchPicoInfo();
    const sessionId = buildSessionId();

    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      setStatus("WebSocket 已连接");
      return;
    }

    const wsUrl = `${info.ws_url}?session_id=${encodeURIComponent(sessionId)}`;
    const ws = new WebSocket(wsUrl, [`token.${info.token}`]);
    state.ws = ws;

    ws.addEventListener("open", () => {
      setStatus("WebSocket 已连接");
      log("ws open", { ws_url: wsUrl, session_id: sessionId });
    });

    ws.addEventListener("message", (event) => {
      try {
        log("ws message", JSON.parse(event.data));
      } catch {
        log("ws message", event.data);
      }
    });

    ws.addEventListener("error", () => {
      setStatus("WebSocket 连接或通信发生错误");
      log("ws error");
    });

    ws.addEventListener("close", (event) => {
      setStatus(`WebSocket 已关闭 (${event.code})`);
      log("ws close", { code: event.code, reason: event.reason });
      state.ws = null;
    });
  }

  function sendPacket(packet) {
    if (!state.ws || state.ws.readyState !== WebSocket.OPEN) {
      throw new Error("WebSocket 尚未连接");
    }
    state.ws.send(JSON.stringify(packet));
    log("client -> server", packet);
  }

  function sendText() {
    const content = messageInput.value.trim();
    if (!content) {
      throw new Error("消息内容不能为空");
    }

    sendPacket({
      type: "message.send",
      id: `req-${Date.now()}`,
      session_id: buildSessionId(),
      timestamp: Date.now(),
      payload: {
        content
      }
    });
  }

  function ping() {
    sendPacket({
      type: "ping",
      id: `ping-${Date.now()}`,
      timestamp: Date.now(),
      payload: {}
    });
  }

  function disconnect() {
    if (!state.ws) {
      setStatus("当前没有活动中的 WebSocket");
      return;
    }
    state.ws.close(1000, "manual-close");
  }

  document.getElementById(`${PANEL_ID}-close`).addEventListener("click", () => {
    if (state.ws) {
      state.ws.close(1000, "panel-close");
    }
    panel.remove();
    style.remove();
    delete window.__PICOCLAW_WS_TESTER__;
  });

  document.getElementById(`${PANEL_ID}-get-token`).addEventListener("click", async () => {
    try {
      await fetchPicoInfo();
    } catch (error) {
      setStatus(error.message);
      log("token error", { message: error.message });
    }
  });

  document.getElementById(`${PANEL_ID}-connect`).addEventListener("click", async () => {
    try {
      await connect();
    } catch (error) {
      setStatus(error.message);
      log("connect error", { message: error.message });
    }
  });

  document.getElementById(`${PANEL_ID}-disconnect`).addEventListener("click", () => {
    disconnect();
  });

  document.getElementById(`${PANEL_ID}-send`).addEventListener("click", () => {
    try {
      sendText();
    } catch (error) {
      setStatus(error.message);
      log("send error", { message: error.message });
    }
  });

  document.getElementById(`${PANEL_ID}-ping`).addEventListener("click", () => {
    try {
      ping();
    } catch (error) {
      setStatus(error.message);
      log("ping error", { message: error.message });
    }
  });

  document.getElementById(`${PANEL_ID}-clear`).addEventListener("click", () => {
    logEl.textContent = "";
    setStatus("日志已清空");
  });

  window.__PICOCLAW_WS_TESTER__ = {
    panelId: PANEL_ID
  };

  setStatus("测试面板已注入，先点击“获取 Token”");
  log("tester ready", { origin: location.origin });
})();
