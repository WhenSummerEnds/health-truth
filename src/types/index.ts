// ============================================================================
// HealthTruth V2 - 类型定义
// ============================================================================

// 判断结果枚举
export type Verdict = 'TRUE' | 'FALSE' | 'MISLEADING' | 'UNPROVEN';

// 分析状态枚举
export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

// ============================================================================
// 预存谣言库条目
// ============================================================================
export interface RumorEntry {
  id: string;
  // 关键词匹配
  keywords: string[];
  queryPatterns: string[];
  // 判断结果
  verdict: Verdict;
  summary: string;
  detailedExplanation: string;
  // 来源
  sources: {
    name: string;
    url: string;
  }[];
  // 元数据
  verifiedAt: string;
  lastCheckedAt: string;
  updateHistory: {
    date: string;
    reason: string;
    updatedBy: 'system' | 'admin' | 'expert';
  }[];
  category: string;
}

// ============================================================================
// AI 返回结构
// ============================================================================
export interface AnalysisResult {
  verdict: Verdict;
  summary: string;
  detailedExplanation: string;
  sources: {
    title: string;
    url: string;
    snippet?: string;
  }[];
  confidence: number;        // 0-1，可信度
  fromCache: boolean;         // 是否来自预存库
  searchUsed?: boolean;       // 是否使用了 ES 搜索
}

// ============================================================================
// 模型配置
// ============================================================================
export type ModelProvider = 'zhipu' | 'qwen' | 'deepseek' | 'custom';

export interface ModelConfig {
  provider: ModelProvider;
  apiKey: string;
  baseUrl?: string;       // custom provider 需要
  modelName?: string;    // custom provider 需要
}

// ============================================================================
// 搜索服务
// ============================================================================
export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  score: number;
}

// ============================================================================
// 维护相关
// ============================================================================
export type UpdateLevel = 'content' | 'wording' | 'explanation' | 'reversal' | 'new';

export interface UpdateRequest {
  rumorId: string;
  level: UpdateLevel;
  reason: string;
  newContent?: Partial<RumorEntry>;
  reviewedBy?: 'system' | 'admin' | 'expert';
}

// ============================================================================
// 历史记录
// ============================================================================
export interface HistoryItem {
  id: string;
  timestamp: number;
  text: string;
  imageBase64?: string;
  result: AnalysisResult;
}

// ============================================================================
// 统计日志
// ============================================================================
export interface AccessLog {
  id: string;
  timestamp: number;
  question: string;
  verdict: Verdict;
  model: string;
}
