// ============================================================================
// HealthTruth V2 - 维护云函数
// ============================================================================

const https = require('https');
const http = require('http');

// ============================================================================
// 配置
// ============================================================================
const CONFIG = {
  esHost: process.env.ES_HOST || '',
  esIndex: process.env.ES_INDEX || 'health_rumors',
  adminApiKey: process.env.ADMIN_API_KEY || '',
};

// ============================================================================
// 工具函数
// ============================================================================

/**
 * 规范化文本（计算相似度用）
 */
function normalizeText(text) {
  return text.toLowerCase().replace(/[\s\，。！？、]/g, '');
}

/**
 * 计算文本变化程度
 */
function calculateChangeRatio(text1, text2) {
  if (text1 === text2) return 0;
  if (!text1 || !text2) return 1;

  const words1 = new Set(normalizeText(text1).split(''));
  const words2 = new Set(normalizeText(text2).split(''));

  const allWords = new Set([...words1, ...words2]);
  let differentWords = 0;

  for (const word of allWords) {
    if (words1.has(word) !== words2.has(word)) {
      differentWords++;
    }
  }

  return differentWords / allWords.size;
}

/**
 * 分类更新级别
 */
function classifyUpdate(oldEntry, newContent) {
  // 结论反转
  if (newContent.verdict && newContent.verdict !== oldEntry.verdict) {
    return 'reversal';
  }

  // 解释重大变化
  if (
    newContent.detailedExplanation &&
    calculateChangeRatio(oldEntry.detailedExplanation, newContent.detailedExplanation) > 0.5
  ) {
    return 'explanation';
  }

  // 措辞优化
  if (newContent.summary || newContent.detailedExplanation) {
    return 'wording';
  }

  // 内容维护
  if (newContent.sources) {
    return 'content';
  }

  return 'new';
}

/**
 * 获取更新原因
 */
function getUpdateReason(level) {
  const reasons = {
    content: '来源链接失效或格式问题',
    wording: '措辞优化，解释更清晰但结论不变',
    explanation: '原因解释改变但结论不变',
    reversal: '结论发生反转',
    new: '新增谣言条目',
  };
  return reasons[level] || '未知';
}

// RSS 监控源
const RSS_SOURCES = [
  { name: 'WHO', url: 'https://www.who.int/feeds/entity/news/en-us/rss.xml' },
  { name: 'CDC', url: 'https://tools.cdc.gov/api/v2/resources/media/335720.rss' },
  { name: '丁香园', url: 'https://www.dxy.cn/feeds/job.html' },
];

/**
 * 抓取RSS内容
 */
async function fetchRSS(url) {
  return new Promise((resolve) => {
    const urlObj = new URL(url);
    const protocol = urlObj.protocol === 'https:' ? https : http;

    const req = protocol.get(urlObj, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    });

    req.on('error', () => resolve(''));
    req.setTimeout(5000, () => {
      req.destroy();
      resolve('');
    });
  });
}

/**
 * 简单的RSS解析
 */
function parseRSSSimple(xml) {
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;

  while ((match = itemRegex.exec(xml)) !== null) {
    const itemXml = match[1];
    const titleMatch = itemXml.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/) ||
                       itemXml.match(/<title>([\s\S]*?)<\/title>/);
    const linkMatch = itemXml.match(/<link>([\s\S]*?)<\/link>/);

    if (titleMatch) {
      items.push({
        title: titleMatch[1].trim(),
        link: linkMatch ? linkMatch[1].trim() : '',
      });
    }
  }

  return items;
}

// ============================================================================
// 更新队列（内存存储，生产环境应使用数据库）
// ============================================================================
let updateQueue = [];

/**
 * 主处理函数 - 维护操作
 */
exports.main = async (event, context) => {
  const { action } = event;

  // 验证API Key
  if (event.apiKey && event.apiKey !== CONFIG.adminApiKey) {
    return {
      success: false,
      error: 'Unauthorized',
    };
  }

  try {
    switch (action) {
      case 'check_updates':
        return await handleCheckUpdates();
      case 'get_queue':
        return handleGetQueue();
      case 'approve':
        return handleApprove(event.requestId);
      case 'reject':
        return handleReject(event.requestId);
      case 'report':
        return handleGenerateReport();
      default:
        return {
          success: false,
          error: 'Unknown action',
        };
    }
  } catch (error) {
    console.error('Maintenance error:', error);
    return {
      success: false,
      error: error.message || 'Internal error',
    };
  }
};

/**
 * 检查更新
 */
async function handleCheckUpdates() {
  const results = [];

  for (const source of RSS_SOURCES) {
    try {
      const xml = await fetchRSS(source.url);
      const items = parseRSSSimple(xml);

      results.push({
        source: source.name,
        hasUpdate: items.length > 0,
        itemCount: items.length,
        latestItems: items.slice(0, 3),
      });
    } catch (e) {
      results.push({
        source: source.name,
        hasUpdate: false,
        error: e.message,
      });
    }
  }

  return {
    success: true,
    data: {
      checkedAt: new Date().toISOString(),
      sources: results,
      queueLength: updateQueue.length,
    },
  };
}

/**
 * 获取更新队列
 */
function handleGetQueue() {
  return {
    success: true,
    data: {
      total: updateQueue.length,
      items: updateQueue,
    },
  };
}

/**
 * 批准更新
 */
function handleApprove(requestId) {
  const index = updateQueue.findIndex(
    r => `${r.rumorId}-${r.level}` === requestId
  );

  if (index === -1) {
    return {
      success: false,
      error: 'Request not found',
    };
  }

  const approved = updateQueue.splice(index, 1)[0];
  approved.status = 'approved';
  approved.approvedAt = new Date().toISOString();

  return {
    success: true,
    data: approved,
  };
}

/**
 * 拒绝更新
 */
function handleReject(requestId) {
  const index = updateQueue.findIndex(
    r => `${r.rumorId}-${r.level}` === requestId
  );

  if (index === -1) {
    return {
      success: false,
      error: 'Request not found',
    };
  }

  const rejected = updateQueue.splice(index, 1)[0];
  rejected.status = 'rejected';
  rejected.rejectedAt = new Date().toISOString();

  return {
    success: true,
    data: rejected,
  };
}

/**
 * 生成维护报告
 */
function handleGenerateReport() {
  const byLevel = {
    content: 0,
    wording: 0,
    explanation: 0,
    reversal: 0,
    new: 0,
  };

  for (const req of updateQueue) {
    byLevel[req.level]++;
  }

  const recommendations = [];

  if (byLevel.reversal > 0) {
    recommendations.push('有结论反转条目需要专家复核');
  }
  if (byLevel.explanation > 0) {
    recommendations.push('有解释修订条目需要人工审核');
  }
  if (updateQueue.length === 0) {
    recommendations.push('当前无待处理任务');
  }

  return {
    success: true,
    data: {
      generatedAt: new Date().toISOString(),
      queueStats: {
        total: updateQueue.length,
        byLevel,
      },
      recommendations,
    },
  };
}
