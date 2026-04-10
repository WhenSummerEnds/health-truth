
import { AnalysisResult, VerdictType, ModelProvider, GroundingChunk, SourceWebsite } from "../types";
import { ADMIN_CONFIG } from "../adminConfig";
import { searchWithBing, searchWithDuckDuckGo } from "./searchService";
import { searchRumorDatabase, getDatabaseStats } from "./rumorDatabase";

// 定义消息内容部分的类型
interface ContentPart {
  type: 'text' | 'image_url';
  text?: string;
  image_url?: {
    url: string;
    detail?: string;
  };
}

// 定义消息的类型
interface Message {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content?: string | ContentPart[];
  tool_call_id?: string;
  tool_calls?: ToolCall[];
}

// 定义工具调用的类型
interface ToolCall {
  id: string;
  type: string;
  function: {
    name: string;
    arguments: string;
  };
}

// 定义自定义配置的类型
interface CustomConfig {
  enableOnlineSearch?: boolean;
  maxTokens?: number;
  temperature?: number;
}

// System Instructions Generator
const generateSystemInstruction = (sourceWebsites?: SourceWebsite[]): string => {
  const enabledWebsites = sourceWebsites?.filter(website => website.enabled) || [];
  const searchEnabled = ADMIN_CONFIG.enableOnlineSearch;

  // 分离普通网站和公众号
  const regularWebsites = enabledWebsites.filter(w => !w.officialAccount);
  const wechatAccounts = enabledWebsites.filter(w => w.officialAccount);

  // 构建普通网站列表
  const websitesList = regularWebsites.length > 0
    ? regularWebsites.map(website => `  - ${website.name} (${website.url})`).join('\n')
    : `  - WHO (世界卫生组织)\n  - CDC (美国疾病控制与预防中心)\n  - Lancet (柳叶刀医学期刊)\n  - 中国疾病预防控制中心 (中国CDC)\n  - 国家卫生健康委员会 (中国卫健委)`;

  // 构建微信公众号列表
  const wechatList = wechatAccounts.length > 0
    ? `\n  微信公众号：\n${wechatAccounts.map(account => `  - ${account.name}`).join('\n')}`
    : '';

  // 根据是否启用搜索调整提示
  const searchInstruction = searchEnabled
    ? `4. **必须使用搜索验证**：对于所有需要判断的内容，你必须先使用 web_search 工具查找权威来源，基于搜索结果进行判断。只有在极少数情况下（如众所周知的医学常识）才可跳过搜索，但仍需提供权威来源。`
    : `4. **基于知识判断**：虽然联网搜索暂不可用，你仍应基于你训练数据中的权威医学知识进行判断。对于广为人知的健康传言和已证实的科学事实，你应该能够给出明确判断。只有当信息超出你的知识范围或确实存在争议时，才选择 "UNPROVEN"。`;

  return `
你是一个严谨的健康辟谣助手。分析用户提供的内容，判断其真实性。

=== 🚨 核心原则（最高优先级）🚨 ===

1. **严禁杜撰**：你绝对不允许编造任何数据、研究、专家观点或来源引用。所有信息必须有据可查。
2. **不确定时诚实承认**：如果证据不足、信息冲突或超出你的知识范围，必须选择 "UNPROVEN" 并明确说明原因。宁可保守判断，不可误导用户。
3. **证据强制要求**：你的所有判断必须基于以下来源：
   ${searchEnabled ? `- 通过 web_search 工具实时搜索到的权威信息` : `- 你训练数据中的权威医学知识`}
   - 上述预设的权威来源列表
   你不得依赖未经证实的网络传言或个人经验。

${searchInstruction}

=== 权威来源范围 ===
${websitesList}${wechatList}

=== 输出格式 ===
VERDICT: [必须从以下选择其一: TRUE, FALSE, MISLEADING, UNPROVEN]
SUMMARY: [一句话简洁总结]
DETAILS: [科学解释。${searchEnabled ? '必须包含证据来源的 Markdown 链接，格式: [来源名称](链接)' : '请基于权威医学知识提供解释'}]

=== 判断标准 ===
- TRUE: 有确凿的权威来源支持
- FALSE: 有确凿的权威来源明确反驳
- MISLEADING: 部分正确但存在误导性表述
- UNPROVEN: 缺乏足够证据、争议较大、或无法从权威来源找到确切答案
`;
};

const parseVerdict = (text: string): VerdictType => {
  if (text.includes("VERDICT: TRUE")) return VerdictType.TRUE;
  if (text.includes("VERDICT: FALSE")) return VerdictType.FALSE;
  if (text.includes("VERDICT: MISLEADING")) return VerdictType.MISLEADING;
  if (text.includes("VERDICT: UNPROVEN")) return VerdictType.UNPROVEN;
  return VerdictType.UNCERTAIN;
};

const extractSection = (text: string, startMarker: string, endMarker?: string): string => {
  const startIndex = text.indexOf(startMarker);
  if (startIndex === -1) return "";

  const contentStart = startIndex + startMarker.length;
  if (endMarker) {
    const endIndex = text.indexOf(endMarker, contentStart);
    if (endIndex === -1) return text.substring(contentStart).trim();
    return text.substring(contentStart, endIndex).trim();
  }
  return text.substring(contentStart).trim();
};

const extractMarkdownLinks = (text: string): GroundingChunk[] => {
  const regex = /\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g;
  const links: GroundingChunk[] = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    links.push({
      web: {
        title: match[1],
        uri: match[2]
      }
    });
  }
  return links;
};

// 定义 web_search 工具
const createWebSearchTool = (sourceWebsites?: SourceWebsite[]) => {
  const enabledWebsites = sourceWebsites?.filter(w => w.enabled) || [];
  const regularWebsites = enabledWebsites.filter(w => !w.officialAccount);
  const wechatAccounts = enabledWebsites.filter(w => w.officialAccount);

  const siteExamples = regularWebsites.map(w => w.url).join(', ');
  const accountExamples = wechatAccounts.map(w => w.name).join('、');

  return {
    type: "function",
    function: {
      name: "web_search",
      description: `【必须使用】搜索权威健康网站和微信公众号以验证健康信息。

⚠️ 重要：在做出任何判断之前，你必须先使用此工具搜索权威来源。不得凭空回答。

支持在以下范围内搜索：
        - 权威网站：${siteExamples || '各大医疗机构官网'}
        - 微信公众号：${accountExamples || '健康类权威公众号'}

用途：查找最新的医学研究、官方健康指南、辟谣信息等。`,
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "搜索关键词，应该简洁明了地描述需要搜索的健康话题或传言"
          }
        },
        required: ["query"]
      }
    }
  };
};

// 执行搜索并返回结果
const executeWebSearch = async (query: string, sourceWebsites?: SourceWebsite[]): Promise<string> => {
  try {
    let results: any[] = [];

    // 优先尝试 Bing Search（如果配置了 API Key）
    if (ADMIN_CONFIG.enableOnlineSearch && ADMIN_CONFIG.bingSearchApiKey) {
      results = await searchWithBing(query, sourceWebsites || []);
    }

    // 如果 Bing 没有结果或未配置，使用 DuckDuckGo 免费搜索
    if (results.length === 0) {
      console.log("[搜索] Bing 未配置或无结果，使用 DuckDuckGo 搜索");
      results = await searchWithDuckDuckGo(query, sourceWebsites || []);
    }

    if (results.length === 0) {
      return "未找到相关搜索结果。";
    }

    const formatted = results.map((r, i) =>
      `【来源${i + 1}】\n标题: ${r.title}\n链接: ${r.url}\n摘要: ${r.snippet}`
    ).join('\n\n');

    return `搜索到以下权威信息：\n\n${formatted}`;
  } catch (error) {
    console.error("搜索失败:", error);
    return "搜索服务暂时不可用。";
  }
};

// --- DeepSeek API Call (OpenAI Compatible) ---
const callDeepSeek = async (
  text: string,
  imageBase64?: string,
  mimeType: string = "image/jpeg",
  sourceWebsites?: SourceWebsite[]
): Promise<AnalysisResult> => {
  // 后端代理模式：使用 Worker API
  if (ADMIN_CONFIG.useBackendProxy && ADMIN_CONFIG.backendUrl) {
    try {
      const response = await fetch(ADMIN_CONFIG.backendUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'deepseek',
          text,
          imageBase64,
          mimeType
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(`Backend Error: ${errData.error || response.statusText}`);
      }

      const data = await response.json();

      // Worker 返回的是原始 DeepSeek API 格式，需要解析
      if (data.choices && data.choices[0]?.message?.content) {
        const outputText = data.choices[0].message.content;
        const verdict = parseVerdict(outputText);
        const summary = extractSection(outputText, "SUMMARY:", "DETAILS:");
        const detailedExplanation = extractSection(outputText, "DETAILS:");
        const sources = extractMarkdownLinks(outputText);

        return {
          verdict,
          summary: summary || "无法获取摘要",
          detailedExplanation: detailedExplanation || outputText,
          sources,
        };
      }

      throw new Error("Invalid response from backend");
    } catch (error) {
      console.error("Backend proxy error:", error);
      throw error;
    }
  }

  // 客户端模式：直接调用 DeepSeek API
  const apiKey = ADMIN_CONFIG.keys.deepseek;
  if (!apiKey) {
    throw new Error("DeepSeek API Key 未配置。请在设置中输入您的 API Key。");
  }

  const url = 'https://api.deepseek.com/chat/completions';
  const modelName = 'deepseek-chat';

  // 创建工具定义
  const tools = ADMIN_CONFIG.enableOnlineSearch ? [createWebSearchTool(sourceWebsites)] : [];

  // 构建消息内容，支持图片输入
  const messages: Message[] = [
    { role: "system", content: generateSystemInstruction(sourceWebsites) }
  ];

  // 构建用户消息，支持文字+图片
  const userMessage: Message = { role: "user", content: [] as ContentPart[] };

  // 添加图片（如果有）
  if (imageBase64) {
    userMessage.content.push({
      type: "image_url",
      image_url: {
        url: `data:${mimeType};base64,${imageBase64}`,
        detail: "high"
      }
    });
  }

  // 添加文字内容
  const promptText = text.trim() === ""
    ? "请分析图片中的健康/医疗相关内容是否真实。请基于权威医学知识和研究提供详细解释。"
    : `请基于权威医学知识和研究验证以下信息的真实性：\n\n${text}`;

  userMessage.content.push({ type: "text", text: promptText });
  messages.push(userMessage);

  // 第一轮调用
  let response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: modelName,
      messages,
      tools,
      temperature: 0.1,
      stream: false
    })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(`DeepSeek API Error: ${errData.error?.message || response.statusText}`);
  }

  let data = await response.json();
  let assistantMessage = data.choices?.[0]?.message;

  // 处理工具调用
  if (assistantMessage?.tool_calls && assistantMessage.tool_calls.length > 0) {
    // 将助手的消息添加到对话历史
    messages.push(assistantMessage);

    // 执行每个工具调用
    for (const toolCall of assistantMessage.tool_calls) {
      if (toolCall.function.name === "web_search") {
        const args = JSON.parse(toolCall.function.arguments);
        const searchResult = await executeWebSearch(args.query, sourceWebsites);

        // 添加工具结果到对话历史
        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: searchResult
        });
      }
    }

    // 第二轮调用：让模型基于搜索结果生成最终答案
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: modelName,
        messages,
        temperature: 0.1,
        stream: false
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(`DeepSeek API Error: ${errData.error?.message || response.statusText}`);
    }

    data = await response.json();
    assistantMessage = data.choices?.[0]?.message;
  }

  const outputText = assistantMessage?.content || "";

  const verdict = parseVerdict(outputText);
  const summary = extractSection(outputText, "SUMMARY:", "DETAILS:");
  const detailedExplanation = extractSection(outputText, "DETAILS:");
  const sources = extractMarkdownLinks(outputText);

  return {
    verdict,
    summary: summary || "无法获取摘要",
    detailedExplanation: detailedExplanation || outputText,
    sources,
  };
};

// --- Main Verification Function ---
export const verifyHealthClaim = async (
  text: string,
  imageBase64: string | undefined,
  mimeType: string = "image/jpeg",
  provider: ModelProvider = 'deepseek',
  apiKey: string = '',
  customConfig?: CustomConfig,
  sourceWebsites?: SourceWebsite[]
): Promise<AnalysisResult> => {

  try {
    // 1. 优先查询预存谣言库
    if (text && text.trim().length > 0) {
      const matchedRumors = searchRumorDatabase(text);
      if (matchedRumors.length > 0) {
        const bestMatch = matchedRumors[0];
        // 如果匹配分数非常高达标（>=90），直接返回预存结果，否则走 AI 联网搜索获取具体文章链接
        if (bestMatch.matchScore >= 90) {
          console.log(`[预存库命中] ID: ${bestMatch.entry.id}, 匹配度: ${bestMatch.matchScore}, 类型: ${bestMatch.matchType}`);
          return {
            verdict: bestMatch.entry.verdict,
            summary: bestMatch.entry.summary,
            detailedExplanation: bestMatch.entry.detailedExplanation,
            sources: bestMatch.entry.sources.map(s => ({ web: { title: s.name, uri: s.url } })),
          };
        }
      }
    }

    // 2. 预存库未命中，调用 AI
    return await callDeepSeek(text, imageBase64, mimeType, sourceWebsites);
  } catch (error) {
    console.error("Analysis Service Error:", error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("服务暂时不可用，请稍后重试。");
  }
};
