# Task Plan: 部署 HealthTruth 应用到腾讯云

## Goal
将 HealthTruth 智能健康辟谣应用的前端和后端完整部署到腾讯云，实现生产级可访问的服务。

## Current Phase
Phase 1

## Phases

### Phase 1: 需求分析与环境准备
- [x] 分析项目架构（前端 React + Vite，后端 API）
- [x] 确定腾讯云服务方案（静态托管 + 云函数）
- [x] 准备必要的账户信息和 API 密钥
- [x] 创建云函数代码和部署文档
- **Status:** complete

### Phase 2: 后端部署（云函数 + API 网关）
- [x] 将 Cloudflare Worker 代码转换为腾讯云云函数格式
- [x] 创建云函数配置文件（scf.json）
- [ ] 配置环境变量（API_KEY）- 需要在控制台操作
- [ ] 部署云函数并获取 API 地址 - 需要在控制台操作
- [ ] 配置 API 网关触发器 - 需要在控制台操作
- **Status:** in_progress

### Phase 3: 前端构建与配置
- [x] 安装项目依赖
- [x] 配置生产环境变量（后端 API 地址）
- [x] 构建前端静态资源（npm run build）
- [x] 创建部署 zip 包
- **Status:** complete

### Phase 4: 前端部署（静态网站托管）
- [x] 创建腾讯云 COS 存储桶
- [x] 开启静态网站托管功能
- [x] 上传构建产物到 COS
- [ ] 配置 CDN 加速（可选）
- [ ] 绑定自定义域名（可选）
- **Status:** complete

### Phase 5: 测试与验证
- [ ] 测试前端页面访问
- [ ] 测试后端 API 调用
- [ ] 验证完整的辟谣功能流程
- [ ] 检查 CORS 和错误处理
- **Status:** in_progress

### Phase 6: 交付与文档
- [ ] 整理部署记录
- [ ] 提供访问地址和管理说明
- [ ] 记录配置要点和后续维护指南
- **Status:** pending

## Key Questions
1. 用户是否已有腾讯云账户？需要确认
2. 用户是否有 Google Gemini API Key？后端需要
3. 是否需要绑定自定义域名？可选
4. 是否需要配置 CDN 加速？可选

## Decisions Made
| Decision | Rationale |
|----------|-----------|
| 使用腾讯云 COS + CDN 做前端托管 | 稳定可靠，国内访问快，支持静态网站 |
| 使用腾讯云 SCF + API 网关做后端 | 替代 Cloudflare Worker，保护 API Key |
| 转换 backend_worker.js 为云函数格式 | 需要将 Workers API 转换为云函数入口格式 |

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
| | 1 | |

## Notes
- 腾讯云云函数使用 Node.js 运行时
- 需要处理 CORS 配置
- API Key 通过环境变量注入，不要硬编码
- 前端构建后是纯静态资源，可直接部署到 COS
