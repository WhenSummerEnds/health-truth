# Findings & Decisions

## Requirements
从用户请求和项目分析中提取的需求：
- **部署方式：** 前端 + 后端完整部署
- **前端：** React + Vite 应用，需要打包成静态资源
- **后端：** API 代理服务，调用 Google Gemini API
- **安全要求：** API Key 必须在服务端，不能暴露在前端
- **目标平台：** 腾讯云

## Research Findings

### 项目结构分析
```
healthtruth---智能健康辟谣/
├── App.tsx                    # 主应用组件
├── index.tsx                  # 入口文件
├── vite.config.ts             # Vite 配置
├── package.json               # 依赖管理
├── backend_worker.js          # Cloudflare Worker 后端（需转换）
├── adminConfig.ts             # 配置文件
├── services/
│   └── geminiService.ts       # API 调用服务
└── components/                # React 组件
```

### 技术栈
- **前端框架：** React 19.2.0
- **构建工具：** Vite 6.2.0
- **语言：** TypeScript
- **后端 API：** Google Gemini 2.0 Flash
- **原有后端：** Cloudflare Worker（需转换为腾讯云云函数）

### 腾讯云服务对应方案
| 原有/需求 | 腾讯云服务 | 说明 |
|----------|-----------|------|
| 前端静态托管 | COS + CDN | 对象存储 + CDN 加速 |
| 后端 API 代理 | SCF + API 网关 | 云函数 + API 网关触发器 |
| 环境变量 | SCF 环境变量 | 安全存储 API_KEY |

### Cloudflare Worker → 腾讯云 SCF 差异
| 特性 | Cloudflare Worker | 腾讯云 SCF |
|------|------------------|------------|
| 入口 | `export default { fetch() }` | `exports.main_handler` |
| 返回 | Response 对象 | JSON 格式返回 |
| 环境变量 | `env.API_KEY` | `process.env.API_KEY` |

## Technical Decisions
| Decision | Rationale |
|----------|-----------|
| 保持前端代码不变 | 前端通过 `backendUrl` 配置调用后端，与部署方式无关 |
| 转换后端为云函数格式 | 需要将 Workers 的 `fetch` 语法转换为 SCF 的 `main_handler` |
| 先部署后端再部署前端 | 前端需要配置后端地址，按顺序执行 |
| 使用腾讯云 CLI 工具 | `tcb` 命令行工具可简化部署流程 |

## Issues Encountered
| Issue | Resolution |
|-------|------------|
| | |

## Resources
- 腾讯云云函数文档：https://cloud.tencent.com/document/product/583
- 腾讯云静态网站托管：https://cloud.tencent.com/document/product/436
- 腾讯云 CLI 工具：https://cloud.tencent.com/document/product/440/34024
- 项目构建命令：`npm run build`
- Vite 构建输出目录：`dist/`

## Visual/Browser Findings
---

## Next Steps
1. 确认用户是否有腾讯云账户和 API 密钥
2. 创建腾讯云云函数代码
3. 构建前端项目
4. 执行部署
