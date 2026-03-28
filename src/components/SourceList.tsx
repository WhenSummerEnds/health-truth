// ============================================================================
// HealthTruth V2 - 来源列表组件
// ============================================================================

import React from 'react';

interface Source {
  title: string;
  url: string;
  snippet?: string;
}

interface SourceListProps {
  sources: Source[];
  title?: string;
}

const getDomain = (url: string) => {
  try {
    const hostname = new URL(url).hostname;
    return hostname.replace('www.', '');
  } catch {
    return '外部链接';
  }
};

export const SourceList: React.FC<SourceListProps> = ({ sources, title = '参考来源' }) => {
  if (sources.length === 0) return null;

  return (
    <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
      <h3 className="text-gray-900 font-bold text-sm uppercase tracking-wide mb-4 flex items-center gap-2">
        <svg className="w-4 h-4 text-medical-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
        {title}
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
  );
};
