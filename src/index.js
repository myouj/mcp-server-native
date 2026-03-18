#!/usr/bin/env node

/**
 * MCP Server - Native Node.js Implementation
 * 
 * 基于 Model Context Protocol (MCP) 协议从零实现
 * 使用 JSON-RPC 2.0 进行通信，Stdio 作为传输层
 */

import { MCPServer } from './server.js';
import { createTools } from './tools.js';
import { createResources, createPrompts } from './resources.js';

// 创建服务器实例
const server = new MCPServer({
  name: 'native-mcp-server',
  version: '1.0.0',
});

// 注册示例工具
const tools = createTools();
tools.forEach(tool => server.registerTool(tool));

// 注册示例资源
const resources = createResources();
resources.forEach(resource => server.registerResource(resource));

// 注册示例提示词
const prompts = createPrompts();
prompts.forEach(prompt => server.registerPrompt(prompt));

// 启动服务器（通过 stdio 通信）
server.start();
