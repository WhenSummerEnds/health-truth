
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
  useBackendProxy: false, // 改为客户端直接调用，支持 AI 工具联网搜索

  /**
   * 后端代理地址
   * 仅当 useBackendProxy = true 时生效。
   *
   * 腾讯云部署时，填入你的 API 网关访问地址，例如:
   * 'https://service-xxxxx.gz.apigw.tencentcs.com/release/api/analyze'
   *
   * 部署后端步骤：
   * 1. 登录腾讯云控制台 SCF
   * 2. 创建云函数，使用 scf_backend/index.js 代码
   * 3. 配置环境变量 API_KEY（你的 DeepSeek Key）
   * 4. 添加 API 网关触发器，路径设为 /api/analyze
   * 5. 复制 API 网关访问地址，替换下面的占位符
   */
  backendUrl: 'https://1341467689-0swfk69nbm.ap-shanghai.tencentscf.com', // 腾讯云函数 URL

  /**
   * 是否启用联网搜索
   * - true: 优先使用 Bing Search（需要配置 bingSearchApiKey）
   * - false 或 bingSearchApiKey 为空: 自动使用免费的 DuckDuckGo 搜索
   */
  enableOnlineSearch: true, // 开启联网搜索（使用 DuckDuckGo 免费搜索）

  /**
   * Bing Search API Key（可选，不配置则使用 DuckDuckGo 免费搜索）
   * 申请地址: https://portal.azure.com/ （Azure 账号）-> 搜索 "Bing Search" -> 创建免费资源
   * 免费额度: 每月 1000 次搜索
   */
  bingSearchApiKey: '',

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
    deepseek: process.env.DEEPSEEK_API_KEY || '', // 从环境变量读取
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
