# Verification 模板

## 1. 验证概述

**Feature Key:** `{{featureKey}}`

**验证时间:** {{verifyDate}}

**验证人:** {{verifier}}

## 2. 验证结果

| 阶段 | 状态 | 证据 | 备注 |
|------|------|------|------|
| requirement | ✅/❌ | - | - |
| design | ✅/❌ | - | - |
| implementation | ✅/❌ | - | - |
| local_verify | ✅/❌ | - | - |
| browser_verify | ✅/❌ | - | - |
| merge | ✅/❌ | - | - |
| handoff | ✅/❌ | - | - |

## 3. 本地验证

### 3.1 Lint 检查

```bash
{{lintResult}}
```

### 3.2 Type Check

```bash
{{typecheckResult}}
```

### 3.3 Unit Tests

```bash
{{testResult}}
```

## 4. 浏览器验证

| 测试项 | 状态 | 截图 | 日志 |
|--------|------|------|------|
| {{test1}} | ✅/❌ | - | - |

## 5. PR Gate 检查

| 规则 | 状态 | 详情 |
|------|------|------|
| GATE-LINT | ✅/❌ | - |
| GATE-TYPE | ✅/❌ | - |
| GATE-TEST | ✅/❌ | - |
| GATE-BROWSER | ✅/❌ | - |

## 6. 问题列表

| 问题 | 严重度 | 状态 | 解决方案 |
|------|--------|------|----------|
| {{issue1}} | 高/中/低 | 开放/已解决 | - |

## 7. 验证结论

- [ ] 通过
- [ ] 有条件通过
- [ ] 不通过

**备注:** {{notes}}
