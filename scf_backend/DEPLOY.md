# 腾讯云部署指南 - HealthTruth

## 一、后端部署（云函数 SCF + API 网关）

### 方式一：通过控制台部署

#### 1. 创建云函数
1. 登录 [腾讯云控制台](https://console.cloud.tencent.com/)
2. 进入 **云函数** 服务
3. 点击 **新建**，选择 **从头开始**
4. 配置函数：
   - **函数名称**：`healthtruth-backend`
   - **运行环境**：`Nodejs 18.15`
   - **地域**：选择离你最近的（如上海、广州）
   - **内存**：256 MB
   - **超时时间**：30 秒
5. 将 `scf_backend/index.js` 的代码复制到函数代码编辑器中
6. 点击 **保存**

#### 2. 配置环境变量
1. 在函数详情页，点击 **环境变量**
2. 添加以下变量：
   | 变量名 | 值 |
   |--------|-----|
   | `API_KEY` | 你的 DeepSeek API Key |
   | `API_BASE` | `https://api.deepseek.com` |
3. 点击 **保存**

#### 3. 添加 API 网关触发器
1. 在函数详情页，点击 **触发管理**
2. 点击 **创建触发器**
3. 选择 **API 网关触发器**：
   - **触发方式**：API 网关触发器
   - **API 类型**：新建 API 服务
   - **请求方法**：`POST`
   - **路径**：`/api/analyze`
   - **鉴权方式**：免鉴权
4. 点击 **提交**

#### 4. 获取后端地址
1. 在触发器列表中，点击 **API 网关** 链接
2. 进入 API 网关控制台，找到 **服务访问地址**
3. 复制完整地址，格式如：
   ```
   https://service-xxx.gz.apigw.tencentcs.com/release/api/analyze
   ```
4. **保存此地址**，后面配置前端时需要用到

---

### 方式二：通过命令行部署（需要安装 Tencent Serverless Toolkit）

```bash
# 安装工具
npm install -g serverless

# 登录腾讯云
tcb login

# 部署
cd scf_backend
npm run deploy
```

---

## 二、前端部署（静态网站托管）

### 1. 安装依赖并构建

```bash
# 安装依赖
npm install

# 构建生产版本
npm run build
```

构建完成后，`dist/` 目录包含所有静态文件。

### 2. 配置后端地址

编辑 `adminConfig.ts`，修改后端配置：

```typescript
export const ADMIN_CONFIG = {
  // 开启后端代理模式
  useBackendProxy: true,

  // 填入你在第一步获取的 API 网关地址
  backendUrl: 'https://service-xxx.gz.apigw.tencentcs.com/release/api/analyze',

  // ... 其他配置保持不变
};
```

**注意**：修改配置后需要重新构建：
```bash
npm run build
```

### 3. 上传到腾讯云静态网站托管

#### 方式 A：通过控制台上传（推荐）

1. 登录 [腾讯云控制台](https://console.cloud.tencent.com/)
2. 进入 **对象存储 COS** 服务
3. 创建存储桶：
   - **名称**：如 `healthtruth-website`
   - **地域**：选择离你最近的
   - **访问权限**：**公共读**（重要！）
4. 创建完成后，点击桶名进入详情
5. 开启 **静态网站** 托管：
   - 点击左侧 **基础配置** → **静态网站**
   - 点击 **编辑**，开启静态网站
   - 索引文档设置为 `index.html`
   - 点击 **保存**
6. 上传文件：
   - 点击左侧 **文件列表**
   - 点击 **上传文件**
   - 将 `dist/` 目录下的**所有文件和文件夹**上传

7. 获取访问地址：
   - 在 **静态网站** 配置页面，可以看到访问域名
   - 格式如：`https://healthtruth-website.cos.ap-guangzhou.myqcloud.com`

#### 方式 B：使用 COSCLI 命令行工具

```bash
# 安装 COSCLI
# 下载地址：https://cloud.tencent.com/document/product/436/63643

# 配置
coscli config

# 同步上传 dist 目录
coscli sync dist/ cos://healthtruth-website/ --delete
```

### 4. 配置 CDN 加速（可选）

1. 在 COS 存储桶详情页，点击 **域名管理**
2. 点击 **配置 CDN 加速**
3. 按照提示配置 CDN
4. 配置完成后，使用 CDN 域名访问

### 5. 绑定自定义域名（可选）

1. 在 CDN 域名管理中，点击 **添加域名**
2. 填入你的域名（如 `healthtruth.yourdomain.com`）
3. 在域名 DNS 中添加 CNAME 记录指向 CDN 域名
4. 等待 DNS 生效

---

## 三、验证部署

### 1. 测试后端 API
```bash
curl -X POST https://your-api-gateway-url/release/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"text": "每天喝柠檬水可以治疗癌症吗？"}'
```

### 2. 测试前端
1. 访问你的静态网站地址
2. 输入测试文本
3. 点击"开始鉴别"
4. 检查是否能正常返回分析结果

---

## 四、常见问题

### 1. CORS 跨域错误
确保云函数返回的 headers 包含：
```javascript
'Access-Control-Allow-Origin': '*'
```

### 2. API Key 无效
- 检查环境变量是否正确配置
- 确认 DeepSeek API Key 有效且余额充足

### 3. 静态网站 403 错误
- 检查存储桶访问权限是否为"公共读"
- 确认静态网站托管已开启

### 4. 前端无法连接后端
- 检查 `adminConfig.ts` 中的 `backendUrl` 是否正确
- 确认 API 网关触发器已创建
- 检查 API 网关鉴权方式为"免鉴权"

---

## 五、更新部署

### 后端更新
1. 修改 `scf_backend/index.js` 代码
2. 在云函数控制台更新代码
3. 点击 **部署**

### 前端更新
1. 修改前端代码
2. 运行 `npm run build`
3. 上传 `dist/` 目录到 COS（覆盖旧文件）

---

## 六、安全建议

1. **API Key 保护**
   - 永远不要将 API Key 提交到 Git
   - 使用环境变量存储敏感信息

2. **访问控制**
   - 生产环境建议关闭 CORS 的 `*`，改为指定域名
   - 考虑在 API 网关层添加访问限流

3. **HTTPS**
   - 确保所有访问都使用 HTTPS
   - 绑定自定义域名并配置 SSL 证书
