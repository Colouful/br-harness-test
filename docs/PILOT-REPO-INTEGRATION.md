# Harness V1 试点仓库接入说明

## 1. 文档目的

本文档用于指导 Harness V1 接入试点仓库，作为 Codex、Cursor、Claude Code 与人工研发协作的统一接入说明。

## 2. 接入目标

- 为试点项目建立规范驱动开发入口
- 打通 OpenSpec → 开发 → 验证 → PR Gate → Routa 可视化链路
- 对使用自研组件库的页面提供组件优先复用约束
- 为 Routa 控制面提供真实状态数据来源

## 3. 试点仓库基本信息

### 3.1 仓库信息

- **仓库名称**: br-harness
- **项目类型**: 前端管理台 / 中后台页面
- **包管理器**: npm / pnpm
- **技术栈**: Next.js 15 + React 19 + TypeScript
- **数据库**: MySQL (br-harness-openclaw)

### 3.2 接入范围

V1 只接入以下能力：

- OpenSpec 文档体系
- 组件库 catalog
- Lifecycle 数据采集
- 本地验证与浏览器验证
- PR Gate / Review Trigger
- Routa 控制面状态读取

## 4. 目录结构要求

```
项目根目录/
├── openspec/                    # 规范目录
│   ├── specs/                   # 模板规格
│   │   ├── proposal.md
│   │   ├── design.md
│   │   ├── tasks.md
│   │   ├── verification.md
│   │   └── handoff.md
│   ├── changes/                 # 变更记录
│   │   └── feat-xxx/
│   │       ├── proposal.md
│   │       ├── design.md
│   │       ├── tasks.md
│   │       ├── verification.md
│   │       └── handoff.md
│   └── component-catalog/       # 组件目录
│       ├── manifest.json
│       └── components/
├── .harness/                    # Harness 运行时
│   ├── runtime/
│   │   ├── features/            # Feature 状态
│   │   ├── evidence/            # 证据记录
│   │   └── rules/               # 规则命中
│   ├── config.yaml              # 配置
│   └── rules.yaml               # 规则定义
├── scripts/                     # 脚本
│   ├── browser-verify.js        # 浏览器验证
│   └── local-verify.js          # 本地验证
└── docs/                        # 文档
    ├── component-catalog-spec.md
    └── harness-pilot-repo-integration.md
```

## 5. 快速开始

### 5.1 安装依赖

```bash
npm install
```

### 5.2 配置数据库

在 `.env` 中配置数据库连接：

```env
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=Li123456.
DB_NAME=br-harness-openclaw
```

### 5.3 初始化数据库

```bash
node scripts/create-tables.js
```

### 5.4 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 查看控制面。

## 6. 创建新 Feature

### 6.1 创建 OpenSpec 文档

```bash
# 创建变更目录
mkdir -p openspec/changes/feat-example-20260416
```

### 6.2 填写文档

- `proposal.md`: 需求概述、目标、范围、风险
- `design.md`: 技术方案、接口设计、组件设计
- `tasks.md`: 任务列表、时间估算、验证方式

### 6.3 开始开发

```bash
# 本地验证
npm run verify

# 浏览器验证
npm run browser:verify
```

### 6.4 提交 PR

PR 创建时会自动触发 PR Gate 检查。

## 7. 验证命令

| 命令 | 说明 |
|------|------|
| `npm run lint` | ESLint 检查 |
| `npm run type-check` | TypeScript 检查 |
| `npm run test` | 单元测试 |
| `npm run test:e2e` | E2E 测试 |
| `npm run browser:verify` | 浏览器验证 |
| `npm run verify` | 完整验证 |

## 8. 常见问题

### Q1: 如何注册新仓库？

通过控制面 UI 或 API 注册：

```bash
curl -X POST http://localhost:3000/api/repositories \
  -H "Content-Type: application/json" \
  -d '{
    "repoKey": "my-project",
    "name": "我的项目",
    "path": "/path/to/project",
    "projectType": "frontend-admin"
  }'
```

### Q2: 如何查看 Feature 状态？

访问控制面首页 http://localhost:3000 或调用 API：

```bash
curl http://localhost:3000/api/features
```

### Q3: 如何跳过 PR Gate 检查？

在 PR 描述中添加 `[skip-gate]` 标签（不推荐）。

---

最后更新: 2026-04-16
