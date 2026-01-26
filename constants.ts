
import { ModelConfig } from './types';

export const MODELS: ModelConfig[] = [
  {
    id: 'deepseek',
    name: 'DeepSeek',
    description: '推荐：深度思考，逻辑推理强，国内可用',
    supportsImages: true,
    supportsGrounding: false,
  },
  {
    id: 'glm',
    name: 'Zhipu GLM',
    description: '智谱清言，国产领跑者，支持图片',
    supportsImages: true,
    supportsGrounding: false,
  },
  {
    id: 'moonshot',
    name: 'Kimi (Moonshot)',
    description: '月之暗面，长文本专家',
    supportsImages: false,
    supportsGrounding: false,
  },
  {
    id: 'qwen',
    name: 'Qwen (通义)',
    description: '阿里通义千问，综合能力强，支持图片',
    supportsImages: true,
    supportsGrounding: false,
  },
  {
    id: 'yi',
    name: 'Yi (零一)',
    description: '零一万物，高性能大模型',
    supportsImages: false,
    supportsGrounding: false,
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    description: 'Google：多模态王者，支持联网与图片（可能需科学上网）',
    supportsImages: true,
    supportsGrounding: true,
  },
  {
    id: 'custom',
    name: '自定义模型',
    description: '兼容 OpenAI 协议 (如 LM Studio/Ollama)',
    supportsImages: false,
    supportsGrounding: false,
  },
];
