/**
 * ==============================================================================
 * 腾讯云云函数 - 后端代理服务
 * ==============================================================================
 * 部署说明:
 * 1. 登录腾讯云控制台，进入云函数 SCF
 * 2. 创建新函数，选择 "从头开始"，运行时选择 Node.js 18.x
 * 3. 将本文件代码复制到函数代码中
 * 4. 在 "环境变量" 中添加:
 *    - API_KEY: 你的 DeepSeek API Key
 *    - API_BASE: https://api.deepseek.com (默认)
 * 5. 在 "触发器管理" 中添加 API 网关触发器
 * 6. 部署后获得的访问地址填入前端 adminConfig.ts 中的 backendUrl
 * ==============================================================================
 */

const https = require('https');

// 处理 API 请求的辅助函数
function makeHttpsRequest(url, options, data) {
  return new Promise((resolve, reject) => {
    const req = https.request(url, options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

exports.main_handler = async (event, context) => {
  console.log('收到请求:', JSON.stringify(event));

  // 兼容函数 URL 和 API 网关两种事件格式
  let body, httpMethod, isBase64Encoded;

  // 判断事件类型
  if (event.body !== undefined) {
    // API 网关事件格式
    body = event.body;
    httpMethod = event.httpMethod;
    isBase64Encoded = event.isBase64Encoded;
  } else if (event.requestBody !== undefined) {
    // 函数 URL 事件格式
    body = event.requestBody;
    httpMethod = event.requestContext.httpMethod;
    isBase64Encoded = event.isBase64Encoded;
  } else {
    // 函数 URL 的另一种格式（直接传递）
    body = event.body || JSON.stringify(event);
    httpMethod = event.httpMethod || 'POST';
    isBase64Encoded = false;
  }

  // 处理 base64 编码的 body
  if (isBase64Encoded && body) {
    body = Buffer.from(body, 'base64').toString('utf-8');
  }

  // 1. 处理 CORS 预检请求
  if (httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '86400',
      },
      body: '',
    };
  }

  // 只接受 POST 请求
  if (httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ error: 'Method Not Allowed' }),
    };
  }

  try {
    // 2. 获取前端传来的数据
    const requestData = JSON.parse(body);
    const { text, imageBase64, mimeType, messages } = requestData;

    // 3. 从环境变量获取 API Key
    const API_KEY = process.env.API_KEY;
    const API_BASE = process.env.API_BASE || 'https://api.deepseek.com';

    if (!API_KEY) {
      return {
        statusCode: 500,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ error: 'Server API Key not configured' }),
      };
    }

    // 4. 构建 DeepSeek API 请求
    const url = `${API_BASE}/v1/chat/completions`;

    // 构建请求体
    const requestBody = {
      model: 'deepseek-chat',
      messages: messages || [
        {
          role: 'system',
          content: `You are an authoritative, scientific, and empathetic medical fact-checker designed to debunk health rumors.
Your goal is to analyze the user's input and determine if the health claim is True, False, Misleading, or Unproven.

Output Format:
VERDICT: [ONE OF: TRUE, FALSE, MISLEADING, UNPROVEN]
SUMMARY: [A concise, 1-sentence summary]
DETAILS: [Scientific explanation citing specific evidence.]`
        },
        {
          role: 'user',
          content: text || '请分析图片内容'
        }
      ],
      temperature: 0.0,
      max_tokens: 2000,
    };

    // 发送请求
    const requestOptions = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
    };

    const response = await makeHttpsRequest(url, requestOptions, JSON.stringify(requestBody));

    // 5. 返回结果给前端
    return {
      statusCode: response.status,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(response.data),
    };

  } catch (error) {
    console.error('处理请求时出错:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        error: error.message,
        details: 'Internal Server Error'
      }),
    };
  }
};
