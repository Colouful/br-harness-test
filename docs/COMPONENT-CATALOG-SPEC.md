# 组件库 Catalog 规范

## 1. 文档目的

本文档用于定义 Harness V1 中自研组件库的结构化索引规范，使 Agent、控制面、验证脚本能够读取组件能力并用于：

- 设计阶段组件映射
- 编码阶段优先复用
- 验证阶段检测重复实现风险
- Feature 详情页展示组件复用策略

## 2. Catalog 不是组件文档站替代品

Catalog 是一份 **可被程序读取的组件能力索引**。它解决的问题是：

- 当前项目可用哪些组件
- 各组件适合什么场景
- 哪些组件属于优先推荐
- 哪些能力禁止重复实现
- 哪些页面已有示例
- 哪些组件存在已知限制

## 3. 目录结构

```text
component-catalog/
├── manifest.json           # Catalog 元信息
└── components/             # 组件索引
    ├── Button.json
    ├── Form.json
    ├── Table.json
    ├── Modal.json
    ├── SearchPanel.json
    └── DateRangePicker.json
```

## 4. manifest.json 格式

```json
{
  "catalogVersion": "1.0.0",
  "libraryName": "公司自研组件库",
  "libraryPackage": "@company/ui",
  "projectType": "frontend-admin",
  "generatedAt": "2026-04-16T21:00:00+08:00",
  "defaultPriorityPolicy": "reuse_first",
  "componentCount": 24,
  "recommendedCoreComponents": [
    "Button",
    "Form",
    "Table",
    "Modal",
    "SearchPanel"
  ]
}
```

字段说明：

| 字段 | 类型 | 说明 |
|------|------|------|
| catalogVersion | string | Catalog 版本号 |
| libraryName | string | 组件库名称 |
| libraryPackage | string | npm 包名 |
| projectType | string | 项目类型 |
| generatedAt | string | 生成时间 |
| defaultPriorityPolicy | string | 默认优先级策略 |
| componentCount | number | 组件数量 |
| recommendedCoreComponents | string[] | 核心推荐组件 |

## 5. 组件索引格式

```json
{
  "name": "SearchPanel",
  "packageName": "@company/ui",
  "importName": "SearchPanel",
  "category": "search",
  "priority": "high",
  "recommended": true,
  "highReuse": true,
  "allowCustomStyle": false,
  "scenes": [
    "中台列表页查询区",
    "筛选条件收纳",
    "表单型快速搜索"
  ],
  "propsSummary": [
    {
      "name": "fields",
      "type": "SearchField[]",
      "required": true,
      "description": "查询字段定义"
    },
    {
      "name": "layout",
      "type": "'horizontal' | 'vertical'",
      "required": false,
      "default": "horizontal",
      "description": "布局方向"
    }
  ],
  "examples": [
    {
      "path": "/examples/search-panel-basic",
      "description": "基础用法"
    },
    {
      "path": "/examples/search-panel-advanced",
      "description": "高级用法"
    }
  ],
  "limitations": [
    "不支持级联选择",
    "不支持自定义校验规则"
  ]
}
```

字段说明：

| 字段 | 类型 | 说明 |
|------|------|------|
| name | string | 组件名称 |
| packageName | string | npm 包名 |
| importName | string | 导入名称 |
| category | string | 分类 |
| priority | string | 优先级 (high/medium/low) |
| recommended | boolean | 是否推荐 |
| highReuse | boolean | 是否高频复用 |
| allowCustomStyle | boolean | 是否允许自定义样式 |
| scenes | string[] | 适用场景 |
| propsSummary | object[] | 属性概要 |
| examples | object[] | 示例路径 |
| limitations | string[] | 已知限制 |

## 6. 优先级策略

### 6.1 reuse_first (优先复用)

- 新功能必须先从 Catalog 中查找可复用组件
- 组合现有组件可以完成时，禁止创建新组件
- 组件库无法满足时，才允许业务层封装

### 6.2 component_first (组件优先)

- 优先使用组件库原生组件
- 业务层封装作为补充

## 7. 组件分类

| 分类 | 说明 | 示例组件 |
|------|------|----------|
| basic | 基础组件 | Button, Icon, Input |
| form | 表单组件 | Form, Select, DatePicker |
| data | 数据展示 | Table, Tree, List |
| feedback | 反馈组件 | Modal, Message, Loading |
| navigation | 导航组件 | Menu, Tabs, Breadcrumb |
| search | 搜索组件 | SearchPanel, Filter |

## 8. 验证规则

### 8.1 重复实现检测

```typescript
interface ComponentReusePlan {
  featureId: string;
  enabled: boolean;
  recommendedComponents: string[];  // 推荐使用的组件
  actualComponents: string[];        // 实际使用的组件
  missingCapabilities: string[];     // 组件库缺口
  duplicateImplementationRisk: boolean;  // 是否存在重复实现风险
  riskReason: string;                // 风险原因
}
```

### 8.2 检测逻辑

```
1. 读取组件 Catalog
2. 分析页面/组件依赖
3. 对比 recommended vs actual
4. 输出复用建议和风险
```

---

最后更新: 2026-04-16
