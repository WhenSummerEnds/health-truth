// ============================================================================
// HealthTruth V2 - 模型配置
// ============================================================================

export interface ModelConfig {
  id: string;
  name: string;
  provider: 'zhipu' | 'qwen' | 'deepseek' | 'custom';
  description: string;
  supportsImages: boolean;
  supportsSearch: boolean;
  baseUrl?: string;
  defaultModelName?: string;
}

// 可用模型列表
export const MODELS: ModelConfig[] = [
  {
    id: 'zhipu',
    name: '智谱 GLM-4',
    provider: 'zhipu',
    description: '推荐：稳定，中文能力强',
    supportsImages: true,
    supportsSearch: false,
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    defaultModelName: 'glm-4',
  },
  {
    id: 'qwen',
    name: '阿里 Qwen 2.5',
    provider: 'qwen',
    description: '稳定，综合能力强',
    supportsImages: true,
    supportsSearch: false,
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    defaultModelName: 'qwen-2.5-72b-instruct',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek V3',
    provider: 'deepseek',
    description: '备用：深度思考能力强',
    supportsImages: false,
    supportsSearch: false,
    baseUrl: 'https://api.deepseek.com/v1',
    defaultModelName: 'deepseek-chat',
  },
  {
    id: 'custom',
    name: '自定义模型',
    provider: 'custom',
    description: '兼容 OpenAI 协议（如 Ollama/LM Studio）',
    supportsImages: false,
    supportsSearch: false,
  },
];

// 默认模型
export const DEFAULT_MODEL = 'zhipu';

// 获取模型配置
export function getModelById(id: string): ModelConfig | undefined {
  return MODELS.find(m => m.id === id);
}

// ============================================================================
// 环境配置（由用户配置）
// ============================================================================
export interface EnvConfig {
  ES_HOST?: string;
  ES_INDEX?: string;
  MODEL_PROVIDER?: string;
  MODEL_API_KEY?: string;
  MODEL_BASE_URL?: string;
  ADMIN_API_KEY?: string;
}
