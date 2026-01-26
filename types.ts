
export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export enum VerdictType {
  TRUE = 'TRUE',
  FALSE = 'FALSE',
  MISLEADING = 'MISLEADING',
  UNPROVEN = 'UNPROVEN',
  UNCERTAIN = 'UNCERTAIN'
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  title?: string;
}

export interface AnalysisResult {
  verdict: VerdictType;
  summary: string;
  detailedExplanation: string;
  sources: GroundingChunk[];
}

export type ModelProvider = 'gemini' | 'deepseek' | 'glm' | 'moonshot' | 'qwen' | 'yi' | 'custom';

export interface ModelConfig {
  id: ModelProvider;
  name: string;
  description: string;
  supportsImages: boolean;
  supportsGrounding: boolean; // Whether it has native search tool support
}

export interface CustomModelConfig {
  baseUrl: string;
  modelName: string;
}

export interface SourceWebsite {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
  type: 'website' | 'wechat' | 'journal' | 'government';
  officialAccount?: boolean;
}

export interface SettingsState {
  apiKeys: Record<string, string>;
  selectedModel: ModelProvider;
  customConfig: CustomModelConfig;
  sourceWebsites: SourceWebsite[];
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  text: string;
  imageBase64?: string;
  result: AnalysisResult;
}

export interface AccessLog {
  id: string;
  timestamp: number;
  question: string;
  verdict: VerdictType;
  model: string;
}
