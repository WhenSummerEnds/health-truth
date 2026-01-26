
import React, { useState, useRef, useEffect } from 'react';
import { verifyHealthClaim } from './services/geminiService';
import { AnalysisResult, AnalysisStatus, HistoryItem, ModelProvider, CustomModelConfig, SourceWebsite } from './types';
import { AnalysisResultCard } from './components/AnalysisResultCard';
import { WeChatShareModal } from './components/WeChatShareModal';
import { HistoryModal } from './components/HistoryModal';
import { StatsDashboard } from './components/StatsDashboard';
import { SettingsModal } from './components/SettingsModal';
import { saveToHistory, getHistory, clearHistory, logQuery, getStats, getSourceWebsites, saveSourceWebsites } from './services/storageService';
import { MODELS } from './constants';
import { ADMIN_CONFIG } from './adminConfig';

// 输入限制常量
const MAX_TEXT_LENGTH = 5000;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modals state
  const [showWeChat, setShowWeChat] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  // Data State
  const [history, setHistory] = useState<HistoryItem[]>([]);
  
  // Settings State
  const [apiKeys, setApiKeys] = useState<Record<string, string>>(() => {
    const stored = localStorage.getItem('ht_api_keys');
    const configKeys = ADMIN_CONFIG.keys;
    console.log('[DEBUG] ADMIN_CONFIG.keys:', configKeys);
    console.log('[DEBUG] ADMIN_CONFIG.keys.deepseek:', configKeys.deepseek);
    const result = stored ? { ...ADMIN_CONFIG.keys, ...JSON.parse(stored) } : ADMIN_CONFIG.keys;
    console.log('[DEBUG] Final apiKeys:', result);
    return result;
  });

  const [selectedModel, setSelectedModel] = useState<ModelProvider>(() => {
    const stored = localStorage.getItem('ht_selected_model');
    const isValid = MODELS.some(m => m.id === stored);
    return (isValid ? stored : ADMIN_CONFIG.defaultModel) as ModelProvider;
  });

  const [customConfig, setCustomConfig] = useState<CustomModelConfig>(() => {
    const stored = localStorage.getItem('ht_custom_config');
    return stored ? JSON.parse(stored) : ADMIN_CONFIG.customConfig;
  });

  const [sourceWebsites, setSourceWebsites] = useState<SourceWebsite[]>(() => {
    return getSourceWebsites();
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initial load
  useEffect(() => {
    setHistory(getHistory());
  }, []);

  // Admin keyboard shortcut: Ctrl+Shift+S to open settings
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'S') {
        e.preventDefault();
        setShowSettings(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSettingsSave = (newKeys: Record<string, string>, newModel: ModelProvider, newCustomConfig: CustomModelConfig, newSourceWebsites?: SourceWebsite[]) => {
    setApiKeys(newKeys);
    setSelectedModel(newModel);
    setCustomConfig(newCustomConfig);
    
    if (newSourceWebsites) {
      setSourceWebsites(newSourceWebsites);
      saveSourceWebsites(newSourceWebsites);
    }
    
    // Persist to local storage
    localStorage.setItem('ht_api_keys', JSON.stringify(newKeys));
    localStorage.setItem('ht_selected_model', newModel);
    localStorage.setItem('ht_custom_config', JSON.stringify(newCustomConfig));
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // 验证图片大小
      if (file.size > MAX_IMAGE_SIZE) {
        const maxSizeMB = (MAX_IMAGE_SIZE / (1024 * 1024)).toFixed(1);
        alert(`图片过大，请上传 ${maxSizeMB}MB 以内的图片`);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
      setSelectedImage(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !selectedImage) return;

    // 验证文本长度
    if (inputText.length > MAX_TEXT_LENGTH) {
      setErrorMsg(`输入内容过长，请限制在 ${MAX_TEXT_LENGTH} 字符以内（当前 ${inputText.length} 字符）`);
      setStatus(AnalysisStatus.ERROR);
      return;
    }

    setStatus(AnalysisStatus.ANALYZING);
    setErrorMsg(null);
    setResult(null);

    try {
      let base64Image: string | undefined = undefined;
      let mimeType: string | undefined = undefined;

      if (selectedImage) {
        base64Image = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = reader.result as string;
            const base64 = result.split(',')[1];
            resolve(base64);
          };
          reader.onerror = reject;
          reader.readAsDataURL(selectedImage);
        });
        mimeType = selectedImage.type;
      }

      // Get the correct key for the selected model
      const activeApiKey = apiKeys[selectedModel];

      // Call AI
      const analysisResult = await verifyHealthClaim(
        inputText, 
        base64Image, 
        mimeType, 
        selectedModel,
        activeApiKey,
        customConfig,
        sourceWebsites
      );
      
      setResult(analysisResult);
      setStatus(AnalysisStatus.SUCCESS);

      // Persist Data
      const updatedHistory = saveToHistory(inputText, base64Image, analysisResult);
      setHistory(updatedHistory);
      logQuery(inputText, analysisResult.verdict, selectedModel);

    } catch (err) {
      const msg = err instanceof Error ? err.message : '发生未知错误';
      setErrorMsg(msg);
      setStatus(AnalysisStatus.ERROR);
      
      // If error is about missing key AND we are NOT in backend proxy mode, prompt for settings
      const isProxyMode = ADMIN_CONFIG.useBackendProxy && selectedModel === 'gemini';
      if (!isProxyMode && (msg.includes('Key') || msg.includes('配置'))) {
        setTimeout(() => setShowSettings(true), 1500);
      }
    }
  };

  const handleHistorySelect = (item: HistoryItem) => {
    setInputText(item.text);
    if (item.imageBase64) {
      setImagePreview(`data:image/jpeg;base64,${item.imageBase64}`);
    } else {
      removeImage();
    }
    setResult(item.result);
    setStatus(AnalysisStatus.SUCCESS);
  };

  const handleClearHistory = () => {
    if(confirm('确定要清空所有历史记录吗？')) {
      clearHistory();
      setHistory([]);
    }
  };

  const currentModelConfig = MODELS.find(m => m.id === selectedModel) || MODELS[0];
  const canUploadImage = currentModelConfig?.supportsImages;
  const isProxyActive = ADMIN_CONFIG.useBackendProxy && selectedModel === 'gemini';

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 bg-opacity-90 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => {setStatus(AnalysisStatus.IDLE); setResult(null);}}>
            <div className="bg-medical-500 p-2 rounded-lg shadow-sm">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight leading-none">HealthTruth</h1>
              <p className="text-xs text-gray-500 mt-0.5">智能健康辟谣助手</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
             {/* 设置按钮已隐藏 - 管理员按 Ctrl+Shift+S 打开设置 */}
             <button 
               onClick={() => setShowHistory(true)}
               className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
             >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                历史
             </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-8 flex flex-col items-center gap-8">
        
        {/* Intro Section */}
        {!result && status !== AnalysisStatus.ANALYZING && (
          <div className="text-center max-w-2xl mx-auto mb-4 animate-[fadeIn_0.5s]">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-3">
              辨别健康信息的真伪
            </h2>
            <p className="text-gray-600 mb-4">
              遇到可疑的养生文章、偏方或朋友圈传言？
              <br className="hidden md:inline"/> 
              上传文字或截图，我们将会检索权威网站为您查证。
            </p>
            {/* Quick Model Switcher Indicator */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-50 text-xs text-green-600 border border-green-100">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
              已连接权威辟谣服务
            </div>
          </div>
        )}

        {/* Input Card */}
        {!result && (
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-sm border border-gray-200 p-6 transition-all focus-within:ring-2 focus-within:ring-medical-500 focus-within:ring-opacity-50">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Text Input */}
              <div>
                <div className="flex justify-between items-end mb-2">
                  <label htmlFor="rumor-input" className="block text-sm font-medium text-gray-700">
                    输入传言或健康信息
                  </label>
                </div>
                <textarea
                  id="rumor-input"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  maxLength={MAX_TEXT_LENGTH}
                  placeholder="例如：'每天喝柠檬水可以治疗癌症吗？' 或 '看到朋友圈说熬夜会导致脱发...'"
                  className="w-full h-32 p-4 rounded-xl bg-gray-50 border-gray-200 border focus:bg-white focus:border-medical-500 focus:outline-none transition-colors resize-none text-gray-800 placeholder-gray-400"
                />
              </div>

              {/* Image Upload Area */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    上传截图 {canUploadImage ? '(可选)' : <span className="text-gray-400 font-normal">(当前模型不支持图片)</span>}
                  </label>
                </div>
                
                {!imagePreview ? (
                  <div 
                    onClick={() => canUploadImage && fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center transition-colors group
                      ${canUploadImage 
                        ? 'border-gray-300 cursor-pointer hover:border-medical-400 hover:bg-medical-50' 
                        : 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'}
                    `}
                  >
                    <svg className={`w-10 h-10 mb-2 transition-colors ${canUploadImage ? 'text-gray-400 group-hover:text-medical-500' : 'text-gray-300'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className={`text-sm ${canUploadImage ? 'text-gray-500 group-hover:text-medical-600' : 'text-gray-400'}`}>
                      {canUploadImage ? '点击上传图片' : `${currentModelConfig?.name} 暂不支持图片分析`}
                    </span>
                  </div>
                ) : (
                  <div className="relative rounded-xl overflow-hidden border border-gray-200 inline-block group">
                    <img src={imagePreview} alt="Preview" className="h-48 object-cover max-w-full" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                    <button 
                      type="button"
                      onClick={removeImage}
                      className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 transition-colors backdrop-blur-sm"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                )}
                
                <input 
                  ref={fileInputRef}
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageSelect}
                  className="hidden" 
                  disabled={!canUploadImage}
                />
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={status === AnalysisStatus.ANALYZING || (!inputText && !selectedImage)}
                  className={`w-full py-3.5 px-4 rounded-xl text-white font-semibold text-lg shadow-md transition-all flex items-center justify-center gap-2
                    ${status === AnalysisStatus.ANALYZING 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-medical-600 hover:bg-medical-700 hover:shadow-lg active:scale-[0.99]'}
                  `}
                >
                  {status === AnalysisStatus.ANALYZING ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      正在分析中...
                    </>
                  ) : (
                    '开始鉴别'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Loading State Skeleton */}
        {status === AnalysisStatus.ANALYZING && !result && (
           <div className="w-full max-w-2xl text-center py-12 animate-pulse">
             <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-3"></div>
             <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
             <p className="mt-4 text-medical-600 font-medium text-sm">
               正在查证中，请稍候...
             </p>
           </div>
        )}

        {/* Error Message */}
        {status === AnalysisStatus.ERROR && errorMsg && (
          <div className="w-full max-w-2xl bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 flex items-start gap-3 animate-[fadeIn_0.3s]">
            <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">
              <p className="font-bold text-sm mb-1">分析失败</p>
              <p className="text-sm opacity-90">{errorMsg}</p>
              <div className="mt-3 flex gap-4">
                 <button onClick={() => setStatus(AnalysisStatus.IDLE)} className="text-xs font-bold underline hover:text-red-900">
                    重试
                 </button>
                 {/* Provide quick fix if key is missing */}
                 {!isProxyActive && (errorMsg.includes('Key') || errorMsg.includes('配置')) && (
                   <button onClick={() => setShowSettings(true)} className="text-xs font-bold underline hover:text-red-900">
                      去配置 Key
                   </button>
                 )}
              </div>
            </div>
          </div>
        )}

        {/* Result Card */}
        {status === AnalysisStatus.SUCCESS && result && (
          <div className="flex flex-col items-center w-full">
            <AnalysisResultCard result={result} onWeChatShare={() => setShowWeChat(true)} />
            
            <button 
              onClick={() => {
                setResult(null);
                setStatus(AnalysisStatus.IDLE);
                setInputText('');
                removeImage();
              }}
              className="mt-4 px-6 py-2 bg-white border border-gray-200 rounded-full text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all font-medium text-sm shadow-sm"
            >
              继续查证下一条
            </button>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-gray-100 py-6 border-t border-gray-200">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-500 text-sm">
            本工具结果仅供参考，不构成医疗诊断建议。如有身体不适，请及时前往正规医院就诊。
          </p>
          <div className="flex justify-center items-center gap-4 mt-2">
            <p className="text-gray-400 text-xs">
              HealthTruth AI © {new Date().getFullYear()}
            </p>
            <span className="text-gray-300">|</span>
            <button 
              onClick={() => setShowStats(true)}
              className="text-gray-400 text-xs hover:text-gray-600 transition-colors"
            >
              Admin
            </button>
            <span className="text-gray-300">|</span>
            {/* 后端代理模式下隐藏配置模型链接 */}
            {!isProxyActive && (
              <button 
                onClick={() => setShowSettings(true)}
                className="text-gray-400 text-xs hover:text-gray-600 transition-colors"
              >
                配置模型
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Modals */}
      {result && (
        <WeChatShareModal 
          isOpen={showWeChat} 
          onClose={() => setShowWeChat(false)} 
          result={result} 
        />
      )}
      
      <HistoryModal
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        history={history}
        onSelect={handleHistorySelect}
        onClear={handleClearHistory}
      />

      <StatsDashboard
        isOpen={showStats}
        onClose={() => setShowStats(false)}
        logs={getStats()}
      />
      
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        apiKeys={apiKeys}
        selectedModel={selectedModel}
        customConfig={customConfig}
        sourceWebsites={sourceWebsites}
        onSave={handleSettingsSave}
      />
    </div>
  );
};

export default App;
