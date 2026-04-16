# PR Gate / Review Trigger 规则表

## 1. 规则概述

本文档定义了 Harness V1 中的 PR Gate 和 Review Trigger 规则，用于在代码合并时进行质量门禁检查。

## 2. PR Gate 规则 (阻塞型)

PR Gate 规则在检查失败时会阻止代码合并，必须修复后才能继续。

| 规则 ID | 规则名称 | 检查类型 | 阻塞 | 说明 |
|---------|----------|----------|------|------|
| GATE-LINT-FAILED | lint 未通过 | pre-commit | 是 | ESLint 检查失败 |
| GATE-TYPE-FAILED | typecheck 未通过 | pre-commit | 是 | TypeScript 类型检查失败 |
| GATE-TEST-FAILED | unit test 未通过 | pre-commit | 是 | 单元测试未通过 |
| GATE-TEST-E2E-FAILED | test:e2e 未通过 | CI | 是 | E2E 测试失败 |
| GATE-BROWSER-VERIFY-FAILED | browser verify 未通过 | CI | 是 | 浏览器自动化验证失败 |
| GATE-FORMAT-FAILED | 代码格式未通过 | pre-commit | 是 | Prettier 格式化检查失败 |

## 3. Review Trigger 规则 (提示型)

Review Trigger 规则在检查失败时不会阻止合并，但会在 PR 评论区发出警告。

| 规则 ID | 规则名称 | 检查类型 | 阻塞 | 说明 |
|---------|----------|----------|------|------|
| REVIEW-AISPEC-VERIFY-FAILED | ai-spec 历史验证未通过 | CI | 否 | OpenSpec 历史验证存在失败项 |
| REVIEW-COMPONENT-REUSE | 组件复用风险 | CI | 否 | 检测到重复实现组件风险 |
| REVIEW-LARGE-FILE | 大文件检查 | CI | 否 | 检测到超过 100KB 的文件 |
| REVIEW-SECURITY | 安全扫描 | CI | 否 | 检测到安全漏洞 |

## 4. 规则配置示例

```yaml
# .harness/rules.yaml
pr_gates:
  - id: GATE-LINT-FAILED
    name: lint 未通过
    command: npm run lint
    blocking: true
    
  - id: GATE-TYPE-FAILED
    name: typecheck 未通过
    command: npm run type-check
    blocking: true
    
  - id: GATE-TEST-FAILED
    name: unit test 未通过
    command: npm run test:unit
    blocking: true
    
review_triggers:
  - id: REVIEW-AISPEC-VERIFY-FAILED
    name: ai-spec 历史验证未通过
    check: ai-spec-verify
    blocking: false
```

## 5. 执行顺序

```
1. pre-commit hook (本地)
   ├── GATE-FORMAT-FAILED
   ├── GATE-LINT-FAILED
   ├── GATE-TYPE-FAILED
   └── GATE-TEST-FAILED

2. CI Pipeline (远程)
   ├── GATE-TEST-E2E-FAILED
   ├── GATE-BROWSER-VERIFY-FAILED
   ├── REVIEW-AISPEC-VERIFY-FAILED
   ├── REVIEW-COMPONENT-REUSE
   ├── REVIEW-SECURITY
   └── REVIEW-LARGE-FILE
```

## 6. 规则命中处理

### 6.1 GATE-XXX 失败

```
┌─────────────────────────────────────────────┐
│  ❌ PR Blocked                              │
│                                             │
│  规则: GATE-LINT-FAILED                     │
│  详情: src/utils/helper.ts - no-unused-vars │
│                                             │
│  [查看修复建议] [跳过检查]                   │
└─────────────────────────────────────────────┘
```

### 6.2 REVIEW-XXX 警告

```
┌─────────────────────────────────────────────┐
⚠️  Code Review Warning                        │
                                             │
│  规则: REVIEW-COMPONENT-REUSE               │
│  详情: 建议复用 SearchPanel 组件             │
│  位置: src/components/UserSearch.tsx         │
└─────────────────────────────────────────────┘
```

## 7. 自定义规则

用户可以根据项目需求自定义规则：

```yaml
# .harness/rules.custom.yaml
custom_gates:
  - id: CUSTOM-001
    name: 自定义规则
    command: npm run custom-check
    blocking: true
    severity: error
```

---

最后更新: 2026-04-16
