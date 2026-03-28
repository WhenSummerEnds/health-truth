// ============================================================================
// HealthTruth V2 - API服务（调用云函数）
// ============================================================================

import type { AnalysisResult, ModelProvider, SearchResult } from '../types';
import { findRumorByQuery, convertToAnalysisResult } from './rumorDatabase';
import { searchHealthInfo, fallbackSearch } from './searchService';
import { analyzeWithAI } from './aiService';

interface AnalyzeOptions {
  apiGatewayUrl: string;
  modelConfig: {
    provider: ModelProvider;
    apiKey: string;
    baseUrl?: string;
    modelName?: string;
  };
  useLocalCache?: boolean;
  useLocalSearch?: boolean;
}

/**
 * 综合分析入口
 */
export async function analyzeHealthClaim(
  query: string,
  options: AnalyzeOptions
): Promise<AnalysisResult> {
  const {
    apiGatewayUrl,
    modelConfig,
    useLocalCache = true,
    useLocalSearch = true,
  } = options;

  // Step 1: 预存谣言库匹配（本地）
  if (useLocalCache) {
    const cacheMatch = findRumorByQuery(query);
    if (cacheMatch && cacheMatch.score >= 0.8) {
      console.log(`[Cache] Hit with score ${cacheMatch.score.toFixed(2)}`);
      return convertToAnalysisResult(cacheMatch.entry, false);
    }
  }

  // Step 2: 搜索权威来源
  let searchResults: SearchResult[] = [];
  if (useLocalSearch) {
    // 优先使用本地ES搜索
    searchResults = await searchHealthInfo(query);
    // 如果ES不可用，使用备选搜索
    if (searchResults.length === 0) {
      searchResults = await fallbackSearch(query);
    }
  }

  // Step 3: 调用云函数或本地AI
  if (apiGatewayUrl) {
    try {
      const response = await fetch(apiGatewayUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query,
          searchResults,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          return {
            ...result.data,
            searchUsed: searchResults.length > 0,
          };
        }
      }
    } catch (error) {
      console.error('[API] Cloud function call failed:', error);
    }
  }

  // 如果云函数不可用，使用本地AI
  try {
    return await analyzeWithAI(query, searchResults, modelConfig);
  } catch (error) {
    console.error('[AI] Local AI call failed:', error);
    throw error;
  }
}

/**
 * 检测服务可用性
 */
export async function checkServiceHealth(apiGatewayUrl: string): Promise<{
  api: boolean;
  es: boolean;
}> {
  const results = {
    api: false,
    es: false,
  };

  // 检测API网关
  if (apiGatewayUrl) {
    try {
      const response = await fetch(apiGatewayUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'health' }),
      });
      results.api = response.ok;
    } catch {
      results.api = false;
    }
  }

  return results;
}
