
/**
 * ==============================================================================
 * 后端代理服务代码 (Cloudflare Worker 示例)
 * ==============================================================================
 * 部署说明:
 * 1. 注册 Cloudflare Workers (免费)。
 * 2. 创建一个新 Worker，将本文件代码复制进去。
 * 3. 在 Worker 的 "Settings" -> "Variables" 中添加环境变量:
 *    - API_KEY: 你的 Google Gemini API Key
 * 4. 保存并部署。
 * 5. 将获得的 Worker URL (例如 https://health-api.your-name.workers.dev) 
 *    填入前端项目的 adminConfig.ts 中的 backendUrl 字段。
 * ==============================================================================
 */

export default {
  async fetch(request, env, ctx) {
    // 1. 处理 CORS (允许你的前端域名访问)
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*", // 生产环境建议改为你的具体域名
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    try {
      // 2. 获取前端传来的数据
      const { text, imageBase64, mimeType } = await request.json();
      
      // 3. 构建请求 Google Gemini API
      const API_KEY = env.API_KEY; // 从环境变量获取 Key，绝对安全
      if (!API_KEY) {
        return new Response(JSON.stringify({ error: "Server API Key not configured" }), { status: 500 });
      }

      const model = "gemini-2.0-flash"; // 或 gemini-1.5-pro
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;

      const systemInstruction = {
        parts: [{ text: `
You are an authoritative, scientific, and empathetic medical fact-checker designed to debunk health rumors.
Your goal is to analyze the user's input (text or image) and determine if the health claim is True, False, Misleading, or Unproven.
You MUST use the 'googleSearch' tool to verify the information against reputable sources.

Output Format:
VERDICT: [ONE OF: TRUE, FALSE, MISLEADING, UNPROVEN]
SUMMARY: [A concise, 1-sentence summary]
DETAILS: [Scientific explanation citing specific evidence found.]
        ` }]
      };

      const contents = [{
        parts: [
          ...(imageBase64 ? [{ inline_data: { mime_type: mimeType || 'image/jpeg', data: imageBase64 } }] : []),
          { text: text || "请分析图片内容" }
        ]
      }];

      const tools = [{ google_search: {} }];

      // 4. 发送请求给 Google
      const googleResponse = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents,
          system_instruction: systemInstruction,
          tools: tools,
          generation_config: { temperature: 0.0 }
        })
      });

      const data = await googleResponse.json();

      // 5. 返回结果给前端
      return new Response(JSON.stringify(data), {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });

    } catch (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { "Access-Control-Allow-Origin": "*" }
      });
    }
  },
};
