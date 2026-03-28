
import React from 'react';
import { AccessLog, VerdictType } from '../types';
import { ADMIN_CONFIG } from '../adminConfig';
import { getDatabaseStats } from '../services/rumorDatabase';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  logs: AccessLog[];
}

export const StatsDashboard: React.FC<Props> = ({ isOpen, onClose, logs }) => {
  if (!isOpen) return null;

  const dbStats = getDatabaseStats();
  const total = logs.length;
  const verdictCounts = logs.reduce((acc, log) => {
    acc[log.verdict] = (acc[log.verdict] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const getCount = (v: string) => verdictCounts[v] || 0;
  const getPercent = (v: string) => total === 0 ? 0 : Math.round((getCount(v) / total) * 100);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gray-900/80 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="relative w-full max-w-4xl bg-gray-50 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-[fadeIn_0.2s_ease-out]">
        {/* Header */}
        <div className="bg-gray-900 text-white px-8 py-6 flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">后台数据统计面板</h2>
            <div className="flex gap-4 mt-2 text-sm text-gray-400">
               <span className="flex items-center gap-1">
                 <span className={`w-2 h-2 rounded-full ${ADMIN_CONFIG.statsWebhookUrl ? 'bg-green-500' : 'bg-red-500'}`}></span>
                 Webhook: {ADMIN_CONFIG.statsWebhookUrl ? '已配置' : '未配置'}
               </span>
               <span>本地缓存: {logs.length} 条</span>
               <span>预存谣言库: {dbStats.totalCount} 条</span>
            </div>
          </div>
          <button onClick={onClose} className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-8 overflow-y-auto">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
              <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">总提问数</p>
              <p className="text-3xl font-black text-gray-900 mt-1">{total}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-red-500">
              <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">鉴别为谣言</p>
              <p className="text-3xl font-black text-red-600 mt-1">{getCount(VerdictType.FALSE)}</p>
              <p className="text-xs text-gray-400 mt-1">{getPercent(VerdictType.FALSE)}% 占比</p>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-green-500">
              <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">鉴别为真实</p>
              <p className="text-3xl font-black text-green-600 mt-1">{getCount(VerdictType.TRUE)}</p>
              <p className="text-xs text-gray-400 mt-1">{getPercent(VerdictType.TRUE)}% 占比</p>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-orange-500">
              <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">存疑/误导</p>
              <p className="text-3xl font-black text-orange-600 mt-1">
                {getCount(VerdictType.MISLEADING) + getCount(VerdictType.UNPROVEN) + getCount(VerdictType.UNCERTAIN)}
              </p>
              <p className="text-xs text-gray-400 mt-1">需要更多证据</p>
            </div>
          </div>

          {/* 预存谣言库统计 */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-8">
            <div className="px-6 py-4 border-b border-gray-100 bg-blue-50/50">
              <h3 className="font-bold text-gray-800">预存谣言库统计</h3>
              <p className="text-xs text-gray-500 mt-1">数据来源：中国互联网联合辟谣平台、科普中国、丁香医生</p>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="text-center">
                  <p className="text-4xl font-black text-blue-600">{dbStats.totalCount}</p>
                  <p className="text-sm text-gray-500 mt-1">总条目</p>
                </div>
                <div className="text-center">
                  <p className="text-4xl font-black text-red-600">{dbStats.verdicts[VerdictType.FALSE] || 0}</p>
                  <p className="text-sm text-gray-500 mt-1">虚假谣言</p>
                </div>
                <div className="text-center">
                  <p className="text-4xl font-black text-green-600">{dbStats.verdicts[VerdictType.TRUE] || 0}</p>
                  <p className="text-sm text-gray-500 mt-1">真实信息</p>
                </div>
                <div className="text-center">
                  <p className="text-4xl font-black text-orange-600">{dbStats.verdicts[VerdictType.MISLEADING] || 0}</p>
                  <p className="text-sm text-gray-500 mt-1">误导信息</p>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-700 mb-2">分类分布</p>
                <div className="flex flex-wrap gap-2">
                  {dbStats.categoryList.map((cat) => (
                    <span key={cat} className="px-3 py-1 bg-gray-100 rounded-full text-xs text-gray-600">
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Recent Logs Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
              <h3 className="font-bold text-gray-800">最新用户提问记录</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-600">
                <thead className="text-xs text-gray-500 uppercase bg-gray-50/50">
                  <tr>
                    <th className="px-6 py-3">时间</th>
                    <th className="px-6 py-3">模型</th>
                    <th className="px-6 py-3">问题摘要</th>
                    <th className="px-6 py-3">结论</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.length === 0 ? (
                     <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-400">暂无数据</td></tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.id} className="bg-white border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-mono text-xs">{new Date(log.timestamp).toLocaleString()}</td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600">{log.model}</span>
                        </td>
                        <td className="px-6 py-4 max-w-xs truncate" title={log.question}>
                          {log.question || '(图片查询)'}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold
                            ${log.verdict === VerdictType.TRUE ? 'bg-green-100 text-green-700' : 
                              log.verdict === VerdictType.FALSE ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}
                          `}>
                            {log.verdict}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-400">
              * 数据仅存储在本地浏览器缓存中，清除缓存后消失。如配置 Webhook 则会同步发送到服务器。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
