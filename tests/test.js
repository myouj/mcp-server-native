/**
 * MCP Server 测试脚本
 * 
 * 通过 JSON-RPC 2.0 协议直接测试服务器功能
 */

import { spawn } from 'child_process';
import { createInterface } from 'readline';

const server = spawn('node', ['src/index.js'], {
  stdio: ['pipe', 'pipe', 'pipe'],
});

let requestId = 0;

function sendRequest(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++requestId;
    const request = {
      jsonrpc: '2.0',
      id,
      method,
      params,
    };

    const timeout = setTimeout(() => {
      reject(new Error(`Request timeout: ${method}`));
    }, 5000);

    const onData = (chunk) => {
      const lines = chunk.toString().split('\n').filter(line => line.trim());
      
      for (const line of lines) {
        try {
          const response = JSON.parse(line);
          
          // 跳过通知消息
          if (!response.id) {
            console.log('📬 Notification:', response.method, response.params);
            continue;
          }
          
          // 匹配响应 ID
          if (response.id === id) {
            clearTimeout(timeout);
            server.stdout.removeListener('data', onData);
            
            if (response.error) {
              reject(new Error(response.error.message));
            } else {
              resolve(response.result);
            }
          }
        } catch (e) {
          console.error('Parse error:', e.message);
        }
      }
    };

    server.stdout.on('data', onData);
    server.stderr.on('data', (chunk) => {
      console.error('❌ Server error:', chunk.toString());
    });

    server.stdin.write(JSON.stringify(request) + '\n');
  });
}

async function runTests() {
  console.log('🧪 MCP Server 测试开始\n');

  try {
    // 测试 1: Initialize
    console.log('1️⃣ 测试 initialize...');
    const initResult = await sendRequest('initialize', {
      clientInfo: { name: 'test-client', version: '1.0.0' },
    });
    console.log('✅ 初始化成功:', initResult.serverInfo);
    console.log('   协议版本:', initResult.protocolVersion);
    console.log('   能力:', Object.keys(initResult.capabilities).join(', '));
    
    // 发送 initialized 通知
    server.stdin.write(JSON.stringify({
      jsonrpc: '2.0',
      method: 'notifications/initialized',
    }) + '\n');

    // 测试 2: Ping
    console.log('\n2️⃣ 测试 ping...');
    await sendRequest('ping');
    console.log('✅ Ping 成功');

    // 测试 3: Tools List
    console.log('\n3️⃣ 测试 tools/list...');
    const toolsResult = await sendRequest('tools/list');
    console.log(`✅ 找到 ${toolsResult.tools.length} 个工具:`);
    toolsResult.tools.forEach(tool => {
      console.log(`   - ${tool.name}: ${tool.description}`);
    });

    // 测试 4: Tool Call - echo
    console.log('\n4️⃣ 测试 tools/call (echo)...');
    const echoResult = await sendRequest('tools/call', {
      name: 'echo',
      arguments: { message: 'Hello MCP!' },
    });
    console.log('✅ Echo 结果:', echoResult.content[0].text);

    // 测试 5: Tool Call - add
    console.log('\n5️⃣ 测试 tools/call (add)...');
    const addResult = await sendRequest('tools/call', {
      name: 'add',
      arguments: { a: 10, b: 20 },
    });
    console.log('✅ Add 结果:', addResult.content[0].text);

    // 测试 6: Tool Call - current_time
    console.log('\n6️⃣ 测试 tools/call (current_time)...');
    const timeResult = await sendRequest('tools/call', {
      name: 'current_time',
      arguments: { timezone: 'Asia/Shanghai' },
    });
    console.log('✅ Current Time 结果:', timeResult.content[0].text);

    // 测试 7: Tool Call - calculate
    console.log('\n7️⃣ 测试 tools/call (calculate)...');
    const calcResult = await sendRequest('tools/call', {
      name: 'calculate',
      arguments: { expression: '2 + 3 * 4' },
    });
    console.log('✅ Calculate 结果:', calcResult.content[0].text);

    // 测试 8: Resources List
    console.log('\n8️⃣ 测试 resources/list...');
    const resourcesResult = await sendRequest('resources/list');
    console.log(`✅ 找到 ${resourcesResult.resources.length} 个资源:`);
    resourcesResult.resources.forEach(res => {
      console.log(`   - ${res.uri}: ${res.name}`);
    });

    // 测试 9: Resources Read
    console.log('\n9️⃣ 测试 resources/read...');
    const readResult = await sendRequest('resources/read', {
      uri: 'docs://readme',
    });
    console.log('✅ 资源读取成功，内容长度:', readResult.contents[0].text.length, '字符');

    // 测试 10: Prompts List
    console.log('\n🔟 测试 prompts/list...');
    const promptsResult = await sendRequest('prompts/list');
    console.log(`✅ 找到 ${promptsResult.prompts.length} 个提示词:`);
    promptsResult.prompts.forEach(prompt => {
      console.log(`   - ${prompt.name}: ${prompt.description}`);
    });

    // 测试 11: Prompts Get
    console.log('\n1️⃣1️⃣ 测试 prompts/get (greeting)...');
    const promptResult = await sendRequest('prompts/get', {
      name: 'greeting',
      arguments: { name: '用户', timeOfDay: 'morning' },
    });
    console.log('✅ 提示词结果:', promptResult.messages[0].content.text);

    console.log('\n✅ 所有测试通过！\n');

  } catch (error) {
    console.error('\n❌ 测试失败:', error.message);
    process.exit(1);
  } finally {
    server.kill();
  }
}

runTests();
