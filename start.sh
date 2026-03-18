#!/bin/bash

# 一键启动前后端服务脚本

# 获取脚本所在目录的绝对路径
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "=== AI-media 项目启动脚本 ==="

# 检查是否安装了npm
if ! command -v npm &> /dev/null; then
    echo "错误: 未安装npm，请先安装Node.js和npm"
    exit 1
fi

# 检查后端依赖
BACKEND_DIR="$SCRIPT_DIR/backend"
echo "检查后端依赖..."
if [ ! -d "$BACKEND_DIR/node_modules" ]; then
    echo "错误: 后端依赖未安装，请先运行 npm install"
    exit 1
else
    echo "后端依赖已安装"
fi

# 检查前端依赖
FRONTEND_DIR="$SCRIPT_DIR/frontend"
echo "检查前端依赖..."
if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
    echo "错误: 前端依赖未安装，请先运行 npm install"
    exit 1
else
    echo "前端依赖已安装"
fi

echo "=== 启动服务 ==="

# 启动后端服务
echo "正在启动后端服务..."
cd "$BACKEND_DIR"
npm run start:dev > backend.log 2>&1 &
BACKEND_PID=$!
cd "$SCRIPT_DIR"

echo "后端服务已启动，进程ID: $BACKEND_PID"
echo "后端服务日志输出到: $BACKEND_DIR/backend.log"

# 等待2秒，确保后端服务有时间启动
sleep 2

# 检查后端服务是否成功启动
if ps -p $BACKEND_PID > /dev/null; then
    echo "后端服务启动成功"
else
    echo "后端服务启动失败，请查看 $BACKEND_DIR/backend.log 了解详情"
    exit 1
fi

# 启动前端服务
echo "正在启动前端服务..."
cd "$FRONTEND_DIR"
npm run dev > frontend.log 2>&1 &
FRONTEND_PID=$!
cd "$SCRIPT_DIR"

echo "前端服务已启动，进程ID: $FRONTEND_PID"
echo "前端服务日志输出到: $FRONTEND_DIR/frontend.log"

# 等待2秒，确保前端服务有时间启动
sleep 2

# 检查前端服务是否成功启动
if ps -p $FRONTEND_PID > /dev/null; then
    echo "前端服务启动成功"
else
    echo "前端服务启动失败，请查看 $FRONTEND_DIR/frontend.log 了解详情"
    exit 1
fi

echo "=== 服务启动完成 ==="
echo "后端服务运行在: http://localhost:3001 (默认)"
echo "前端服务运行在: http://localhost:3000 (默认)"
echo ""
echo "按 Ctrl+C 停止所有服务"

# 等待用户输入，当用户按下Ctrl+C时，停止所有服务
wait $BACKEND_PID $FRONTEND_PID
