# Design 模板

## 1. 设计概述

**Feature Key:** `{{featureKey}}`

## 2. 技术方案

### 2.1 架构设计

```
{{architectureDiagram}}
```

### 2.2 数据模型

```typescript
{{dataModel}}
```

## 3. 接口设计

### 3.1 API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| {{method1}} | {{path1}} | {{desc1}} |

### 3.2 接口详情

#### {{endpoint1}}

**请求:**
```json
{{requestBody}}
```

**响应:**
```json
{{responseBody}}
```

## 4. 组件设计

### 4.1 组件列表

| 组件名 | 用途 | 复用组件 |
|--------|------|----------|
| {{comp1}} | {{use1}} | {{reuse1}} |

### 4.2 组件复用策略

- 推荐复用组件: {{recommendedComponents}}
- 页面实际组合方式: {{actualComponents}}
- 不允许重复实现的能力: {{forbiddenCapabilities}}
- 组件库缺口: {{gaps}}

## 5. 页面设计

### 5.1 页面结构

{{pageStructure}}

### 5.2 交互流程

{{interactionFlow}}

## 6. 测试策略

- 单元测试: {{unitTests}}
- E2E 测试: {{e2eTests}}
- 浏览器验证: {{browserVerify}}
