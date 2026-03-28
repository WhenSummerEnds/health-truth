// ============================================================================
// HealthTruth V2 - 谣言数据库服务
// ============================================================================

import type { RumorEntry, Verdict, AnalysisResult } from '../types';

// JSON数据（运行时导入）
// @ts-ignore - JSON导入
import rumorData from '../../data/rumors.json';

// 内存缓存
let rumorCache: Map<string, RumorEntry> | null = null;

/**
 * 初始化谣言库缓存
 */
function initCache(): void {
  if (rumorCache) return;
  rumorCache = new Map();

  for (const entry of rumorData.entries) {
    // 类型断言确保verdict是有效的Verdict类型
    const typedEntry = entry as RumorEntry;
    rumorCache.set(typedEntry.id, typedEntry);
    // 同时按关键词建立索引
    for (const keyword of typedEntry.keywords) {
      const key = keyword.toLowerCase();
      const existing = keywordIndex.get(key) || [];
      existing.push(typedEntry.id);
      keywordIndex.set(key, existing);
    }
  }
}

// 关键词索引
const keywordIndex = new Map<string, string[]>();

/**
 * 获取所有谣言条目
 */
export function getAllRumors(): RumorEntry[] {
  initCache();
  return Array.from(rumorCache!.values());
}

/**
 * 根据ID获取谣言
 */
export function getRumorById(id: string): RumorEntry | undefined {
  initCache();
  return rumorCache!.get(id);
}

/**
 * 计算两个字符串的相似度（简单实现）
 */
function calculateSimilarity(str1: string, str2: string): number {
  const s1 = str1.toLowerCase();
  const s2 = str2.toLowerCase();

  if (s1 === s2) return 1;
  if (s1.includes(s2) || s2.includes(s1)) return 0.8;

  // 简单的词袋相似度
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
 * 根据关键词匹配谣言
 */
export function findRumorByQuery(query: string): { entry: RumorEntry; score: number } | null {
  initCache();

  const queryLower = query.toLowerCase();
  const queryWords = queryLower.split(/[\s\，。！？、]/).filter(w => w.length > 1);

  let bestMatch: { entry: RumorEntry; score: number } | null = null;

  // 检查关键词索引
  for (const word of queryWords) {
    const matchingIds = keywordIndex.get(word);
    if (matchingIds) {
      for (const id of matchingIds) {
        const entry = rumorCache!.get(id)!;
        // 基础分数
        let score = 0.6;

        // 精确关键词匹配加分
        for (const keyword of entry.keywords) {
          if (queryLower.includes(keyword.toLowerCase())) {
            score += 0.15;
          }
        }

        // 查询模式匹配
        for (const pattern of entry.queryPatterns) {
          const sim = calculateSimilarity(query, pattern);
          if (sim > 0.5) {
            score += sim * 0.3;
          }
        }

        score = Math.min(score, 1);

        if (!bestMatch || score > bestMatch.score) {
          bestMatch = { entry, score };
        }
      }
    }
  }

  // 直接全文匹配检查
  for (const [, entry] of rumorCache!) {
    // 检查摘要或详细解释是否包含查询内容
    const summarySim = calculateSimilarity(query, entry.summary);
    if (summarySim > 0.4) {
      const score = summarySim * 0.7;
      if (!bestMatch || score > bestMatch.score) {
        bestMatch = { entry, score };
      }
    }
  }

  return bestMatch && bestMatch.score >= 0.6 ? bestMatch : null;
}

/**
 * 将谣言条目转换为分析结果
 */
export function convertToAnalysisResult(entry: RumorEntry, searchUsed: boolean = false): AnalysisResult {
  return {
    verdict: entry.verdict,
    summary: entry.summary,
    detailedExplanation: entry.detailedExplanation,
    sources: entry.sources.map(s => ({
      title: s.name,
      url: s.url,
    })),
    confidence: 0.95,
    fromCache: true,
    searchUsed,
  };
}

/**
 * 添加新谣言
 */
export function addRumor(entry: Omit<RumorEntry, 'id'>): RumorEntry {
  initCache();

  const id = `rumor-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const newEntry: RumorEntry = { ...entry, id };

  rumorCache!.set(id, newEntry);

  // 更新关键词索引
  for (const keyword of entry.keywords) {
    const key = keyword.toLowerCase();
    const existing = keywordIndex.get(key) || [];
    existing.push(id);
    keywordIndex.set(key, existing);
  }

  return newEntry;
}

/**
 * 更新谣言条目
 */
export function updateRumor(id: string, updates: Partial<RumorEntry>): RumorEntry | null {
  initCache();

  const existing = rumorCache!.get(id);
  if (!existing) return null;

  const updated: RumorEntry = {
    ...existing,
    ...updates,
    id, // 确保ID不变
    updateHistory: [
      ...existing.updateHistory,
      {
        date: new Date().toISOString().split('T')[0] || '',
        reason: updates.updateHistory?.[updates.updateHistory.length - 1]?.reason || '手动更新',
        updatedBy: 'admin' as const,
      },
    ],
  };

  rumorCache!.set(id, updated);
  return updated;
}

/**
 * 获取谣言统计信息
 */
export function getRumorStats(): {
  total: number;
  byCategory: Record<string, number>;
  byVerdict: Record<Verdict, number>;
} {
  const entries = getAllRumors();

  const byCategory: Record<string, number> = {};
  const byVerdict: Record<Verdict, number> = {
    TRUE: 0,
    FALSE: 0,
    MISLEADING: 0,
    UNPROVEN: 0,
  };

  for (const entry of entries) {
    byCategory[entry.category] = (byCategory[entry.category] || 0) + 1;
    byVerdict[entry.verdict]++;
  }

  return {
    total: entries.length,
    byCategory,
    byVerdict,
  };
}
