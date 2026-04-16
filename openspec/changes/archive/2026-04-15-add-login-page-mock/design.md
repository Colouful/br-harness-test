## 方案概览

单页 `LoginView`：居中卡片布局，含标题、账号、密码、主按钮与辅助文案；提交时调用本地 `mockLogin(credentials)`，根据结果展示成功提示或内联错误。不引入 Pinia，除非仓库已有全局用户状态（当前 repo-map 未检测到 store 目录，优先组件内状态）。

## 仓库对齐

| 项 | 落点 |
|----|------|
| 页面 | `src/views/LoginView.vue`（新建） |
| 路由 | `src/router/index.ts` 增加 `/login`，可懒加载 |
| Mock | 同视图内 `src/views/login.mock.ts` 或 composable `useMockAuth.ts`（二选一，保持改动集中） |
| 样式 | 全局样式或 SFC `<style scoped>`；若项目后续有 `style_entry` 再迁入变量 |

## 关键决策

- **mock-first**：不等待 `src/api`；避免为微型任务新建整套请求层。
- **路由可直达**：便于演示与书签；首页可加「去登录」链接（可选，以 tasks 为准）。
- **可访问性**：表单控件带 `label`、按钮有可用 `disabled`/`aria-busy` 语义（实现侧落实）。

## 数据与接口变更

无真实 HTTP 契约。Mock 返回形如 `{ ok: boolean; message?: string }` 或等价结构，供 UI 分支使用。

## 验证说明

- 手动：打开 `/login`，错误账号失败、演示账号成功（具体常量写在实现中）。
- 无需 E2E 门禁（micro）；若仓库已有 Vitest，可为 mock 函数补最小单元测试（可选）。
