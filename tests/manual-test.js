#!/usr/bin/env node

/**
 * MCP Server 手动验证脚本
 * 
 * 演示如何通过 JSON-RPC 2.0 协议与服务器交互
 */

import { spawn } from 'child_process';

console.log('🔍 MCP Server 手动验证演示\n');
console.log('按 Enter 执行下一步，或 Ctrl+C 退出\n');

const server = spawn('node', ['src/index.js'], {
  stdio: ['pipe', 'pipe', 'pipe'],
});

let step = 0;
const steps = [
  {
    name: 'Initialize',
    request: {
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        clientInfo: { name: 'manual-test', version: '1.0.0' },
      },
    },
  },
  {
    name: 'Initialized Notification',
    request: {
      jsonrpc: '2.0',
      method: 'notifications/initialized',
    },
  },
  {
    name: 'Tools List',
    request: {
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/list',
      params: {},
    },
  },
  {
    name: 'Call Tool: echo',
    request: {
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: {
        name: 'echo',
        arguments: { message: 'Hello from manual test!' },
      },
    },
  },
  {
    name: 'Call Tool: add',
    request: {
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: {
        name: 'add',
        arguments: { a: 100, b: 200 },
      },
    },
  },
  {
    name: 'Resources List',
    request: {
      jsonrpc: '2.0',
      id: 5,
      method: 'resources/list',
      params: {},
    },
  },
  {
    name: 'Prompts List',
    request: {
      jsonrpc: '2.0',
      id: 6,
      method: 'prompts/list',
      params: {},
    },
  },
];

function nextStep() {
  if (step >= steps.length) {
    console.log('\n✅ 验证完成！');
    server.kill();
    process.exit(0);
  }

  const currentStep = steps[step];
  console.log(`\n${'─'.repeat(50)}`);
  console.log(`步骤 ${step + 1}/${steps.length}: ${currentStep.name}`);
  console.log(`${'─'.repeat(50)}`);
  console.log('📤 发送:');
  console.log(JSON.stringify(currentStep.request, null, 2));

  server.stdin.write(JSON.stringify(currentStep.request) + '\n');
  step++;
}

server.stdout.on('data', (chunk) => {
  const lines = chunk.toString().split('\n').filter(line => line.trim());
  
  for (const line of lines) {
    try {
      const response = JSON.parse(line);
      console.log('\n📥 接收:');
      
      if (response.method) {
        // 通知
        console.log(`   [通知] ${response.method}`);
        if (response.params) {
          console.log('   ', JSON.stringify(response.params, null, 2));
        }
      } else if (response.result) {
        // 成功响应
        console.log(`   [响应 ID:${response.id}] ✅`);
        console.log('   ', JSON.stringify(response.result, null, 2).slice(0, 500));
        
        // 自动执行下一步
        setTimeout(nextStep, 500);
      } else if (response.error) {
        // 错误响应
        console.log(`   [响应 ID:${response.id}] ❌ ${response.error.message}`);
      }
    } catch (e) {
      console.error('解析错误:', e.message);
    }
  }
});

server.stderr.on('data', (chunk) => {
  console.error('❌ 服务器错误:', chunk.toString());
});

// 开始第一步
setTimeout(nextStep, 500);
