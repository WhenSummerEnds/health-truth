#!/bin/bash

# HealthTruth 腾讯云自动化部署脚本
# 使用前请确保已安装 Node.js 和 npm

set -e  # 遇到错误立即退出

echo "=========================================="
echo "HealthTruth 腾讯云部署脚本"
echo "=========================================="
echo ""

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 检查环境
echo -e "${YELLOW}检查环境...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}错误: Node.js 未安装${NC}"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo -e "${RED}错误: npm 未安装${NC}"
    exit 1
fi

echo -e "${GREEN}✓ 环境检查通过${NC}"
echo ""

# 安装依赖
echo -e "${YELLOW}安装前端依赖...${NC}"
npm install
echo -e "${GREEN}✓ 依赖安装完成${NC}"
echo ""

# 检查是否配置了后端地址
echo -e "${YELLOW}检查后端配置...${NC}"
if grep -q "YOUR_API_GATEWAY_URL_HERE" adminConfig.ts 2>/dev/null; then
    echo -e "${RED}警告: 请先在 adminConfig.ts 中配置正确的后端 API 地址${NC}"
    echo ""
    echo "请执行以下步骤："
    echo "1. 按照部署指南部署云函数后端"
    echo "2. 获取 API 网关访问地址"
    echo "3. 编辑 adminConfig.ts，设置 backendUrl"
    echo "4. 重新运行此脚本"
    exit 1
fi
echo -e "${GREEN}✓ 后端配置已设置${NC}"
echo ""

# 构建前端
echo -e "${YELLOW}构建前端项目...${NC}"
npm run build

if [ ! -d "dist" ]; then
    echo -e "${RED}错误: 构建失败，dist 目录不存在${NC}"
    exit 1
fi

echo -e "${GREEN}✓ 前端构建完成${NC}"
echo ""

# 显示下一步指引
echo "=========================================="
echo -e "${GREEN}前端构建完成！${NC}"
echo "=========================================="
echo ""
echo "接下来请执行以下步骤完成部署："
echo ""
echo "【后端部署】"
echo "1. 登录腾讯云控制台：https://console.cloud.tencent.com/scf"
echo "2. 创建云函数，使用 scf_backend/index.js 代码"
echo "3. 配置环境变量：API_KEY = 你的 DeepSeek API Key"
echo "4. 添加 API 网关触发器"
echo "5. 复制 API 访问地址"
echo ""
echo "【前端部署】"
echo "1. 编辑 adminConfig.ts，设置后端 API 地址"
echo "2. 重新运行 npm run build"
echo "3. 将 dist/ 目录上传到腾讯云 COS 静态网站托管"
echo ""
echo "详细步骤请参考: scf_backend/DEPLOY.md"
echo ""
echo "=========================================="
