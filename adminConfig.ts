
import { ModelProvider } from './types';

/**
 * ============================================================
 * 管理员配置区域 (Admin Configuration)
 * ============================================================
 */

export const ADMIN_CONFIG = {
  /**
   * === 部署模式设置 (重要) ===
   *
   * false (默认): 客户端模式。用户需要在"设置"中输入自己的 API Key，或者你在 keys 中硬编码(有泄露风险)。
   * true  (推荐): 后端代理模式。前端请求你的后端 URL，由后端隐藏 Key 并请求 AI 服务。
   */
  useBackendProxy: false, // 客户端模式（临时）：直接从前端调用 API

  /**
   * 后端代理地址
   * 仅当 useBackendProxy = true 时生效。
   * 填入你部署的 Worker 地址，例如: 'https://my-health-bot.my-name.workers.dev'
   */
  backendUrl: 'https://health-truth-api.13588808301wang.workers.dev',

  /**
   * 是否启用联网搜索（需要配置 Bing Search API Key）
   */
  enableOnlineSearch: false, // 暂时关闭，因为未配置 Bing API Key

  /**
   * 默认启用的模型
   */
  defaultModel: (process.env.DEFAULT_MODEL || 'deepseek') as ModelProvider,

  /**
   * 统计数据上报 Webhook (可选)
   */
  statsWebhookUrl: process.env.STATS_WEBHOOK_URL || '',

  /**
   * API 密钥配置 (仅在 useBackendProxy = false 时生效)
   */
  keys: {
    gemini: process.env.API_KEY || '',
    deepseek: 'sk-de192af41f0141a29a059ca45024f78e', // 临时用于客户端模式测试
    glm: process.env.GLM_API_KEY || '',
    moonshot: process.env.MOONSEARCH_API_KEY || '',
    qwen: process.env.QWEN_API_KEY || '',
    yi: process.env.YI_API_KEY || '',
    custom: process.env.CUSTOM_API_KEY || '',
  },

  customConfig: {
    baseUrl: process.env.CUSTOM_BASE_URL || 'http://localhost:11434/v1',
    modelName: process.env.CUSTOM_MODEL_NAME || 'llama3',
  }
};
