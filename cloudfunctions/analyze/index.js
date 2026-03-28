// ============================================================================
// HealthTruth V2 - 分析云函数
// ============================================================================

const https = require('https');
const http = require('http');

// ============================================================================
// 配置（环境变量）
// ============================================================================
const CONFIG = {
  esHost: process.env.ES_HOST || '',
  esIndex: process.env.ES_INDEX || 'health_rumors',
  modelProvider: process.env.MODEL_PROVIDER || 'zhipu',
  modelApiKey: process.env.MODEL_API_KEY || '',
  modelBaseUrl: process.env.MODEL_BASE_URL || '',
};

// 预存谣言库（内嵌）
const RUMOR_DATABASE = require('./rumors.json');

// ============================================================================
// 工具函数
// ============================================================================

/**
 * 计算字符串相似度
 */
function calculateSimilarity(str1, str2) {
  const s1 = str1.toLowerCase();
  const s2 = str2.toLowerCase();

  if (s1 === s2) return 1;
  if (s1.includes(s2) || s2.includes(s1)) return 0.8;

  const words1 = new Set(s1.split(/[\s\，。！？、]/).filter(w => w.length > 1));
  const words2 = new Set(s2.split(/[\s\，。！？、]/).filter(w => w.length > 1));

  if (words1.size === 0 || words2.size === 0) return 0;

  let intersection = 0;
  for (const word of words1) {
    if (words2.has(word)) intersection++;
  }

  return (2 * intersection) / (words1.size + words2.size);
}

/**
 * 查找匹配的谣言
 */
function findRumorByQuery(query) {
  const queryLower = query.toLowerCase();
  const queryWords = queryLower.split(/[\s\，。！？、]/).filter(w => w.length > 1);

  let bestMatch = null;

  for (const entry of RUMOR_DATABASE.entries) {
    let score = 0;

    // 关键词匹配
    for (const keyword of entry.keywords) {
      if (queryLower.includes(keyword.toLowerCase())) {
        score += 0.2;
      }
    }

    // 查询模式匹配
    for (const pattern of entry.queryPatterns) {
      const sim = calculateSimilarity(query, pattern);
      if (sim > 0.5) {
        score += sim * 0.3;
      }
    }

    // 摘要匹配
    const summarySim = calculateSimilarity(query, entry.summary);
    if (summarySim > 0.4) {
      score += summarySim * 0.4;
    }

    score = Math.min(score, 1);

    if (score >= 0.6 && (!bestMatch || score > bestMatch.score)) {
      bestMatch = { entry, score };
    }
  }

  return bestMatch;
}

/**
 * 搜索ES
 */
async function searchES(query) {
  if (!CONFIG.esHost) {
    return [];
  }

  try {
    const postData = JSON.stringify({
      query: {
        multi_match: {
          query,
          fields: ['title^2', 'content', 'summary'],
          type: 'best_fields',
          fuzziness: 'AUTO',
        },
      },
      size: 5,
      _source: ['title', 'url', 'snippet'],
    });

    const url = new URL(`${CONFIG.esHost}/${CONFIG.esIndex}/_search`);
    const protocol = url.protocol === 'https:' ? https : http;

    return new Promise((resolve, reject) => {
      const req = protocol.request({
        hostname: url.hostname,
        port: url.port,
        path: url.pathname,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData),
        },
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try {
            const result = JSON.parse(data);
            const hits = result.hits?.hits || [];
            resolve(hits.map(hit => ({
              title: hit._source.title,
              url: hit._source.url,
              snippet: hit._source.snippet || '',
              score: hit._score,
            })));
          } catch (e) {
            reject(e);
          }
        });
      });

      req.on('error', reject);
      req.write(postData);
      req.end();
    });
  } catch (error) {
    console.error('ES search error:', error);
    return [];
  }
}

/**
 * 调用AI模型
 */
async function callAI(query, searchResults) {
  if (!CONFIG.modelApiKey) {
    throw new Error('MODEL_API_KEY not configured');
  }

  const sourcesText = searchResults
    .map((r, i) => `[${i + 1}] ${r.title}\nURL: ${r.url}\n摘要: ${r.snippet}`)
    .join('\n\n');

  const prompt = `你是一位专业的健康信息核查员。请根据以下权威来源，核查用户提出的健康声明是否属实。

用户声明：${query}

权威来源：
${sourcesText || '无可用来源，请基于你的知识进行判断，但请注明知识截止日期。'}

请分析以上信息，给出你的判断和详细解释。

判断结果格式要求：
- verdict: TRUE（真实）/ FALSE（虚假）/ MISLEADING（误导）/ UNPROVEN（未证实）
- summary: 一句话总结判断（20字以内）
- detailedExplanation: 详细解释（200-500字），说明判断理由和科学依据
- confidence: 可信度（0-1之间的数字）
- sources: 参考来源数组，每项包含 title 和 url

请以JSON格式输出结果。`;

  // 获取API配置
  const apiConfigs = {
    zhipu: { baseUrl: 'https://open.bigmodel.cn/api/paas/v4', model: 'glm-4' },
    qwen: { baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-2.5-72b-instruct' },
    deepseek: { baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
  };

  const provider = CONFIG.modelProvider || 'zhipu';
  const apiConfig = apiConfigs[provider] || apiConfigs.zhipu;
  const baseUrl = CONFIG.modelBaseUrl || apiConfig.baseUrl;
  const modelName = apiConfig.model;

  const requestBody = {
    model: modelName,
    messages: [
      { role: 'system', content: '你是一位专业的健康信息核查员。请严格根据提供的权威来源进行判断，不要编造信息。判断结果必须客观、科学。' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.3,
    max_tokens: 2000,
  };

  return new Promise((resolve, reject) => {
    const url = new URL(`${baseUrl}/chat/completions`);
    const protocol = url.protocol === 'https:' ? https : http;

    const postData = JSON.stringify(requestBody);

    const req = protocol.request({
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${CONFIG.modelApiKey}`,
        'Content-Length': Buffer.byteLength(postData),
      },
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          const content = result.choices?.[0]?.message?.content || '';

          // 解析JSON响应
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            resolve(JSON.parse(jsonMatch[0]));
          } else {
            resolve({
              verdict: 'UNPROVEN',
              summary: '解析失败',
              detailedExplanation: content,
              confidence: 0.3,
              sources: [],
            });
          }
        } catch (e) {
          reject(new Error(`Failed to parse AI response: ${e.message}`));
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

/**
 * 主处理函数
 */
exports.main = async (event, context) => {
  try {
    const { query, imageBase64, mimeType } = event;

    if (!query) {
      return {
        success: false,
        error: 'Query is required',
      };
    }

    // Step 1: 预存谣言库匹配
    const cacheMatch = findRumorByQuery(query);
    if (cacheMatch && cacheMatch.score >= 0.8) {
      return {
        success: true,
        data: {
          verdict: cacheMatch.entry.verdict,
          summary: cacheMatch.entry.summary,
          detailedExplanation: cacheMatch.entry.detailedExplanation,
          sources: cacheMatch.entry.sources,
          confidence: Math.min(cacheMatch.score + 0.1, 0.99),
          fromCache: true,
          searchUsed: false,
        },
      };
    }

    // Step 2: ES搜索
    const searchResults = await searchES(query);

    // Step 3: AI分析
    const aiResult = await callAI(query, searchResults);

    return {
      success: true,
      data: {
        verdict: aiResult.verdict || 'UNPROVEN',
        summary: aiResult.summary || '无法确定',
        detailedExplanation: aiResult.detailedExplanation || '',
        sources: aiResult.sources || searchResults.map(r => ({ title: r.title, url: r.url })),
        confidence: aiResult.confidence || 0.5,
        fromCache: false,
        searchUsed: searchResults.length > 0,
      },
    };
  } catch (error) {
    console.error('Analysis error:', error);
    return {
      success: false,
      error: error.message || 'Internal error',
    };
  }
};
