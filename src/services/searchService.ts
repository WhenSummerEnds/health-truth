// ============================================================================
// HealthTruth V2 - 搜索服务（腾讯云 ES）
// ============================================================================

import type { SearchResult } from '../types';

// ES配置
const ES_CONFIG = {
  host: import.meta.env.VITE_ES_HOST || 'https://es-xxx.tencentcs.com',
  index: import.meta.env.VITE_ES_INDEX || 'health_rumors',
};

/**
 * 搜索权威健康信息来源
 */
export async function searchHealthInfo(
  query: string,
  options: {
    size?: number;
    from?: number;
  } = {}
): Promise<SearchResult[]> {
  const { size = 5, from = 0 } = options;

  try {
    const response = await fetch(`${ES_CONFIG.host}/${ES_CONFIG.index}/_search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: {
          multi_match: {
            query,
            fields: ['title^2', 'content', 'summary'],
            type: 'best_fields',
            fuzziness: 'AUTO',
          },
        },
        from,
        size,
        _source: ['title', 'url', 'snippet'],
      }),
    });

    if (!response.ok) {
      throw new Error(`ES search failed: ${response.status}`);
    }

    const data = await response.json();

    return data.hits.hits.map((hit: any) => ({
      title: hit._source.title,
      url: hit._source.url,
      snippet: hit._source.snippet || '',
      score: hit._score,
    }));
  } catch (error) {
    console.error('ES search error:', error);
    return [];
  }
}

/**
 * 构建AI分析提示词
 */
export function buildAnalysisPrompt(
  query: string,
  searchResults: SearchResult[]
): string {
  const sourcesText = searchResults
    .map((r, i) => `[${i + 1}] ${r.title}\nURL: ${r.url}\n摘要: ${r.snippet}`)
    .join('\n\n');

  return `你是一位专业的健康信息核查员。请根据以下权威来源，核查用户提出的健康声明是否属实。

用户声明：${query}

权威来源：
${sourcesText}

请分析以上信息，给出你的判断和详细解释。

判断结果格式要求：
- verdit: TRUE（真实）/ FALSE（虚假）/ MISLEADING（误导）/ UNPROVEN（未证实）
- summary: 一句话总结判断（20字以内）
- detailedExplanation: 详细解释（200-500字），说明判断理由和科学依据
- confidence: 可信度（0-1之间的数字）

请以JSON格式输出结果。`;
}

/**
 * 模拟搜索（当ES不可用时的备选方案）
 * 使用公开的健康API进行搜索
 */
export async function fallbackSearch(query: string): Promise<SearchResult[]> {
  // 这里可以接入其他搜索API作为备选
  // 例如：丁香园搜索、知乎搜索等

  try {
    // 使用 DuckDuckGo 的 Lite 版本进行无Cookie搜索
    const encodedQuery = encodeURIComponent(`${query} site:dxy.cn OR site:who.int OR site:cdc.gov`);
    const response = await fetch(
      `https://lite.duckduckgo.com/lite/?q=${encodedQuery}&kl=cn-zh`
    );

    if (!response.ok) {
      return [];
    }

    const html = await response.text();

    // 简单的HTML解析，提取搜索结果
    const results: SearchResult[] = [];
    const regex = /<a class="result__a" href="([^"]+)">([^<]+)<\/a>[\s\S]*?<a class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g;

    let match;
    while ((match = regex.exec(html)) !== null && results.length < 5) {
      const title = match[2]?.trim() || '';
      const url = match[1] || '';
      const snippet = match[3]?.replace(/<[^>]+>/g, '').trim() || '';
      if (title && url) {
        results.push({
          title,
          url,
          snippet,
          score: 1 - results.length * 0.1,
        });
      }
    }

    return results;
  } catch (error) {
    console.error('Fallback search error:', error);
    return [];
  }
}

/**
 * 检查ES服务是否可用
 */
export async function checkESHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${ES_CONFIG.host}/_cluster/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(5000),
    });
    return response.ok;
  } catch {
    return false;
  }
}
