## 本轮问题

- [x] 首轮 expert-execution 回执字段不完整，协议未自动推进（已补全字段后重试）

## 修正动作

- [x] 按 execution_contract 补全回执中的 dispatch_id、verification、artifacts 等必填项并重新 advance

## 残留风险

- [x] 手动浏览器冒烟仍建议由使用者点验；错误色为固定色值，若强依赖暗色对比度可再调优

## 下轮提醒

- [ ] 若接入真实登录接口，应新增请求层与错误码约定，并替换 mock
