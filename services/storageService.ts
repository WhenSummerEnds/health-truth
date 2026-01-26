
import { AnalysisResult, VerdictType, HistoryItem, AccessLog, SourceWebsite } from '../types';
import { ADMIN_CONFIG } from '../adminConfig';

const HISTORY_KEY = 'ht_user_history_v1';
const STATS_KEY = 'ht_admin_stats_v1';
const SOURCE_WEBSITES_KEY = 'ht_source_websites_v1';

// History Management
export const getHistory = (): HistoryItem[] => {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Failed to read history", e);
    return [];
  }
};

export const saveToHistory = (text: string, imageBase64: string | undefined, result: AnalysisResult): HistoryItem[] => {
  try {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      text,
      imageBase64: imageBase64 ? imageBase64 : undefined, // Simplify if needed
      result
    };
    
    const history = getHistory();
    // Limit to 10 items to prevent localStorage overflow with images
    const updated = [newItem, ...history].slice(0, 10);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.warn("Failed to save history (possibly quota exceeded)", e);
    return getHistory();
  }
};

export const clearHistory = () => {
  localStorage.removeItem(HISTORY_KEY);
};

// Statistics / Logging Management
export const getStats = (): AccessLog[] => {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const logQuery = async (text: string, verdict: VerdictType, model: string) => {
  const logEntry: AccessLog = {
    id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
    timestamp: Date.now(),
    question: text.length > 200 ? text.substring(0, 200) + '...' : text,
    verdict,
    model
  };

  // 1. Save to Local Admin Dashboard
  try {
    const stats = getStats();
    // Limit local logs to 500
    const updatedStats = [logEntry, ...stats].slice(0, 500);
    localStorage.setItem(STATS_KEY, JSON.stringify(updatedStats));
  } catch (e) {
    console.error("Local logging failed", e);
  }

  // 2. Send to Backend Webhook (if configured)
  if (ADMIN_CONFIG.statsWebhookUrl) {
    try {
      fetch(ADMIN_CONFIG.statsWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(logEntry)
      }).catch(err => console.warn("Webhook reporting failed", err));
    } catch (e) {
      // Ignore network errors for stats
    }
  }
};

// Source Websites Management
export const getSourceWebsites = (): SourceWebsite[] => {
  try {
    const defaultWebsites: SourceWebsite[] = [
      {
        id: 'who',
        name: '世界卫生组织',
        url: 'https://www.who.int/',
        enabled: true,
        type: 'government'
      },
      {
        id: 'cdc',
        name: '美国疾病控制与预防中心',
        url: 'https://www.cdc.gov/',
        enabled: true,
        type: 'government'
      },
      {
        id: 'chinacdc',
        name: '中国疾病预防控制中心',
        url: 'https://www.chinacdc.cn/',
        enabled: true,
        type: 'government'
      },
      {
        id: 'nhc',
        name: '国家卫生健康委员会',
        url: 'https://www.nhc.gov.cn/',
        enabled: true,
        type: 'government'
      },
      {
        id: 'chinahealtheducation',
        name: '中国健康教育中心',
        url: 'https://www.nihe.org.cn/',
        enabled: true,
        type: 'government'
      },
      // 权威微信公众号
      {
        id: 'jiankangshibao',
        name: '健康时报',
        url: 'https://mp.weixin.qq.com',
        enabled: true,
        type: 'wechat',
        officialAccount: true
      },
      {
        id: 'dingxiangyisheng',
        name: '丁香医生',
        url: 'https://mp.weixin.qq.com',
        enabled: true,
        type: 'wechat',
        officialAccount: true
      },
      {
        id: 'zhongguojikong',
        name: '中国疾控动态',
        url: 'https://mp.weixin.qq.com',
        enabled: true,
        type: 'wechat',
        officialAccount: true
      },
      {
        id: 'guojiaweijianwei',
        name: '国家卫健委',
        url: 'https://mp.weixin.qq.com',
        enabled: true,
        type: 'wechat',
        officialAccount: true
      },
      {
        id: 'xieheyishengshuo',
        name: '协和医生说',
        url: 'https://mp.weixin.qq.com',
        enabled: true,
        type: 'wechat',
        officialAccount: true
      },
      {
        id: 'sanjiyichuan',
        name: '三甲传真',
        url: 'https://mp.weixin.qq.com',
        enabled: true,
        type: 'wechat',
        officialAccount: true
      },
      {
        id: 'yixuejie',
        name: '医学界',
        url: 'https://mp.weixin.qq.com',
        enabled: true,
        type: 'wechat',
        officialAccount: true
      },
      {
        id: 'yimaitong',
        name: '医脉通',
        url: 'https://mp.weixin.qq.com',
        enabled: true,
        type: 'wechat',
        officialAccount: true
      },
      {
        id: 'shengmingshibao',
        name: '生命时报',
        url: 'https://mp.weixin.qq.com',
        enabled: true,
        type: 'wechat',
        officialAccount: true
      },
      {
        id: 'dazhongjiankang',
        name: '大众健康杂志',
        url: 'https://mp.weixin.qq.com',
        enabled: true,
        type: 'wechat',
        officialAccount: true
      },
      {
        id: 'kexuepiyao',
        name: '科学辟谣',
        url: 'https://mp.weixin.qq.com',
        enabled: true,
        type: 'wechat',
        officialAccount: true
      },
      {
        id: 'yangshixinwen',
        name: '央视新闻',
        url: 'https://mp.weixin.qq.com',
        enabled: true,
        type: 'wechat',
        officialAccount: true
      },
      {
        id: 'renminwang',
        name: '人民网',
        url: 'https://mp.weixin.qq.com',
        enabled: true,
        type: 'wechat',
        officialAccount: true
      },
      {
        id: 'renminribao',
        name: '人民日报',
        url: 'https://mp.weixin.qq.com',
        enabled: true,
        type: 'wechat',
        officialAccount: true
      }
    ];

    const raw = localStorage.getItem(SOURCE_WEBSITES_KEY);
    if (raw) {
      const existingWebsites = JSON.parse(raw);
      
      // Create a map of existing website IDs for quick lookup
      const existingIds = new Set(existingWebsites.map((site: SourceWebsite) => site.id));
      
      // Add any default websites that don't already exist
      const missingWebsites = defaultWebsites.filter(site => !existingIds.has(site.id));
      
      if (missingWebsites.length > 0) {
        const updatedWebsites = [...existingWebsites, ...missingWebsites];
        localStorage.setItem(SOURCE_WEBSITES_KEY, JSON.stringify(updatedWebsites));
        return updatedWebsites;
      }
      
      return existingWebsites;
    }
    
    // Return default source websites if none exist
    localStorage.setItem(SOURCE_WEBSITES_KEY, JSON.stringify(defaultWebsites));
    return defaultWebsites;
  } catch (e) {
    console.error("Failed to read source websites", e);
    return [];
  }
};

export const saveSourceWebsites = (websites: SourceWebsite[]): void => {
  try {
    localStorage.setItem(SOURCE_WEBSITES_KEY, JSON.stringify(websites));
  } catch (e) {
    console.error("Failed to save source websites", e);
  }
};

export const addSourceWebsite = (website: Omit<SourceWebsite, 'id'>): SourceWebsite => {
  const websites = getSourceWebsites();
  const newWebsite: SourceWebsite = {
    ...website,
    id: Date.now().toString() + Math.random().toString(36).slice(2, 7)
  };
  websites.push(newWebsite);
  saveSourceWebsites(websites);
  return newWebsite;
};

export const updateSourceWebsite = (website: SourceWebsite): void => {
  const websites = getSourceWebsites();
  const index = websites.findIndex(w => w.id === website.id);
  if (index !== -1) {
    websites[index] = website;
    saveSourceWebsites(websites);
  }
};

export const deleteSourceWebsite = (id: string): void => {
  const websites = getSourceWebsites();
  const updatedWebsites = websites.filter(w => w.id !== id);
  saveSourceWebsites(updatedWebsites);
};

export const toggleSourceWebsite = (id: string): void => {
  const websites = getSourceWebsites();
  const index = websites.findIndex(w => w.id === id);
  if (index !== -1) {
    websites[index].enabled = !websites[index].enabled;
    saveSourceWebsites(websites);
  }
};
