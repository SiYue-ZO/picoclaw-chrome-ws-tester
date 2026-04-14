# PicoClaw WS Tester Chrome Extension

> 基于 2026/4/13 main

这是一个最小可测试的 Chrome 扩展示例，用来在 Launcher 页面里调试 PicoClaw WebSocket。

## 为什么这个扩展不在 popup 里直接建连

扩展自己的 `popup` 来源是 `chrome-extension://...`，它不等同于 Launcher 页面。

如果直接在 `popup` 里写：

```javascript
fetch("/api/pico/token")
```

它并不会像在 Launcher 页面控制台里那样自然复用登录态。

因此这个示例的做法是：

1. 在 Chrome 里打开并登录 Launcher 页面。
2. 通过扩展 `popup` 把测试面板注入到 Launcher 页面。
3. 在页面右下角面板里获取 token、连接 WebSocket、发送消息。

## 文件说明

- `manifest.json`: Manifest V3 配置
- `popup.html` / `popup.css` / `popup.js`: 扩展弹窗
- `inject.js`: 注入到 Launcher 页面的测试面板

## 安装方式

1. 打开 Chrome。
2. 访问 `chrome://extensions/`。
3. 打开右上角“开发者模式”。
4. 点击“加载已解压的扩展程序”。
5. 选择本目录 `examples/chrome-pico-ws-tester`。

## 使用方式

1. 在 Chrome 中打开 `http://127.0.0.1:18800/`。
2. 先完成 Launcher 登录。
3. 点击扩展图标。
4. 点击“注入测试面板”。
5. 在页面右下角面板里按顺序点击：
   - `获取 Token`
   - `连接`
   - `发送消息`
   - `Ping`

## 预期结果

- `获取 Token` 后会显示 `ws_url` 和 Pico token。
- `连接` 后状态会变成“WebSocket 已连接”。
- `发送消息` 后日志里会出现 `client -> server` 和服务端返回消息。
- `Ping` 后应能看到 `pong` 或等价的回包。

## 当前限制

- 这个示例主要用于本地联调，不是正式产品插件。
- 默认只假设 Launcher 在 `http://127.0.0.1:18800/` 或 `http://localhost:18800/`。
- 如果你需要直接在扩展后台或 popup 中调接口，后续要单独处理 cookie、CORS 和会话传递问题。
