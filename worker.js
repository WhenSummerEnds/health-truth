/**
 * ==============================================================================
 * 后端代理服务 - 支持 DeepSeek & Gemini
 * ==============================================================================
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export default {
  async fetch(request, env, ctx) {
    // CORS 处理
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405, headers: corsHeaders });
    }

    try {
      const { model, text, imageBase64, mimeType } = await request.json();

      let apiUrl, apiKey, headers, body;

      if (model === 'deepseek') {
        // DeepSeek API 配置
        apiKey = env.DEEPSEEK_API_KEY;

        // 调试日志
        console.log('[Worker] DeepSeek API Key exists:', !!apiKey);

        if (!apiKey) {
          return new Response(JSON.stringify({ error: "DeepSeek API Key not configured" }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" }
          });
        }

        apiUrl = "https://api.deepseek.com/chat/completions";

        const systemPrompt = `You are an authoritative, scientific, and empathetic medical fact-checker designed to debunk health rumors.

Your goal is to analyze the user's input and determine if the health claim is TRUE, FALSE, MISLEADING, or UNPROVEN.

Output Format (use exactly this format):
VERDICT: [TRUE/FALSE/MISLEADING/UNPROVEN]
SUMMARY: [A concise, 1-sentence summary]
DETAILS: [Scientific explanation with evidence]`;

        // 构建消息内容（简化版，不支持图片以减少数据量）
        const messages = [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: text || "请分析图片内容"
          }
        ];

        headers = { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` };
        body = JSON.stringify({
          model: "deepseek-chat",
          messages: messages,
          temperature: 0.0
        });

        console.log('[Worker] Calling DeepSeek API...');

      } else {
        return new Response(JSON.stringify({ error: "Unsupported model" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }

      // 发送请求到 DeepSeek API（设置超时）
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 25000); // 25秒超时

      const response = await fetch(apiUrl, {
        method: "POST",
        headers,
        body,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      console.log('[Worker] DeepSeek API response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('[Worker] DeepSeek API error:', errorText);
        throw new Error(`DeepSeek API Error: ${response.status} ${errorText}`);
      }

      const data = await response.json();
      console.log('[Worker] DeepSeek API success');

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });

    } catch (error) {
      console.error('[Worker] Error:', error.message);
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }
  },
};
