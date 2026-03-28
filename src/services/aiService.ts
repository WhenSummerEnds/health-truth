// ============================================================================
// HealthTruth V2 - AI模型服务
// ============================================================================

import type { ModelProvider, AnalysisResult, SearchResult } from '../types';
import { buildAnalysisPrompt } from './searchService';

interface AIConfig {
  provider: ModelProvider;
  apiKey: string;
  baseUrl?: string;
  modelName?: string;
}

// API配置
const API_CONFIGS: Record<ModelProvider, { baseUrl: string; modelName: string }> = {
  zhipu: {
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    modelName: 'glm-4-flash',
  },
  qwen: {
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    modelName: 'qwen-2.5-72b-instruct',
  },
  deepseek: {
    baseUrl: 'https://api.deepseek.com/v1',
    modelName: 'deepseek-chat',
  },
  custom: {
    baseUrl: '',
    modelName: '',
  },
};

/**
 * 调用AI模型进行分析
 */
export async function analyzeWithAI(
  query: string,
  searchResults: SearchResult[],
  config: AIConfig
): Promise<AnalysisResult> {
  const { provider, apiKey, baseUrl, modelName } = config;

  // 构建提示词
  const prompt = buildAnalysisPrompt(query, searchResults);

  // 获取provider配置
  const providerConfig = API_CONFIGS[provider];
  const actualBaseUrl = baseUrl || providerConfig.baseUrl;
  const actualModelName = modelName || providerConfig.modelName;

  if (!actualBaseUrl || !actualModelName) {
    throw new Error(`Invalid configuration for provider: ${provider}`);
  }

  // 构建请求体
  const requestBody = buildRequestBody(provider, prompt, actualModelName);

  try {
    const response = await fetch(`${actualBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`AI API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    return parseAIResponse(data, searchResults.length > 0);
  } catch (error) {
    console.error('AI analysis error:', error);
    throw error;
  }
}

/**
 * 构建请求体
 */
function buildRequestBody(provider: ModelProvider, prompt: string, modelName: string): Record<string, any> {
  const baseRequest = {
    model: modelName,
    messages: [
      {
        role: 'system',
        content: '你是一位专业的健康信息核查员。请严格根据提供的权威来源进行判断，不要编造信息。判断结果必须客观、科学。',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.3,
    max_tokens: 2000,
  };

  switch (provider) {
    case 'zhipu':
      return {
        ...baseRequest,
        stream: false,
      };
    case 'qwen':
      return {
        ...baseRequest,
        stream: false,
      };
    case 'deepseek':
      return {
        ...baseRequest,
        stream: false,
      };
    default:
      return baseRequest;
  }
}

/**
 * 解析AI响应
 */
function parseAIResponse(data: any, searchUsed: boolean): AnalysisResult {
  const content = data.choices?.[0]?.message?.content || '';

  try {
    // 尝试提取JSON
    let jsonStr = content;
    const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/) ||
                      content.match(/```\n([\s\S]*?)\n```/) ||
                      content.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      jsonStr = jsonMatch[0].replace(/```json\n?/, '').replace(/```$/, '');
    }

    const parsed = JSON.parse(jsonStr);

    return {
      verdict: normalizeVerdict(parsed.verdict),
      summary: parsed.summary || '无法解析结果',
      detailedExplanation: parsed.detailedExplanation || parsed.explanation || '',
      sources: parsed.sources || [],
      confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.7,
      fromCache: false,
      searchUsed,
    };
  } catch (error) {
    // 如果JSON解析失败，尝试从文本中提取信息
    console.error('Failed to parse AI response as JSON:', error);
    return extractFromText(content, searchUsed);
  }
}

/**
 * 标准化判断结果
 */
function normalizeVerdict(verdict: string): AnalysisResult['verdict'] {
  if (!verdict) return 'UNPROVEN';

  const normalized = verdict.toUpperCase().trim();

  if (['TRUE', 'T', '真实', '属实', '正确'].includes(normalized)) return 'TRUE';
  if (['FALSE', 'F', '虚假', '假', '错误', '谣言'].includes(normalized)) return 'FALSE';
  if (['MISLEADING', '误导', '部分错误', '片面'].includes(normalized)) return 'MISLEADING';

  return 'UNPROVEN';
}

/**
 * 从文本中提取判断结果
 */
function extractFromText(content: string, searchUsed: boolean): AnalysisResult {
  // 简单的文本分析作为后备
  const lowerContent = content.toLowerCase();

  let verdict: AnalysisResult['verdict'] = 'UNPROVEN';
  let summary = '请参考详细解释';
  let confidence = 0.5;

  if (lowerContent.includes('true') || lowerContent.includes('真实') || lowerContent.includes('属实')) {
    verdict = 'TRUE';
    confidence = 0.6;
  } else if (lowerContent.includes('false') || lowerContent.includes('虚假') || lowerContent.includes('谣言')) {
    verdict = 'FALSE';
    confidence = 0.6;
  } else if (lowerContent.includes('误导')) {
    verdict = 'MISLEADING';
    confidence = 0.6;
  }

  // 提取摘要（第一句完整的话）
  const sentences = content.split(/[。！？\n]/);
  for (const sentence of sentences) {
    if (sentence.trim().length > 10 && sentence.length < 100) {
      summary = sentence.trim();
      break;
    }
  }

  return {
    verdict,
    summary,
    detailedExplanation: content,
    sources: [],
    confidence,
    fromCache: false,
    searchUsed,
  };
}

/**
 * 检测API Key是否有效（简单测试）
 */
export async function validateAPIKey(config: AIConfig): Promise<boolean> {
  try {
    const providerConfig = API_CONFIGS[config.provider];
    const baseUrl = config.baseUrl || providerConfig.baseUrl;
    const modelName = config.modelName || providerConfig.modelName;

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: modelName,
        messages: [{ role: 'user', content: 'Hi' }],
        max_tokens: 5,
      }),
    });

    return response.ok;
  } catch {
    return false;
  }
}
