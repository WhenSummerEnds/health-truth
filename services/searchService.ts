import { SourceWebsite } from '../types';
import { ADMIN_CONFIG } from '../adminConfig';

export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
}

export interface SearchResponse {
  webPages?: {
    value?: Array<{
      name: string;
      url: string;
      snippet: string;
    }>;
  };
}

/**
 * 构建搜索查询，使用 site: 语法限制在预设网站范围内
 */
const buildSearchQuery = (query: string, sourceWebsites: SourceWebsite[]): string => {
  const enabledWebsites = sourceWebsites.filter(w => w.enabled);

  if (enabledWebsites.length === 0) {
    return query;
  }

  // 分离普通网站和微信公众号
  const regularWebsites = enabledWebsites.filter(w => !w.officialAccount);
  const wechatAccounts = enabledWebsites.filter(w => w.officialAccount);

  // 为每个网站构建 site: 查询
  const siteQueries: string[] = [];

  // 添加普通网站的 site: 查询
  regularWebsites.forEach(website => {
    siteQueries.push(`site:${website.url}`);
  });

  // 对于微信公众号，使用微信公众号文章搜索
  if (wechatAccounts.length > 0) {
    const accountNames = wechatAccounts.map(w => w.name).join(' OR ');
    siteQueries.push(`(${accountNames}) site:mp.weixin.qq.com`);
  }

  // 组合查询：如果在特定网站范围内，使用 OR 连接
  if (siteQueries.length > 0) {
    const siteFilter = siteQueries.join(' OR ');
    return `(${siteFilter}) ${query}`;
  }

  return query;
};

/**
 * 调用 Bing Search API 进行实时搜索
 */
export const searchWithBing = async (
  query: string,
  sourceWebsites: SourceWebsite[]
): Promise<SearchResult[]> => {
  // 检查是否启用联网搜索
  if (!ADMIN_CONFIG.enableOnlineSearch) {
    return [];
  }

  const apiKey = ADMIN_CONFIG.bingSearchApiKey;

  if (!apiKey) {
    console.warn('Bing Search API Key 未配置，跳过实时搜索');
    return [];
  }

  const searchQuery = buildSearchQuery(query, sourceWebsites);
  const url = 'https://api.bing.microsoft.com/v7.0/search';

  try {
    const response = await fetch(
      `${url}?q=${encodeURIComponent(searchQuery)}&count=10&mkt=zh-CN`,
      {
        method: 'GET',
        headers: {
          'Ocp-Apim-Subscription-Key': apiKey,
        },
      }
    );

    if (!response.ok) {
      console.error('Bing Search API Error:', response.status, response.statusText);
      return [];
    }

    const data: SearchResponse = await response.json();

    const results: SearchResult[] = (data.webPages?.value || []).map(item => ({
      title: item.name,
      url: item.url,
      snippet: item.snippet,
    }));

    return results;
  } catch (error) {
    console.error('Search service error:', error);
    return [];
  }
};

/**
 * 将搜索结果格式化为上下文文本
 */
export const formatSearchResults = (results: SearchResult[]): string => {
  if (results.length === 0) {
    return '未找到相关搜索结果。';
  }

  const formattedResults = results
    .map((result, index) => {
      return `
【来源 ${index + 1}】
标题: ${result.title}
链接: ${result.url}
摘要: ${result.snippet}
`;
    })
    .join('\n');

  return `
以下是从权威来源搜索到的相关信息：

${formattedResults}

请基于以上搜索结果进行事实核查。
`;
};
