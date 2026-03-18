# MCP Server Native

从零开始用 Node.js 原生实现的 MCP (Model Context Protocol) Server。

## 🎯 项目目标

- ✅ 不依赖任何 MCP 库，完全原生实现
- ✅ 遵循 MCP 协议规范（JSON-RPC 2.0）
- ✅ 支持 Tools、Resources、Prompts 三大核心功能
- ✅ 使用官方 `@modelcontextprotocol/inspector` 验证

## 📦 项目结构

```
mcp-server-native/
├── src/
│   ├── index.js          # 入口文件
│   ├── server.js         # MCP Server 核心实现
│   ├── tools.js          # 示例工具集
│   └── resources.js      # 示例资源和提示词
├── tests/
│   └── test.js           # 自动化测试脚本
├── package.json
└── README.md
```

## 🚀 快速开始

### 1. 安装依赖

```bash
cd /root/.openclaw/workspace/projects/mcp-server-native
npm install
```

### 2. 运行测试

```bash
npm test
```

### 3. 使用官方 Inspector 验证

```bash
npm run inspect
```

这会打开 MCP Inspector UI，可以：
- 查看服务器信息
- 浏览可用工具
- 手动调用工具测试
- 查看资源和提示词

### 4. 直接运行服务器

```bash
npm start
```

服务器会通过 stdio 进行通信，适合被其他程序调用。

## 🛠️ 实现的功能

### MCP 协议方法

| 方法 | 状态 | 描述 |
|------|------|------|
| `initialize` | ✅ | 初始化连接 |
| `notifications/initialized` | ✅ | 客户端初始化完成通知 |
| `tools/list` | ✅ | 列出所有可用工具 |
| `tools/call` | ✅ | 调用指定工具 |
| `resources/list` | ✅ | 列出所有资源 |
| `resources/read` | ✅ | 读取资源内容 |
| `prompts/list` | ✅ | 列出所有提示词 |
| `prompts/get` | ✅ | 获取提示词模板 |
| `ping` | ✅ | 心跳检测 |
| `notifications/message` | ✅ | 日志通知 |

### 内置工具

| 工具名 | 描述 |
|--------|------|
| `echo` | 回显消息（测试用） |
| `add` | 两数相加 |
| `current_time` | 获取当前时间 |
| `calculate` | 数学表达式计算 |
| `random_number` | 生成随机数 |
| `string_length` | 计算字符串长度 |
| `reverse_string` | 反转字符串 |
| `weather_mock` | 模拟天气查询 |

### 内置资源

- `docs://readme` - 项目说明
- `docs://api` - API 文档

### 内置提示词

- `greeting` - 问候语生成
- `code_review` - 代码审查模板
- `summarize` - 文本摘要模板

## 📖 核心实现解析

### 1. JSON-RPC 2.0 协议

```javascript
// 请求格式
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list",
  "params": {}
}

// 响应格式
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": { ... }
}

// 错误格式
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32601,
    "message": "Method not found"
  }
}
```

### 2. Stdio 传输层

服务器通过 `process.stdin` 接收请求，通过 `process.stdout` 发送响应：

```javascript
// 接收
process.stdin.on('data', (chunk) => {
  const message = JSON.parse(chunk.toString());
  handleRequest(message);
});

// 发送
process.stdout.write(JSON.stringify(response) + '\n');
```

### 3. 工具注册和调用

```javascript
// 注册工具
server.registerTool({
  name: 'echo',
  description: '回显消息',
  inputSchema: {
    type: 'object',
    properties: {
      message: { type: 'string' }
    },
    required: ['message']
  },
  handler: async (args) => {
    return `Echo: ${args.message}`;
  }
});

// 调用工具
const result = await server.handleToolsCall({
  name: 'echo',
  arguments: { message: 'Hello' }
});
```

## 🔍 验证方法

### 方法 1: 使用 MCP Inspector（推荐）

```bash
npx @modelcontextprotocol/inspector node src/index.js
```

打开浏览器访问显示的 URL，在 UI 中测试所有功能。

### 方法 2: 使用自动化测试

```bash
npm test
```

### 方法 3: 手动发送 JSON-RPC 请求

```bash
echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"clientInfo":{"name":"test","version":"1.0"}}}' | node src/index.js
```

## 📚 学习资源

- [MCP 协议规范](https://modelcontextprotocol.io/)
- [JSON-RPC 2.0 规范](https://www.jsonrpc.org/specification)
- [@modelcontextprotocol/inspector](https://github.com/modelcontextprotocol/inspector)

## 🎓 扩展指南

### 添加新工具

在 `src/tools.js` 中添加：

```javascript
{
  name: 'my_tool',
  description: '我的工具描述',
  inputSchema: {
    type: 'object',
    properties: {
      param1: { type: 'string' }
    },
    required: ['param1']
  },
  handler: async (args) => {
    // 实现逻辑
    return '结果';
  }
}
```

### 添加新资源

在 `src/resources.js` 中添加：

```javascript
{
  uri: 'docs://my-doc',
  name: '我的文档',
  description: '文档描述',
  mimeType: 'text/markdown',
  read: async () => {
    return '文档内容';
  }
}
```

### 添加新提示词

在 `src/resources.js` 中添加：

```javascript
{
  name: 'my_prompt',
  description: '提示词描述',
  arguments: [
    { name: 'arg1', description: '参数描述', required: true }
  ],
  handler: async (args) => {
    return {
      messages: [
        { role: 'user', content: { type: 'text', text: '内容' } }
      ]
    };
  }
}
```

## ⚠️ 注意事项

1. **不要在生产环境使用 `Function()` 执行用户输入** - `calculate` 工具仅用于演示
2. **错误处理** - 生产环境需要更完善的错误处理和日志记录
3. **输入验证** - 建议使用 JSON Schema 验证库进行严格验证
4. **传输层** - 当前仅支持 Stdio，可扩展支持 SSE、WebSocket 等

## 📝 总结

这个项目展示了如何从零开始实现一个符合 MCP 协议的服务器：

- ✅ 完全原生 Node.js 实现，无外部依赖
- ✅ 遵循 JSON-RPC 2.0 和 MCP 协议规范
- ✅ 支持 Tools、Resources、Prompts 完整功能
- ✅ 可通过官方 Inspector 验证
- ✅ 代码结构清晰，易于扩展

通过这个项目，你可以深入理解 MCP 协议的工作原理，为开发更复杂的 AI Agent 系统打下基础。
