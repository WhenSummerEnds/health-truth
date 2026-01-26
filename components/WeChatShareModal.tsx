
import React, { useState } from 'react';
import { AnalysisResult } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  result: AnalysisResult;
}

export const WeChatShareModal: React.FC<Props> = ({ isOpen, onClose, result }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Generate a formatted summary for WeChat text sharing
  const shareText = `【HealthTruth 智能辟谣结果】
------------------
🔎 鉴定结论：${result.verdict === 'TRUE' ? '✅ 真实' : result.verdict === 'FALSE' ? '❌ 虚假/谣言' : '⚠️ 有误导性/存疑'}
  
📝 摘要：${result.summary}
  
👉 详细分析请使用 HealthTruth 查证
------------------
科学辟谣，守护健康`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      alert('复制失败，请手动选择文本复制');
    }
  };

  // Use a public API to generate a QR code for the current page URL
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(window.location.origin)}`;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden animate-[scaleIn_0.2s_ease-out]">
        <div className="bg-[#07c160] p-4 text-center">
          <h3 className="text-white font-bold text-lg flex items-center justify-center gap-2">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8.5,15c-0.6,0-1,0.4-1,1s0.4,1,1,1s1-0.4,1-1S9.1,15,8.5,15z M14.5,15c-0.6,0-1,0.4-1,1s0.4,1,1,1s1-0.4,1-1 S15.1,15,14.5,15z M18.5,2.5c-6.4,0-10.5,4.3-10.5,8.8c0,2.6,1.4,4.9,3.6,6.6c0.3,0.2,0.5,0.8,0.3,1.3l-0.7,2.5 c-0.1,0.5,0.4,0.9,0.8,0.7l3-1.6c0.4-0.2,0.8-0.2,1.2-0.1c0.7,0.1,1.5,0.2,2.3,0.2c6.4,0,10.5-4.3,10.5-8.8 C29,7.5,24.6,2.5,18.5,2.5z M15,19c-4.1,0-7.5-3.1-7.5-7s3.4-7,7.5-7s7.5,3.1,7.5,7S19.1,19,15,19z"/>
              <path d="M12.5,8c-4.4,0-8,3.1-8,7c0,2.1,1.1,4,2.8,5.3c0.2,0.2,0.3,0.4,0.3,0.7l-0.5,1.9c-0.1,0.4,0.3,0.8,0.7,0.6l2.4-1.3 c0.3-0.2,0.6-0.2,1-0.1c0.4,0.1,0.9,0.1,1.3,0.1c4.4,0,8-3.1,8-7S16.9,8,12.5,8z M8.5,14c-0.6,0-1-0.4-1-1s0.4-1,1-1s1,0.4,1,1 S9.1,14,8.5,14z M16.5,14c-0.6,0-1-0.4-1-1s0.4-1,1-1s1,0.4,1,1S17.1,14,16.5,14z"/>
            </svg>
            分享到微信
          </h3>
        </div>

        <div className="p-6 space-y-6">
          {/* Method 1: Copy Text */}
          <div>
            <p className="text-sm font-bold text-gray-500 mb-2 uppercase">方式一：复制文字发送</p>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 text-xs text-gray-600 leading-relaxed font-mono whitespace-pre-wrap">
              {shareText}
            </div>
            <button
              onClick={handleCopy}
              className={`mt-3 w-full py-2.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2
                ${copied 
                  ? 'bg-green-50 text-green-600 border border-green-200' 
                  : 'bg-gray-900 text-white hover:bg-gray-800 shadow-lg shadow-gray-200'
                }
              `}
            >
              {copied ? (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  已复制，请打开微信粘贴
                </>
              ) : (
                '一键复制结果'
              )}
            </button>
          </div>

          <div className="border-t border-gray-100"></div>

          {/* Method 2: Scan QR Code */}
          <div>
             <p className="text-sm font-bold text-gray-500 mb-3 uppercase text-center">方式二：邀请好友使用</p>
             <div className="flex flex-col items-center">
               <div className="bg-white p-2 rounded-xl border-2 border-gray-100 shadow-sm">
                 <img src={qrCodeUrl} alt="App QR Code" className="w-32 h-32" />
               </div>
               <p className="text-xs text-gray-400 mt-2">微信扫一扫，打开 HealthTruth</p>
             </div>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="absolute top-2 right-2 text-white/80 hover:text-white p-1"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};
