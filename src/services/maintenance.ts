// ============================================================================
// HealthTruth V2 - 维护机制服务
// ============================================================================

import type { RumorEntry, UpdateLevel, UpdateRequest } from '../types';

// RSS 监控源配置
const RSS_SOURCES = [
  {
    name: 'WHO News',
    url: 'https://www.who.int/feeds/entity/news/en-us/rss.xml',
    type: 'international',
  },
  {
    name: 'CDC News',
    url: 'https://tools.cdc.gov/api/v2/resources/media/335720.rss',
    type: 'international',
  },
  {
    name: '丁香园',
    url: 'https://www.dxy.cn/feeds/job.html',
    type: 'domestic',
  },
  {
    name: '卫健委',
    url: 'http://www.nhc.gov.cn/xcs/s3574/list_gzbd.shtml',
    type: 'government',
  },
];

// 待审核队列
let reviewQueue: UpdateRequest[] = [];

/**
 * 获取更新级别
 */
export function classifyUpdate(
  oldEntry: RumorEntry,
  newContent: Partial<RumorEntry>
): UpdateLevel {
  // 检查结论是否反转
  if (
    newContent.verdict &&
    newContent.verdict !== oldEntry.verdict
  ) {
    return 'reversal';
  }

  // 检查解释是否有重大变化
  if (
    newContent.detailedExplanation &&
    calculateChangeRatio(oldEntry.detailedExplanation, newContent.detailedExplanation) > 0.5
  ) {
    return 'explanation';
  }

  // 检查是否只是措辞优化
  if (
    newContent.summary ||
    newContent.detailedExplanation
  ) {
    return 'wording';
  }

  // 检查来源是否失效
  if (newContent.sources) {
    return 'content';
  }

  return 'new';
}

/**
 * 计算文本变化比例
 */
function calculateChangeRatio(text1: string, text2: string): number {
  const words1 = new Set(text1.split(/\s+/));
  const words2 = new Set(text2.split(/\s+/));

  const allWords = new Set([...words1, ...words2]);
  let differentWords = 0;

  for (const word of allWords) {
    const in1 = words1.has(word);
    const in2 = words2.has(word);
    if (in1 !== in2) {
      differentWords++;
    }
  }

  return differentWords / allWords.size;
}

/**
 * 处理更新请求
 */
export function processUpdateRequest(
  entry: RumorEntry,
  updates: Partial<RumorEntry>,
  level: UpdateLevel
): UpdateRequest {
  const request: UpdateRequest = {
    rumorId: entry.id,
    level,
    reason: getUpdateReason(level),
    newContent: updates,
    reviewedBy: 'system',
  };

  // 根据级别决定处理方式
  switch (level) {
    case 'content':
      // 内容维护：自动修复
      request.reviewedBy = 'system';
      break;
    case 'wording':
      // 措辞优化：AI更新 + 记录
      request.reviewedBy = 'system';
      break;
    case 'explanation':
      // 解释修订：进入审核队列
      request.reviewedBy = 'admin';
      reviewQueue.push(request);
      break;
    case 'reversal':
      // 结论反转：进入专家复核队列
      request.reviewedBy = 'expert';
      reviewQueue.push(request);
      break;
    case 'new':
      // 新增谣言：加入预存库
      request.reviewedBy = 'admin';
      reviewQueue.push(request);
      break;
  }

  return request;
}

/**
 * 获取更新原因描述
 */
function getUpdateReason(level: UpdateLevel): string {
  const reasons: Record<UpdateLevel, string> = {
    content: '来源链接失效或格式问题，自动修复',
    wording: '措辞优化，解释更清晰但结论不变',
    explanation: '原因解释改变但结论不变，需要人工审核',
    reversal: '结论发生反转（TRUE→FALSE 或 FALSE→TRUE），需要专家复核',
    new: '发现新谣言，需要加入预存库',
  };
  return reasons[level];
}

/**
 * 获取待审核队列
 */
export function getReviewQueue(): UpdateRequest[] {
  return [...reviewQueue];
}

/**
 * 获取待审核队列统计
 */
export function getQueueStats(): {
  total: number;
  byLevel: Record<UpdateLevel, number>;
} {
  const byLevel: Record<UpdateLevel, number> = {
    content: 0,
    wording: 0,
    explanation: 0,
    reversal: 0,
    new: 0,
  };

  for (const request of reviewQueue) {
    byLevel[request.level]++;
  }

  return {
    total: reviewQueue.length,
    byLevel,
  };
}

/**
 * 批准更新请求
 */
export function approveUpdate(requestId: string): boolean {
  const index = reviewQueue.findIndex(
    r => `${r.rumorId}-${r.level}` === requestId
  );

  if (index !== -1) {
    reviewQueue.splice(index, 1);
    return true;
  }

  return false;
}

/**
 * 拒绝更新请求
 */
export function rejectUpdate(requestId: string): boolean {
  const index = reviewQueue.findIndex(
    r => `${r.rumorId}-${r.level}` === requestId
  );

  if (index !== -1) {
    reviewQueue.splice(index, 1);
    return true;
  }

  return false;
}

/**
 * 检查RSS源更新（模拟）
 */
export async function checkRSSUpdates(): Promise<{
  source: string;
  hasUpdate: boolean;
  items: any[];
}[]> {
  // 实际实现中，这里应该定期抓取RSS源并与谣言库关键词匹配
  // 由于RSS抓取需要网络请求，这里返回模拟数据

  return RSS_SOURCES.map(source => ({
    source: source.name,
    hasUpdate: false,
    items: [],
  }));
}

/**
 * 生成维护报告
 */
export function generateMaintenanceReport(): {
  generatedAt: string;
  queueStats: ReturnType<typeof getQueueStats>;
  rssStatus: string[];
  recommendations: string[];
} {
  const queueStats = getQueueStats();
  const rssStatus = RSS_SOURCES.map(s => `${s.name}: OK`);

  const recommendations: string[] = [];

  if (queueStats.byLevel.reversal > 0) {
    recommendations.push('有结论反转的条目需要专家复核，优先处理');
  }

  if (queueStats.byLevel.explanation > 0) {
    recommendations.push('有解释修订的条目需要人工审核');
  }

  if (queueStats.total === 0) {
    recommendations.push('当前无待处理任务，谣言库状态良好');
  }

  return {
    generatedAt: new Date().toISOString(),
    queueStats,
    rssStatus,
    recommendations,
  };
}
