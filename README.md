# Typer - 打字练习软件

一个使用 Tauri2 + Vue3 + Tailwind CSS v4 构建的跨平台打字练习软件。

## 功能特性

- **打字练习界面**
  - 多种练习模式：Words / Numbers / Symbols / Random
  - 可配置行数（3/6/9行）
  - 实时 WPM 和准确率统计
  - 实时错误高亮
  - 计时器功能
  - 完成后自动保存成绩

- **Dashboard 统计页面**
  - 总体统计卡片（总时间、测试次数、最低/最高 WPM）
  - WPM 趋势图表
  - 准确率分布散点图
  - 键盘热力图
  - 按键性能统计表
  - 30天活动热力图

- **主题支持**
  - 亮暗主题切换
  - 自动检测系统主题偏好

## 技术栈

- **前端框架**: Vue 3 + TypeScript
- **桌面框架**: Tauri 2
- **样式**: Tailwind CSS v4
- **图表**: ECharts 5
- **状态管理**: Pinia
- **路由**: Vue Router 4
- **数据库**: SQLite (via tauri-plugin-sql)

## 安装和运行

### 前置要求

- Node.js 18+
- Rust 1.70+

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run tauri:dev
```

### 构建应用

```bash
npm run tauri:build
```

## 快捷键

- `Ctrl + R`: 重新开始练习

## 项目结构

```
src/
├── components/
│   ├── dashboard/      # Dashboard 图表组件
│   ├── layout/         # 布局组件（导航栏、主题切换）
│   ├── typing/         # 打字相关组件
│   └── ui/             # 基础 UI 组件
├── composables/        # Vue Composables
├── db/                 # 数据库相关
├── router/             # 路由配置
├── stores/             # Pinia 状态管理
└── views/              # 页面视图

src-tauri/
├── src/                # Rust 源代码
├── capabilities/       # Tauri 权限配置
├── icons/              # 应用图标
├── Cargo.toml          # Rust 依赖
└── tauri.conf.json     # Tauri 配置
```

## 许可证

MIT