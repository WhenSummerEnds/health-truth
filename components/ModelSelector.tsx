
import React from 'react';
import { ModelConfig, ModelProvider } from '../types';

interface Props {
  selectedModel: ModelProvider;
  onSelect: (model: ModelProvider) => void;
  disabled: boolean;
}

export const MODELS: ModelConfig[] = [
  {
    id: 'gemini',
    name: 'Google Gemini',
    description: '推荐：支持联网搜索 & 图片分析',
    supportsImages: true,
    supportsGrounding: true,
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    description: '深度思考能力强 (仅文本)',
    supportsImages: false,
    supportsGrounding: false,
  },
  {
    id: 'glm',
    name: 'Zhipu GLM',
    description: '智谱清言 (仅文本)',
    supportsImages: false,
    supportsGrounding: false,
  },
];

export const ModelSelector: React.FC<Props> = ({ selectedModel, onSelect, disabled }) => {
  return (
    <div className="relative">
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
        选择 AI 模型
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {MODELS.map((model) => (
          <button
            key={model.id}
            type="button"
            onClick={() => onSelect(model.id)}
            disabled={disabled}
            className={`
              relative flex flex-col items-start p-3 rounded-xl border text-left transition-all
              ${selectedModel === model.id 
                ? 'bg-white border-medical-500 ring-1 ring-medical-500 shadow-md z-10' 
                : 'bg-gray-50 border-gray-200 hover:bg-white hover:border-gray-300 text-gray-600'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className={`font-bold text-sm ${selectedModel === model.id ? 'text-medical-700' : 'text-gray-900'}`}>
                {model.name}
              </span>
              {selectedModel === model.id && (
                <svg className="w-4 h-4 text-medical-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <span className="text-[10px] leading-tight text-gray-500">
              {model.description}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
