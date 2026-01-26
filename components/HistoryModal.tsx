
import React from 'react';
import { HistoryItem, VerdictType } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

export const HistoryModal: React.FC<Props> = ({ isOpen, onClose, history, onSelect, onClear }) => {
  if (!isOpen) return null;

  const getBadgeColor = (verdict: VerdictType) => {
    switch (verdict) {
      case VerdictType.TRUE: return 'bg-green-100 text-green-700';
      case VerdictType.FALSE: return 'bg-red-100 text-red-700';
      case VerdictType.MISLEADING: return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const getBadgeText = (verdict: VerdictType) => {
    switch (verdict) {
      case VerdictType.TRUE: return '真实';
      case VerdictType.FALSE: return '谣言';
      case VerdictType.MISLEADING: return '误导';
      default: return '存疑';
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      <div className="absolute inset-0 bg-gray-900/20 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl animate-[slideInRight_0.3s_ease-out] flex flex-col">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-white z-10">
          <div>
             <h2 className="text-xl font-bold text-gray-900">历史记录</h2>
             <p className="text-xs text-gray-500">最近的 {history.length} 条查询</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
              <svg className="w-12 h-12 mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p>暂无历史记录</p>
            </div>
          ) : (
            history.map((item) => (
              <button
                key={item.id}
                onClick={() => { onSelect(item); onClose(); }}
                className="w-full bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-medical-200 transition-all text-left group"
              >
                <div className="flex items-start justify-between mb-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${getBadgeColor(item.result.verdict)}`}>
                    {getBadgeText(item.result.verdict)}
                  </span>
                  <span className="text-[10px] text-gray-400">
                    {new Date(item.timestamp).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex gap-3">
                  {item.imageBase64 && (
                    <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gray-100 overflow-hidden border border-gray-200">
                      <img src={`data:image/jpeg;base64,${item.imageBase64}`} className="w-full h-full object-cover" alt="thumb" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-medical-700 transition-colors">
                      {item.text || "图片分析内容"}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-1 truncate">
                      {item.result.summary}
                    </p>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        {history.length > 0 && (
          <div className="p-4 border-t border-gray-100 bg-white">
            <button 
              onClick={onClear}
              className="w-full py-3 text-red-500 font-medium text-sm hover:bg-red-50 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              清空历史记录
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
