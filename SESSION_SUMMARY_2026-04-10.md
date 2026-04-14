# HealthTruth 项目会话记录 - 2026-04-10

## 项目概述
HealthTruth - 智能健康辟谣系统，基于 AI 大模型与权威医学数据的健康信息真伪辨别工具。

## 本次会话完成的工作

### 1. 本地运行测试
- 启动了 Vite 开发服务器（localhost:3000 → 3002）
- 确认了项目可以本地运行

### 2. 联网搜索功能（核心改动）

**问题**：用户反馈权威来源只跳转到官方网站首页，而非针对具体谣言的辟谣文章。

**解决方案**：添加了 DuckDuckGo 免费实时搜索功能

**改动的文件**：
- `services/searchService.ts` - 新增 `searchWithDuckDuckGo` 函数
- `services/geminiService.ts` - 修改 `executeWebSearch` 优先使用 Bing，无 Bing Key 时 fallback 到 DuckDuckGo
- `adminConfig.ts` - `enableOnlineSearch: true`，`useBackendProxy: false`

**工作流程**：
1. 预存谣言库匹配（阈值 90%，之前是 60%）
2. 匹配成功 → 返回预存结果 + 首页链接
3. 匹配失败 → AI 联网搜索权威健康网站的具体文章
4. 返回带具体文章链接的回答

### 3. Git 版本管理

**已完成**：
- 代码已在 Git 管理下
- 已创建一次提交：`fdde376 feat: 添加 DuckDuckGo 免费联网搜索支持`

**已配置的远程仓库**：
- GitHub: `https://github.com/stonehard-alex/health-truth.git`
- Gitee: `https://gitee.com/jianjiaos/health-truth.git`

**待完成**：
- 推送代码到远程仓库（遇到网络问题）

### 4. API Key 配置

DeepSeek API Key 保存在 `.env.local` 文件中（已被 .gitignore 忽略）：
```
DEEPSEEK_API_KEY=sk-3c8b0c707a5444a8b2164e651bc0c7ed
```

## 待解决的问题

### 1. 推送到 GitHub
尝试 `git push origin master` 时网络卡住。建议用户在自己终端运行：
```bash
cd D:\healthtruth---智能健康辟谣
git push origin master
```
或尝试 Gitee（更稳定）：
```bash
git push gitee master
```

### 2. 联网搜索稳定性
DuckDuckGo 搜索在某些网络环境下可能不稳定。如果搜索失败，可以考虑：
- 配置 Bing Search API（免费额度：每月 1000 次）
- 或继续使用预存谣言库（150 条）

### 3. 预存谣言库
目前有 150 条预存谣言，来源链接仍是首页。下次可以：
- 继续优化 AI 联网搜索功能
- 或手动更新预存库的具体文章链接

## 项目当前状态
- **状态**：本地可运行，联网搜索功能已添加
- **最后一个提交**：`fdde376 feat: 添加 DuckDuckGo 免费联网搜索支持`
- **需要操作**：推送到远程仓库

## 开发服务器启动命令
```bash
npm run dev
```
当前端口：3002（如果 3000/3001 被占用）

## 常用 Git 命令
```bash
git status          # 查看改动
git add .           # 添加所有改动
git commit -m "说明" # 提交
git push origin master  # 推送到 GitHub
git push gitee master   # 推送到 Gitee
```
