/**
 * 示例工具集
 * 
 * 展示 MCP Server 的工具能力
 */

export function createTools() {
  return [
    {
      name: 'echo',
      description: '回显输入的消息，用于测试连接',
      inputSchema: {
        type: 'object',
        properties: {
          message: {
            type: 'string',
            description: '要回显的消息',
          },
        },
        required: ['message'],
      },
      handler: async (args) => {
        return `Echo: ${args.message}`;
      },
    },

    {
      name: 'add',
      description: '计算两个数字的和',
      inputSchema: {
        type: 'object',
        properties: {
          a: {
            type: 'number',
            description: '第一个数字',
          },
          b: {
            type: 'number',
            description: '第二个数字',
          },
        },
        required: ['a', 'b'],
      },
      handler: async (args) => {
        const result = args.a + args.b;
        return `${args.a} + ${args.b} = ${result}`;
      },
    },

    {
      name: 'current_time',
      description: '获取当前日期和时间',
      inputSchema: {
        type: 'object',
        properties: {
          timezone: {
            type: 'string',
            description: '时区，例如 "Asia/Shanghai"',
            default: 'UTC',
          },
        },
      },
      handler: async (args) => {
        const now = new Date();
        const timezone = args.timezone || 'UTC';
        
        const options = {
          timeZone: timezone,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        };

        const formatted = new Intl.DateTimeFormat('zh-CN', options).format(now);
        return `当前时间 (${timezone}): ${formatted}`;
      },
    },

    {
      name: 'calculate',
      description: '执行数学表达式计算',
      inputSchema: {
        type: 'object',
        properties: {
          expression: {
            type: 'string',
            description: '数学表达式，例如 "2 + 3 * 4"',
          },
        },
        required: ['expression'],
      },
      handler: async (args) => {
        const { expression } = args;
        
        // 简单的安全计算器（只允许数字和基本运算符）
        if (!/^[\d\s+\-*/().]+$/.test(expression)) {
          throw new Error('无效的表达式：只允许数字和基本运算符 (+, -, *, /, (), .)');
        }

        try {
          // 使用 Function 而不是 eval 稍微安全一些
          const result = Function(`"use strict"; return (${expression})`)();
          return `${expression} = ${result}`;
        } catch (error) {
          throw new Error(`计算错误：${error.message}`);
        }
      },
    },

    {
      name: 'random_number',
      description: '生成指定范围内的随机数',
      inputSchema: {
        type: 'object',
        properties: {
          min: {
            type: 'number',
            description: '最小值',
            default: 0,
          },
          max: {
            type: 'number',
            description: '最大值',
            default: 100,
          },
        },
      },
      handler: async (args) => {
        const min = args.min ?? 0;
        const max = args.max ?? 100;

        if (min > max) {
          throw new Error('最小值不能大于最大值');
        }

        const random = Math.floor(Math.random() * (max - min + 1)) + min;
        return `随机数 (${min} ~ ${max}): ${random}`;
      },
    },

    {
      name: 'string_length',
      description: '计算字符串长度',
      inputSchema: {
        type: 'object',
        properties: {
          text: {
            type: 'string',
            description: '要计算长度的字符串',
          },
        },
        required: ['text'],
      },
      handler: async (args) => {
        const text = args.text;
        return `"${text}" 的长度是 ${text.length} 个字符`;
      },
    },

    {
      name: 'reverse_string',
      description: '反转字符串',
      inputSchema: {
        type: 'object',
        properties: {
          text: {
            type: 'string',
            description: '要反转的字符串',
          },
        },
        required: ['text'],
      },
      handler: async (args) => {
        const reversed = args.text.split('').reverse().join('');
        return `反转结果：${reversed}`;
      },
    },

    {
      name: 'weather_mock',
      description: '模拟天气查询（示例）',
      inputSchema: {
        type: 'object',
        properties: {
          city: {
            type: 'string',
            description: '城市名称',
          },
        },
        required: ['city'],
      },
      handler: async (args) => {
        const conditions = ['晴', '多云', '阴', '小雨', '大雨'];
        const condition = conditions[Math.floor(Math.random() * conditions.length)];
        const temp = Math.floor(Math.random() * 20) + 15; // 15-35°C
        
        return `${args.city} 天气：${condition}，气温 ${temp}°C`;
      },
    },
  ];
}
