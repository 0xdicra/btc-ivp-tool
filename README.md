# BTC IVP Barbell Tool

一个可直接部署到 Vercel 的 Next.js 网页工具，面向手机优先设计，用于：

- 计算 BTC 7D ATM IV 的 IVP / IV Rank
- 管理 95 / 5 杠铃资金分层
- 判断是否满足“买下周五 10Δ Put”的执行条件
- 在 iPhone Safari 中以网页形式使用

## 直接部署方式

### 1. 上传到 GitHub
把整个项目目录上传到一个新的 GitHub 仓库。

### 2. 在 Vercel 导入
- 登录 Vercel
- 点击 **Add New → Project**
- 选择你的 GitHub 仓库
- Framework Preset 保持 **Next.js**
- 点击 **Deploy**

### 3. 手机上使用
部署成功后，打开你的 `*.vercel.app` 链接：
- 用 iPhone Safari 打开
- 点击分享按钮
- 选择 **添加到主屏幕**

## 项目结构

- `app/page.tsx` 页面主逻辑
- `app/layout.tsx` 根布局
- `app/globals.css` 全局样式 + Tailwind 导入
- `components/ui/*` 轻量 UI 组件
- `lib/utils.ts` 工具函数

## 依赖说明

本项目不依赖 shadcn CLI，不需要你手动生成组件；组件代码已经内置在 `components/ui` 目录下。
