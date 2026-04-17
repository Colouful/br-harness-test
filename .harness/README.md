# Mock 数据说明

本目录提供 Routa 控制面首版开发所需的 mock 数据。

包含：
- dashboard.json：Lifecycle Dashboard 页面 mock 数据
- feature-detail.json：Feature Detail 页面 mock 数据
- governance.json：Governance 页面 mock 数据

建议前端首版开发流程：
1. 先使用 mock-data/*.json 起页面骨架
2. 再接 .harness/runtime/features/*.json
3. 最后接入真实仓库脚本输出
