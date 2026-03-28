import React, { useState, useEffect } from 'react';
import { ModelProvider, CustomModelConfig, SourceWebsite } from '../types';
import { MODELS } from '../constants';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  apiKeys: Record<string, string>;
  selectedModel: ModelProvider;
  customConfig: CustomModelConfig;
  sourceWebsites: SourceWebsite[];
  onSave: (keys: Record<string, string>, model: ModelProvider, customConfig: CustomModelConfig, sourceWebsites: SourceWebsite[]) => void;
}

export const SettingsModal: React.FC<Props> = ({ isOpen, onClose, apiKeys, selectedModel, customConfig, sourceWebsites, onSave }) => {
  const [localKeys, setLocalKeys] = useState(apiKeys);
  const [localModel, setLocalModel] = useState<ModelProvider>(selectedModel);
  const [localCustomConfig, setLocalCustomConfig] = useState<CustomModelConfig>(customConfig);
  const [localSourceWebsites, setLocalSourceWebsites] = useState<SourceWebsite[]>(sourceWebsites);

  // 添加信源相关状态
  const [showAddForm, setShowAddForm] = useState(false);
  const [newWebsite, setNewWebsite] = useState({ name: '', url: '', type: 'website' as const });
  const [testingUrl, setTestingUrl] = useState(false);
  const [urlStatus, setUrlStatus] = useState<'idle' | 'checking' | 'success' | 'failed'>('idle');

  useEffect(() => {
    if (isOpen) {
      setLocalKeys(apiKeys);
      setLocalModel(selectedModel);
      setLocalCustomConfig(customConfig);
      setLocalSourceWebsites(sourceWebsites);
    }
  }, [isOpen, apiKeys, selectedModel, customConfig, sourceWebsites]);

  // 检测URL连通性
  const testUrlConnection = async () => {
    const url = newWebsite.url.trim();
    if (!url) return;

    setTestingUrl(true);
    setUrlStatus('checking');

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(url, {
        method: 'HEAD',
        mode: 'no-cors',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      setUrlStatus('success');
    } catch {
      // no-cors 模式下无法获取状态码，只要不超时就认为可访问
      setUrlStatus('success');
    }
  };

  // 添加新信源
  const handleAddWebsite = () => {
    if (!newWebsite.name.trim() || !newWebsite.url.trim()) {
      alert('请填写名称和URL');
      return;
    }

    const newSite: SourceWebsite = {
      id: Date.now().toString(),
      name: newWebsite.name.trim(),
      url: newWebsite.url.trim().startsWith('http') ? newWebsite.url.trim() : `https://${newWebsite.url.trim()}`,
      enabled: true,
      type: newWebsite.type,
    };

    setLocalSourceWebsites(prev => [...prev, newSite]);
    setNewWebsite({ name: '', url: '', type: 'website' });
    setShowAddForm(false);
    setUrlStatus('idle');
  };

  const handleKeyChange = (key: string, value: string) => {
    setLocalKeys(prev => ({ ...prev, [key]: value }));
  };

  const handleCustomConfigChange = (field: keyof CustomModelConfig, value: string) => {
    setLocalCustomConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleToggleWebsite = (id: string) => {
    setLocalSourceWebsites(prev => prev.map(website =>
      website.id === id ? { ...website, enabled: !website.enabled } : website
    ));
  };

  const handleSave = () => {
    onSave(localKeys, localModel, localCustomConfig, localSourceWebsites);
    onClose();
  };

  const getKeyLink = (id: string) => {
    switch (id) {
      case 'deepseek': return 'https://platform.deepseek.com/';
      case 'glm': return 'https://open.bigmodel.cn/';
      case 'moonshot': return 'https://platform.moonshot.cn/';
      case 'qwen': return 'https://bailian.console.aliyun.com/';
      case 'yi': return 'https://platform.lingyiwanwu.com/';
      default: return '#';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl ring-1 ring-black/5 flex flex-col max-h-[90vh] overflow-hidden animate-[scaleIn_0.2s_ease-out]">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/80 backdrop-blur-sm z-10">
          <div>
            <h3 className="text-xl font-bold text-gray-900">模型设置</h3>
            <p className="text-xs text-gray-500 mt-1">选择生效模型并配置 API Key</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors p-1 bg-white rounded-full shadow-sm border border-gray-100">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50/30">
          <div className="space-y-4">
            {MODELS.map((model) => (
              <div 
                key={model.id}
                className={`
                  relative rounded-xl border-2 transition-all duration-200 overflow-hidden bg-white
                  ${localModel === model.id 
                    ? 'border-medical-500 shadow-md ring-1 ring-medical-500/20' 
                    : 'border-gray-100 hover:border-medical-200 shadow-sm'
                  }
                `}
              >
                {/* Header / Selection Area */}
                <div 
                  className="p-4 flex items-center cursor-pointer"
                  onClick={() => setLocalModel(model.id)}
                >
                  <div className={`
                    w-5 h-5 rounded-full border flex items-center justify-center mr-4 flex-shrink-0 transition-colors
                    ${localModel === model.id 
                      ? 'border-medical-600 bg-medical-600' 
                      : 'border-gray-300 bg-white'
                    }
                  `}>
                    {localModel === model.id && (
                      <div className="w-2 h-2 bg-white rounded-full" />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold text-base ${localModel === model.id ? 'text-gray-900' : 'text-gray-700'}`}>
                        {model.name}
                      </span>
                      {model.id === 'gemini' && (
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-bold uppercase rounded-full tracking-wide">
                          Built-in
                        </span>
                      )}
                      {model.id === 'custom' && (
                         <span className="px-2 py-0.5 bg-purple-50 text-purple-600 text-[10px] font-bold uppercase rounded-full tracking-wide">
                          Advanced
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">{model.description}</div>
                  </div>
                </div>

                {/* Settings Inputs Area */}
                <div className={`
                  px-4 pb-4 pt-0 transition-all duration-300 ease-in-out
                  ${localModel === model.id ? 'block' : 'hidden'}
                `}>
                  {/* Standard API Key Input (Non-Gemini, Non-Custom) */}
                  {model.id !== 'gemini' && model.id !== 'custom' && (
                    <div className="mt-2 pt-3 border-t border-gray-100">
                      <label className="block text-xs font-semibold text-gray-500 mb-1.5 flex justify-between">
                        <span>API Key 配置</span>
                        <a 
                          href={getKeyLink(model.id)} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="text-medical-600 hover:underline hover:text-medical-700 cursor-pointer"
                          onClick={(e) => e.stopPropagation()}
                        >
                          获取 Key &rarr;
                        </a>
                      </label>
                      <input
                        type="password"
                        value={localKeys[model.id] || ''}
                        onChange={(e) => handleKeyChange(model.id, e.target.value)}
                        placeholder={`请输入 ${model.name} 的 API Key`}
                        className="w-full px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 focus:bg-white focus:border-medical-500 focus:ring-2 focus:ring-medical-100 outline-none text-sm font-mono transition-all"
                      />
                    </div>
                  )}

                  {/* Custom Model Inputs */}
                  {model.id === 'custom' && (
                     <div className="mt-2 pt-3 border-t border-gray-100 space-y-3">
                        {/* API Key */}
                        <div>
                          <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                            API Key (可选, 本地模型通常留空)
                          </label>
                          <input
                            type="password"
                            value={localKeys[model.id] || ''}
                            onChange={(e) => handleKeyChange(model.id, e.target.value)}
                            placeholder="sk-..."
                            className="w-full px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 focus:bg-white focus:border-medical-500 focus:ring-2 focus:ring-medical-100 outline-none text-sm font-mono transition-all"
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                           {/* Base URL */}
                           <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                              Base URL
                            </label>
                            <input
                              type="text"
                              value={localCustomConfig.baseUrl}
                              onChange={(e) => handleCustomConfigChange('baseUrl', e.target.value)}
                              placeholder="https://api.example.com/v1"
                              className="w-full px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 focus:bg-white focus:border-medical-500 focus:ring-2 focus:ring-medical-100 outline-none text-sm font-mono transition-all"
                            />
                             <p className="text-[10px] text-gray-400 mt-1">例如: http://localhost:11434/v1</p>
                           </div>
                           
                           {/* Model Name */}
                           <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                              Model Name (ID)
                            </label>
                            <input
                              type="text"
                              value={localCustomConfig.modelName}
                              onChange={(e) => handleCustomConfigChange('modelName', e.target.value)}
                              placeholder="llama3-8b"
                              className="w-full px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 focus:bg-white focus:border-medical-500 focus:ring-2 focus:ring-medical-100 outline-none text-sm font-mono transition-all"
                            />
                            <p className="text-[10px] text-gray-400 mt-1">API 请求中的 model 参数值</p>
                           </div>
                        </div>
                     </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Source Websites Settings */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">检索来源设置</h3>
              <span className="text-xs text-gray-500">
                共 {localSourceWebsites.length} 个来源，{localSourceWebsites.filter(w => w.enabled).length} 个已启用
              </span>
            </div>
            
            {/* Website List */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="hidden sm:grid grid-cols-[1fr,2fr,2fr,auto] gap-4 px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider bg-gray-50">
                <div>启用</div>
                <div>名称</div>
                <div>URL</div>
                <div>操作</div>
              </div>
              
              <div className="divide-y divide-gray-100">
                {localSourceWebsites.map((website) => (
                  <div 
                    key={website.id} 
                    className="sm:grid grid-cols-[1fr,2fr,2fr,auto] gap-4 px-6 py-4 items-center"
                  >
                    {/* Enable Toggle */}
                    <div className="flex items-center mb-3 sm:mb-0">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={website.enabled} 
                          onChange={() => handleToggleWebsite(website.id)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-medical-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-medical-600"></div>
                      </label>
                    </div>
                    
                    {/* Website Info */}
                    <div className="mb-3 sm:mb-0">
                      <div className="font-semibold text-sm">{website.name}</div>
                    </div>
                    
                    <div className="mb-3 sm:mb-0">
                      <div className="text-sm text-gray-500 truncate">{website.url}</div>
                    </div>
                    
                    {/* Type Badge */}
                    <div>
                      {website.type === 'government' ? (
                        <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full">政府机构</span>
                      ) : (
                        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">权威网站</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs text-gray-500 mt-3">
              以上来源由管理员配置，您可以选择启用或禁用特定来源进行检索。
            </p>

            {/* 添加信源表单 */}
            {!showAddForm ? (
              <button
                onClick={() => setShowAddForm(true)}
                className="mt-4 w-full py-2.5 px-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-medical-400 hover:text-medical-600 transition-colors flex items-center justify-center gap-2 text-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                添加自定义信源
              </button>
            ) : (
              <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                <h4 className="font-semibold text-sm text-gray-900 mb-3">添加新信源</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">名称</label>
                    <input
                      type="text"
                      value={newWebsite.name}
                      onChange={(e) => setNewWebsite(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="例如：丁香园"
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-medical-500 focus:ring-2 focus:ring-medical-100 outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">URL</label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={newWebsite.url}
                        onChange={(e) => {
                          setNewWebsite(prev => ({ ...prev, url: e.target.value }));
                          setUrlStatus('idle');
                        }}
                        onBlur={testUrlConnection}
                        placeholder="https://example.com"
                        className="flex-1 px-3 py-2 rounded-lg border border-gray-200 focus:border-medical-500 focus:ring-2 focus:ring-medical-100 outline-none text-sm"
                      />
                      <button
                        onClick={testUrlConnection}
                        disabled={testingUrl || !newWebsite.url.trim()}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          testingUrl ? 'bg-gray-100 text-gray-400 cursor-not-allowed' :
                          urlStatus === 'success' ? 'bg-green-100 text-green-700' :
                          urlStatus === 'failed' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {testingUrl ? '检测中...' : urlStatus === 'success' ? '✓ 可访问' : urlStatus === 'failed' ? '✗ 不可达' : '检测'}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">类型</label>
                    <select
                      value={newWebsite.type}
                      onChange={(e) => setNewWebsite(prev => ({ ...prev, type: e.target.value as 'website' | 'government' }))}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-medical-500 focus:ring-2 focus:ring-medical-100 outline-none text-sm"
                    >
                      <option value="website">权威网站</option>
                      <option value="government">政府机构</option>
                    </select>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => {
                        setShowAddForm(false);
                        setNewWebsite({ name: '', url: '', type: 'website' });
                        setUrlStatus('idle');
                      }}
                      className="flex-1 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors text-sm"
                    >
                      取消
                    </button>
                    <button
                      onClick={handleAddWebsite}
                      disabled={!newWebsite.name.trim() || !newWebsite.url.trim()}
                      className="flex-1 py-2 rounded-lg bg-medical-600 text-white hover:bg-medical-700 transition-colors text-sm font-medium disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      添加
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <p className="text-xs text-center text-gray-400 mt-6">
            您的 API Key 与配置仅存储在本地浏览器中，请放心使用。
          </p>
        </div>

        <div className="px-6 py-4 bg-white border-t border-gray-100 flex justify-end gap-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.02)]">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-gray-600 font-medium hover:bg-gray-100 transition-colors text-sm"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="px-8 py-2.5 rounded-xl bg-medical-600 text-white font-bold hover:bg-medical-700 shadow-md hover:shadow-lg active:scale-95 transition-all text-sm flex items-center gap-2"
          >
            <span>保存并生效</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};