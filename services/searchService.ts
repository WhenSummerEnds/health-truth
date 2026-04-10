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
 * 使用 DuckDuckGo HTML 版本进行免费实时搜索
 * 无需 API Key，直接调用
 */
export const searchWithDuckDuckGo = async (
  query: string,
  sourceWebsites: SourceWebsite[]
): Promise<SearchResult[]> => {
  // 优先使用权威网站的 site: 搜索
  const enabledWebsites = sourceWebsites.filter(w => w.enabled);
  let searchQuery = query;

  // 如果有启用权威网站，添加 site: 限制
  if (enabledWebsites.length > 0) {
    const regularWebsites = enabledWebsites.filter(w => !w.officialAccount);
    const siteQueries: string[] = [];

    regularWebsites.forEach(website => {
      // 从完整 URL 中提取域名
      try {
        const url = new URL(website.url);
        siteQueries.push(`site:${url.hostname}`);
      } catch (e) {
        // 如果不是有效 URL，使用原始字符串
        siteQueries.push(`site:${website.url}`);
      }
    });

    if (siteQueries.length > 0) {
      searchQuery = `${searchQuery} (${siteQueries.join(' OR ')})`;
    }
  }

  // 添加健康相关关键词提高搜索质量
  const healthQuery = `${searchQuery} 健康 医学 辟谣`;

  try {
    // 使用 DuckDuckGo HTML API（免费，无需 Key）
    const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(healthQuery)}&kl=cn-zh`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'text/html',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!response.ok) {
      console.error('DuckDuckGo Search Error:', response.status, response.statusText);
      return [];
    }

    const html = await response.text();

    // 解析 DuckDuckGo HTML 结果
    const results: SearchResult[] = [];
    // DuckDuckGo HTML 格式中的结果以 <a class="result__a" 开头
    const linkRegex = /<a class="result__a" href="([^"]+)">([^<]+)<\/a>[\s\S]*?<a class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g;

    let match;
    while ((match = linkRegex.exec(html)) !== null && results.length < 10) {
      const url = match[1];
      const title = match[2].replace(/<[^>]+>/g, '').trim();
      const snippet = match[3].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();

      // 过滤掉非 http 链接和无效结果
      if (url.startsWith('http') && title && !title.includes('...')) {
        results.push({ title, url, snippet });
      }
    }

    // 如果正则匹配失败，尝试备用解析方式
    if (results.length === 0) {
      const altRegex = /<a[^>]+href="(https?:\/\/[^"]+)"[^>]*>([^<]+)<\/a>/g;
      while ((match = altRegex.exec(html)) !== null && results.length < 5) {
        const url = match[1];
        const title = match[2].replace(/<[^>]+>/g, '').trim();
        // 跳过 DuckDuckGo 内部链接
        if (url.startsWith('http') && !url.includes('duckduckgo') && title.length > 10) {
          results.push({ title, url, snippet: '' });
        }
      }
    }

    console.log(`[DuckDuckGo] 搜索 "${query}" 找到 ${results.length} 条结果`);
    return results;
  } catch (error) {
    console.error('DuckDuckGo search error:', error);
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
