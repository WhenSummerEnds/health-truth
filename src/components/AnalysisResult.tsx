// ============================================================================
// HealthTruth V2 - 分析结果组件
// ============================================================================

import React from 'react';
import type { Verdict } from '../types';

interface Source {
  title: string;
  url: string;
  snippet?: string;
}

interface AnalysisResultProps {
  verdict: Verdict;
  summary: string;
  detailedExplanation: string;
  sources: Source[];
  confidence: number;
  fromCache: boolean;
  searchUsed: boolean;
}

const getVerdictConfig = (verdict: Verdict) => {
  switch (verdict) {
    case 'TRUE':
      return {
        color: 'bg-green-50 text-green-900 border-green-200',
        icon: (
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        ),
        label: '事实 · 真实',
        headerColor: 'bg-green-600',
      };
    case 'FALSE':
      return {
        color: 'bg-red-50 text-red-900 border-red-200',
        icon: (
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ),
        label: '谣言 · 虚假',
        headerColor: 'bg-red-600',
      };
    case 'MISLEADING':
      return {
        color: 'bg-orange-50 text-orange-900 border-orange-200',
        icon: (
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        ),
        label: '有误导性',
        headerColor: 'bg-orange-500',
      };
    default:
      return {
        color: 'bg-gray-50 text-gray-900 border-gray-200',
        icon: (
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
        label: '未证实',
        headerColor: 'bg-gray-500',
      };
  }
};

const getDomain = (url: string) => {
  try {
    const hostname = new URL(url).hostname;
    return hostname.replace('www.', '');
  } catch {
    return '外部链接';
  }
};

export const AnalysisResult: React.FC<AnalysisResultProps> = ({
  verdict,
  summary,
  detailedExplanation,
  sources,
  confidence,
  fromCache,
  searchUsed,
}) => {
  const config = getVerdictConfig(verdict);

  return (
    <div className="w-full max-w-3xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden animate-[fadeIn_0.6s_ease-out] ring-1 ring-gray-100 mb-8">
      {/* Header Banner */}
      <div className={`${config.headerColor} px-8 py-6 flex items-center justify-between text-white shadow-sm`}>
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-xs font-bold uppercase tracking-widest opacity-80">AI 鉴别结论</h2>
            {fromCache && (
              <span className="text-xs px-2 py-0.5 bg-white/20 rounded-full">预存库</span>
            )}
            {searchUsed && (
              <span className="text-xs px-2 py-0.5 bg-white/20 rounded-full">联网检索</span>
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">{config.label}</h1>
        </div>
        <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md shadow-inner">
          {config.icon}
        </div>
      </div>

      <div className="p-6 md:p-8 space-y-8">
        {/* Summary Section */}
        <div>
          <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-3">摘要速览</h3>
          <div className={`${config.color} border px-6 py-5 rounded-2xl`}>
            <p className="font-bold text-xl leading-relaxed">
              {summary}
            </p>
          </div>
        </div>

        {/* Confidence */}
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">可信度</span>
          <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-medical-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${confidence * 100}%` }}
            />
          </div>
          <span className="text-sm font-medium text-gray-700">
            {Math.round(confidence * 100)}%
          </span>
        </div>

        {/* Detailed Explanation */}
        <div>
          <div className="flex items-center gap-2 mb-4 border-b border-gray-100 pb-2">
            <svg className="w-5 h-5 text-medical-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <h3 className="text-gray-900 font-bold text-lg">科学解读</h3>
          </div>
          <div className="prose prose-slate prose-lg max-w-none text-gray-600 leading-7">
            {detailedExplanation.split('\n').map((paragraph, idx) =>
              paragraph.trim() && <p key={idx} className="mb-4 last:mb-0">{paragraph}</p>
            )}
          </div>
        </div>

        {/* Sources Section */}
        {sources.length > 0 && (
          <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
            <h3 className="text-gray-900 font-bold text-sm uppercase tracking-wide mb-4 flex items-center gap-2">
              <svg className="w-4 h-4 text-medical-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              权威证据来源
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {sources.map((source, index) => (
                <a
                  key={index}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-medical-400 transition-all duration-200 block"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold text-white bg-medical-600 px-2 py-0.5 rounded-full uppercase tracking-wide">
                          {getDomain(source.url)}
                        </span>
                      </div>
                      <div className="text-gray-900 font-semibold text-base leading-tight group-hover:text-medical-700 transition-colors line-clamp-2">
                        {source.title}
                      </div>
                      {source.snippet && (
                        <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                          {source.snippet}
                        </div>
                      )}
                    </div>
                    <div className="flex-shrink-0 text-gray-300 group-hover:text-medical-500 transition-colors self-center">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
