# AGENTS.md - Harness V1 AI 开发规范

本文档用于约束 AI Agent（包括 Codex、Cursor、Claude Code 等）在本仓库中的工作方式。

## 1. 系统架构

Harness V1 是一个基于 OpenSpec + Superpowers + Harness 的 AI 驱动开发治理系统：

```
┌─────────────────────────────────────────────┐
│              Routa 控制面                    │
│        (可视化治理层 - 本项目)                │
└─────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────┐
│         Harness Orchestrator               │
│         (生命周期编排层)                     │
└─────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────┐
│    规范层 (OpenSpec) → Superpowers (执行)   │
│    治理层 (ECC + Hooks + PR Checks + CI)    │
│    上下文治理层 (GSD)                        │
└─────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────┐
│        项目仓库 / 自研组件库 / Figma        │
└─────────────────────────────────────────────┘
```

## 2. 技术栈

- **前端**: Next.js 15 + React 19 + TypeScript
- **数据库**: MySQL (br-harness-openclaw)
- **样式**: CSS Modules / Tailwind CSS

## 3. 数据库表结构

| 表名 | 说明 | 关键字段 |
|------|------|----------|
| Repository | 仓库信息 | id, repoKey, name, path, projectType |
| Feature | 功能特性 | id, featureKey, title, currentStage, status, riskLevel |
| LifecycleStageRecord | 生命周期阶段 | id, featureId, stageKey, status, blockerReason |
| EvidenceRecord | 证据记录 | id, featureId, stageKey, evidenceType, status, summary |
| ComponentReusePlan | 组件复用计划 | id, featureId, enabled, recommendedComponentsJson |
| RuleHit | 规则命中 | id, featureId, ruleId, ruleName, blocking, hitStatus |
| ScanRun | 扫描记录 | id, repositoryId, runStatus, scannedAt, durationMs |
| ActionEvent | 操作事件 | id, repositoryId, eventType, summary |

## 4. API 路由

| 路径 | 方法 | 说明 |
|------|------|------|
| /api/features | GET, POST | Feature CRUD |
| /api/repositories | GET, POST | Repository CRUD |
| /api/lifecycle | GET, POST | Lifecycle Stage CRUD |
| /api/evidence | GET, POST | Evidence CRUD |
| /api/components | GET, POST | Component Reuse Plan CRUD |
| /api/rules | GET | Rule Hits 查询 |
| /api/scans | GET, POST | Scan Runs CRUD |

## 5. 生命周期阶段

```
requirement → design → implementation → local_verify → browser_verify → merge → handoff
```

| 阶段 | 说明 | 验证方式 |
|------|------|----------|
| requirement | 需求分析 | proposal.md + design.md |
| design | 设计阶段 | design.md 评审 |
| implementation | 开发实现 | 代码实现 |
| local_verify | 本地验证 | lint + typecheck + test |
| browser_verify | 浏览器验证 | Playwright E2E |
| merge | 代码合并 | PR 创建 + CI 通过 |
| handoff | 交付完成 | 文档归档 |

## 6. 开发规范

### 6.1 先规范，后开发
任何需求在进入编码前，必须先存在对应的 OpenSpec 变更目录。

### 6.2 小步推进
复杂需求必须拆分为多个子任务推进。每个子任务都必须有：
- 输入
- 输出
- 验证方式
- 完成标志

### 6.3 不猜业务
当仓库中缺少足够上下文时，Agent 必须：
- 先读取相关代码
- 先读取项目规范
- 禁止凭空假设

## 7. PR Gate 规则

| 规则 ID | 规则名称 | 类型 | 阻塞 |
|---------|----------|------|------|
| GATE-LINT-FAILED | lint 未通过 | pr_gate | 是 |
| GATE-TYPE-FAILED | typecheck 未通过 | pr_gate | 是 |
| GATE-TEST-FAILED | test 未通过 | pr_gate | 是 |
| GATE-TEST-E2E-FAILED | test:e2e 未通过 | review_trigger | 是 |
| GATE-BROWSER-VERIFY-FAILED | browser verify 未通过 | pr_gate | 是 |
| REVIEW-AISPEC-VERIFY-FAILED | ai-spec 历史验证未通过 | review_trigger | 否 |

## 8. 运行命令

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建生产版本
npm run build

# 启动生产版本
npm start

# 类型检查
npm run type-check

# 代码检查
npm run lint
```

## 9. 目录结构

```
br-code-x/
├── src/
│   ├── app/
│   │   ├── api/           # API 路由
│   │   │   ├── features/
│   │   │   ├── repositories/
│   │   │   ├── lifecycle/
│   │   │   ├── evidence/
│   │   │   ├── components/
│   │   │   ├── rules/
│   │   │   └── scans/
│   │   ├── layout.tsx
│   │   ├── page.tsx       # 控制面首页
│   │   └── globals.css
│   ├── lib/
│   │   └── db.ts          # 数据库连接
│   └── components/        # 组件
├── scripts/
│   ├── inspect-db.js      # 数据库检查
│   └── create-tables.js   # 建表脚本
├── package.json
├── tsconfig.json
└── next.config.js
```

---

本规范会持续更新，最后更新于 2026-04-16。
