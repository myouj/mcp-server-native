/**
 * 示例资源和提示词
 * 
 * 展示 MCP Server 的资源和提示词能力
 */

export function createResources() {
  return [
    {
      uri: 'docs://readme',
      name: '项目说明',
      description: 'MCP Server 的项目说明文档',
      mimeType: 'text/markdown',
      read: async () => {
        return `# MCP Server Native

这是一个从零开始用 Node.js 原生实现的 MCP Server。

## 功能特性

- ✅ JSON-RPC 2.0 协议支持
- ✅ 工具 (Tools) 系统
- ✅ 资源 (Resources) 系统
- ✅ 提示词 (Prompts) 系统
- ✅ Stdio 传输层

## 使用方法

\`\`\`bash
npm install
npm run inspect
\`\`\`
`;
      },
    },

    {
      uri: 'docs://api',
      name: 'API 文档',
      description: 'MCP Server 的 API 参考文档',
      mimeType: 'text/markdown',
      read: async () => {
        return `# API 参考

## 可用工具

| 工具名 | 描述 |
|--------|------|
| echo | 回显消息 |
| add | 数字相加 |
| current_time | 获取当前时间 |
| calculate | 数学计算 |
| random_number | 生成随机数 |
| string_length | 字符串长度 |
| reverse_string | 反转字符串 |
| weather_mock | 模拟天气 |

## MCP 协议方法

- \`initialize\` - 初始化连接
- \`tools/list\` - 列出所有工具
- \`tools/call\` - 调用工具
- \`resources/list\` - 列出所有资源
- \`resources/read\` - 读取资源
- \`prompts/list\` - 列出所有提示词
- \`prompts/get\` - 获取提示词
- \`ping\` - 心跳检测
`;
      },
    },
  ];
}

export function createPrompts() {
  return [
    {
      name: 'greeting',
      description: '生成问候语',
      arguments: [
        {
          name: 'name',
          description: '对方的名字',
          required: true,
        },
        {
          name: 'timeOfDay',
          description: '时间段 (morning/afternoon/evening)',
          required: false,
        },
      ],
      handler: async (args) => {
        const { name, timeOfDay = 'day' } = args;
        
        const greetings = {
          morning: '早上好',
          afternoon: '下午好',
          evening: '晚上好',
          day: '你好',
        };

        const greeting = greetings[timeOfDay] || greetings.day;

        return {
          messages: [
            {
              role: 'user',
              content: {
                type: 'text',
                text: `${greeting}，${name}！有什么我可以帮助你的吗？`,
              },
            },
          ],
        };
      },
    },

    {
      name: 'code_review',
      description: '代码审查提示词模板',
      arguments: [
        {
          name: 'language',
          description: '编程语言',
          required: true,
        },
        {
          name: 'focus',
          description: '审查重点 (security/performance/style)',
          required: false,
        },
      ],
      handler: async (args) => {
        const { language, focus = 'all' } = args;

        const focusAreas = {
          security: '安全漏洞、注入攻击、敏感信息泄露',
          performance: '性能瓶颈、内存泄漏、不必要的计算',
          style: '代码风格、命名规范、注释完整性',
          all: '安全性、性能、代码风格',
        };

        return {
          messages: [
            {
              role: 'system',
              content: {
                type: 'text',
                text: `你是一个专业的 ${language} 代码审查专家。请重点审查：${focusAreas[focus] || focusAreas.all}。`,
              },
            },
          ],
        };
      },
    },

    {
      name: 'summarize',
      description: '文本摘要提示词模板',
      arguments: [
        {
          name: 'length',
          description: '摘要长度 (short/medium/long)',
          required: false,
        },
      ],
      handler: async (args) => {
        const { length = 'medium' } = args;

        const lengthInstructions = {
          short: '用 1-2 句话概括',
          medium: '用 3-5 句话概括主要观点',
          long: '详细总结，包含关键细节和结论',
        };

        return {
          messages: [
            {
              role: 'system',
              content: {
                type: 'text',
                text: `请总结以下内容。${lengthInstructions[length] || lengthInstructions.medium}。`,
              },
            },
          ],
        };
      },
    },
  ];
}
