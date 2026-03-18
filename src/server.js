/**
 * MCP Server Core Implementation
 * 
 * 实现 MCP 协议核心功能：
 * - JSON-RPC 2.0 协议处理
 * - 工具 (Tools) 管理
 * - 资源 (Resources) 管理
 * - 提示词 (Prompts) 管理
 * - Stdio 传输层
 */

export class MCPServer {
  constructor(options = {}) {
    this.name = options.name || 'mcp-server';
    this.version = options.version || '1.0.0';
    this.tools = new Map();
    this.resources = new Map();
    this.prompts = new Map();
    this.initialized = false;
    this.clientInfo = null;
    
    // 绑定 stdin 数据处理器
    this.buffer = '';
    process.stdin.on('data', (chunk) => this.onData(chunk));
    process.stdin.on('end', () => this.onEnd());
  }

  /**
   * 注册一个工具
   */
  registerTool(tool) {
    this.tools.set(tool.name, tool);
    return this;
  }

  /**
   * 注册一个资源
   */
  registerResource(resource) {
    this.resources.set(resource.uri, resource);
    return this;
  }

  /**
   * 注册一个提示词
   */
  registerPrompt(prompt) {
    this.prompts.set(prompt.name, prompt);
    return this;
  }

  /**
   * 启动服务器
   */
  start() {
    this.sendLog('info', `MCP Server "${this.name}" v${this.version} started`);
  }

  /**
   * 处理 stdin 数据
   */
  onData(chunk) {
    this.buffer += chunk.toString();
    
    // JSON-RPC 消息以换行符分隔
    const lines = this.buffer.split('\n');
    this.buffer = lines.pop(); // 保留不完整的一行
    
    for (const line of lines) {
      if (line.trim()) {
        this.processMessage(line);
      }
    }
  }

  onEnd() {
    this.sendLog('info', 'Client disconnected');
    process.exit(0);
  }

  /**
   * 处理单个 JSON-RPC 消息
   */
  async processMessage(rawMessage) {
    try {
      const message = JSON.parse(rawMessage);
      
      // 验证 JSON-RPC 2.0 格式
      if (message.jsonrpc !== '2.0') {
        this.sendError(message.id || null, -32600, 'Invalid Request: Not JSON-RPC 2.0');
        return;
      }

      // 路由到对应的处理方法
      await this.handleRequest(message);
    } catch (error) {
      this.sendError(null, -32700, `Parse Error: ${error.message}`);
    }
  }

  /**
   * 路由 JSON-RPC 请求
   */
  async handleRequest(message) {
    const { id, method, params } = message;

    try {
      // MCP 协议方法路由
      let result;
      
      switch (method) {
        case 'initialize':
          result = await this.handleInitialize(params);
          break;
        
        case 'notifications/initialized':
          this.initialized = true;
          this.sendLog('info', 'Server initialized');
          return; // 通知不需要响应
        
        case 'tools/list':
          result = await this.handleToolsList(params);
          break;
        
        case 'tools/call':
          result = await this.handleToolsCall(params);
          break;
        
        case 'resources/list':
          result = await this.handleResourcesList(params);
          break;
        
        case 'resources/read':
          result = await this.handleResourcesRead(params);
          break;
        
        case 'prompts/list':
          result = await this.handlePromptsList(params);
          break;
        
        case 'prompts/get':
          result = await this.handlePromptsGet(params);
          break;
        
        case 'ping':
          result = {};
          break;
        
        default:
          this.sendError(id, -32601, `Method not found: ${method}`);
          return;
      }

      // 发送成功响应
      this.sendResponse(id, result);
    } catch (error) {
      this.sendError(id, -32000, error.message);
    }
  }

  /**
   * 处理 initialize 请求
   */
  async handleInitialize(params) {
    this.clientInfo = params?.clientInfo;
    
    this.sendLog('info', `Initialized by client: ${this.clientInfo?.name || 'unknown'}`);

    return {
      protocolVersion: '2024-11-05',
      capabilities: {
        tools: {},
        resources: {},
        prompts: {},
        logging: {},
      },
      serverInfo: {
        name: this.name,
        version: this.version,
      },
    };
  }

  /**
   * 处理 tools/list 请求
   */
  async handleToolsList(params) {
    const toolsList = Array.from(this.tools.values()).map(tool => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema,
    }));

    return { tools: toolsList };
  }

  /**
   * 处理 tools/call 请求
   */
  async handleToolsCall(params) {
    const { name, arguments: args } = params;

    const tool = this.tools.get(name);
    if (!tool) {
      throw new Error(`Tool not found: ${name}`);
    }

    // 执行工具
    const result = await tool.handler(args || {});
    
    return {
      content: [
        {
          type: 'text',
          text: typeof result === 'string' ? result : JSON.stringify(result, null, 2),
        },
      ],
    };
  }

  /**
   * 处理 resources/list 请求
   */
  async handleResourcesList(params) {
    const resourcesList = Array.from(this.resources.values()).map(resource => ({
      uri: resource.uri,
      name: resource.name,
      description: resource.description,
      mimeType: resource.mimeType,
    }));

    return { resources: resourcesList };
  }

  /**
   * 处理 resources/read 请求
   */
  async handleResourcesRead(params) {
    const { uri } = params;

    const resource = this.resources.get(uri);
    if (!resource) {
      throw new Error(`Resource not found: ${uri}`);
    }

    const content = await resource.read();

    return {
      contents: [
        {
          uri,
          mimeType: resource.mimeType || 'text/plain',
          text: content,
        },
      ],
    };
  }

  /**
   * 处理 prompts/list 请求
   */
  async handlePromptsList(params) {
    const promptsList = Array.from(this.prompts.values()).map(prompt => ({
      name: prompt.name,
      description: prompt.description,
      arguments: prompt.arguments,
    }));

    return { prompts: promptsList };
  }

  /**
   * 处理 prompts/get 请求
   */
  async handlePromptsGet(params) {
    const { name, arguments: args } = params;

    const prompt = this.prompts.get(name);
    if (!prompt) {
      throw new Error(`Prompt not found: ${name}`);
    }

    const result = await prompt.handler(args || {});

    return result;
  }

  /**
   * 发送 JSON-RPC 响应
   */
  sendResponse(id, result) {
    const response = {
      jsonrpc: '2.0',
      id,
      result,
    };
    this.send(response);
  }

  /**
   * 发送 JSON-RPC 错误
   */
  sendError(id, code, message) {
    const response = {
      jsonrpc: '2.0',
      id,
      error: {
        code,
        message,
      },
    };
    this.send(response);
  }

  /**
   * 发送日志消息（通知）
   */
  sendLog(level, message) {
    const notification = {
      jsonrpc: '2.0',
      method: 'notifications/message',
      params: {
        level,
        logger: this.name,
        data: message,
      },
    };
    this.send(notification);
  }

  /**
   * 发送原始 JSON 消息到 stdout
   */
  send(message) {
    const raw = JSON.stringify(message) + '\n';
    process.stdout.write(raw);
  }
}
