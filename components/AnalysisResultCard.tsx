
import React from 'react';
import { AnalysisResult, VerdictType } from '../types';

interface Props {
  result: AnalysisResult;
  onWeChatShare?: () => void;
}

const getVerdictConfig = (verdict: VerdictType) => {
  switch (verdict) {
    case VerdictType.TRUE:
      return {
        color: 'bg-green-50 text-green-900 border-green-200',
        icon: (
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        ),
        label: '事实 • 真实',
        headerColor: 'bg-green-600'
      };
    case VerdictType.FALSE:
      return {
        color: 'bg-red-50 text-red-900 border-red-200',
        icon: (
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ),
        label: '谣言 • 虚假',
        headerColor: 'bg-red-600'
      };
    case VerdictType.MISLEADING:
      return {
        color: 'bg-orange-50 text-orange-900 border-orange-200',
        icon: (
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        ),
        label: '有误导性',
        headerColor: 'bg-orange-500'
      };
    default:
      return {
        color: 'bg-gray-50 text-gray-900 border-gray-200',
        icon: (
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
        label: '无法判断 / 非健康话题',
        headerColor: 'bg-gray-500'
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

export const AnalysisResultCard: React.FC<Props> = ({ result, onWeChatShare }) => {
  const config = getVerdictConfig(result.verdict);

  const handleShare = async () => {
    const textToShare = `【HealthTruth 智能辟谣】\n结论：${config.label}\n\n摘要：${result.summary}\n\n👉 详细分析请访问 HealthTruth`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'HealthTruth 健康辟谣结果',
          text: textToShare,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Share cancelled');
      }
    } else {
      try {
        await navigator.clipboard.writeText(textToShare);
        alert('结果已复制到剪贴板，快去分享给朋友吧！');
      } catch (err) {
        alert('无法复制内容');
      }
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden animate-[fadeIn_0.6s_ease-out] ring-1 ring-gray-100 mb-8">
      {/* Header Banner */}
      <div className={`${config.headerColor} px-8 py-6 flex items-center justify-between text-white shadow-sm`}>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest opacity-80 mb-1">AI 鉴别结论</h2>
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
          <div className={`${config.color} border px-6 py-5 rounded-2xl relative`}>
            <div className="absolute top-5 left-4 opacity-50">
               <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M14.017 21L14.017 18C14.017 16.8954 13.1216 16 12.017 16H9C9.55228 16 10 15.5523 10 15V9C10 8.44772 9.55228 8 9 8H5C4.44772 8 4 8.44772 4 9V15C4 15.5523 4.44772 16 5 16H6.017V21H14.017ZM21 21L21 18C21 16.8954 20.1046 16 19 16H15.9829C16.5352 16 16.9829 15.5523 16.9829 15V9C16.9829 8.44772 16.5352 8 15.9829 8H12.0171C11.4648 8 11.0171 8.44772 11.0171 9V15C11.0171 15.5523 11.4648 16 12.0171 16H13V21H21Z"/></svg>
            </div>
            <p className="font-bold text-xl leading-relaxed pl-8">
              {result.summary}
            </p>
          </div>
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
            {/* Render text with simple paragraph splitting for better readability */}
            {result.detailedExplanation.split('\n').map((paragraph, idx) => 
              paragraph.trim() && <p key={idx} className="mb-4 last:mb-0">{paragraph}</p>
            )}
          </div>
        </div>

        {/* Sources Section - Redesigned for Direct Content Links */}
        {result.sources.length > 0 && (
          <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
            <h3 className="text-gray-900 font-bold text-sm uppercase tracking-wide mb-4 flex items-center gap-2">
              <svg className="w-4 h-4 text-medical-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              权威证据来源 (可直接点击阅读)
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {result.sources.map((source, index) => (
                <div key={index} className="group bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-medical-400 transition-all duration-200">
                  {source.web ? (
                    <a 
                      href={source.web.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start justify-between no-underline"
                    >
                      <div className="flex-1 min-w-0 pr-4">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-bold text-white bg-medical-600 px-2 py-0.5 rounded-full uppercase tracking-wide">
                            {getDomain(source.web.uri)}
                          </span>
                        </div>
                        <div className="text-gray-900 font-semibold text-base leading-tight group-hover:text-medical-700 transition-colors line-clamp-2">
                          {source.web.title || "权威来源文章"}
                        </div>
                        <div className="text-xs text-gray-400 mt-1 truncate font-mono">
                          {source.web.uri}
                        </div>
                      </div>
                      <div className="flex-shrink-0 text-gray-300 group-hover:text-medical-500 transition-colors self-center">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </div>
                    </a>
                  ) : (
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0 pr-4">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-bold text-white bg-green-600 px-2 py-0.5 rounded-full uppercase tracking-wide">
                            微信公众号
                          </span>
                        </div>
                        <div className="text-gray-900 font-semibold text-base leading-tight">
                          {source.title || "权威微信公众号"}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-3 text-center">
              注意：以上链接跳转至第三方权威网站或微信公众号，内容真实性由原发布机构负责。
            </p>
          </div>
        )}

        {/* Share Button Area */}
        <div className="pt-4 border-t border-gray-100 flex gap-3">
           <button 
            onClick={onWeChatShare}
            className="flex-1 bg-green-500 text-white py-3.5 rounded-xl font-semibold hover:bg-green-600 active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-lg shadow-green-100"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8.5,15c-0.6,0-1,0.4-1,1s0.4,1,1,1s1-0.4,1-1S9.1,15,8.5,15z M14.5,15c-0.6,0-1,0.4-1,1s0.4,1,1,1s1-0.4,1-1 S15.1,15,14.5,15z M18.5,2.5c-6.4,0-10.5,4.3-10.5,8.8c0,2.6,1.4,4.9,3.6,6.6c0.3,0.2,0.5,0.8,0.3,1.3l-0.7,2.5 c-0.1,0.5,0.4,0.9,0.8,0.7l3-1.6c0.4-0.2,0.8-0.2,1.2-0.1c0.7,0.1,1.5,0.2,2.3,0.2c6.4,0,10.5-4.3,10.5-8.8 C29,7.5,24.6,2.5,18.5,2.5z M15,19c-4.1,0-7.5-3.1-7.5-7s3.4-7,7.5-7s7.5,3.1,7.5,7S19.1,19,15,19z"/>
            </svg>
            发给微信好友
          </button>
          <button 
            onClick={handleShare}
            className="flex-1 bg-gray-900 text-white py-3.5 rounded-xl font-semibold hover:bg-gray-800 active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-lg shadow-gray-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
            更多分享
          </button>
        </div>

      </div>
    </div>
  );
};
