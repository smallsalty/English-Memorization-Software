# English Memorization MVP

基于 `Next.js 15 + TypeScript + Tailwind + Zustand` 的英语单词背诵 Web 应用 MVP。

核心功能：
- 词书选择（初中/高中/四级/六级/考研/托福/SAT）
- 邮箱注册登录（邮箱+密码）
- 20词大组 + 5词活动池滚动补位
- 三轮记忆机制（选择题 -> 认识/不认识 -> 无提示认识/不认识）
- 完成三轮后进入拼写复习（错误回队尾）
- 生词本（新增/删除/从生词本复习）
- localStorage 持久化学习现场

## 数据来源

词库来源：`KyleBing/english-vocabulary`

本项目优先使用 `json_original/json-full` 数据，按词书映射到以下文件：
- 初中：`WaiYanSheChuZhong_1.json`
- 高中：`BeiShiGaoZhong_1.json`
- 四级：`CET4luan_1.json`
- 六级：`CET6luan_1.json`
- 考研：`KaoYanluan_1.json`
- 托福：`TOEFL_3.json`
- SAT：`SAT_3.json`

使用统一适配层将原始结构转换为内部结构：`word / translations / phrases / sentences / phonetic`，缺失字段时优雅降级。
运行时默认读取本地词库：`data/vocab/*.json`，不依赖在线拉取。
如需更新本地词库可执行：

```bash
npm run vocab:build
```

## 启动方式

```bash
npm install
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)

首次启动时会自动初始化 SQLite 用户表（`prisma/dev.db`），可直接注册登录。

## 测试与规范

```bash
npm run test
npm run lint
```

## 架构分层

- `lib/data`：词库加载与适配
- `lib/domain`：学习状态机、调度器、拼写队列、提示规则
- `lib/storage`：本地持久化仓储接口与实现
- `lib/stores`：Zustand 应用状态
- `lib/future`：用户系统/云同步接口预留
- `app` + `components`：页面与 UI 组件

## 关键规则实现说明

1. 活动池固定最多 5 词，只有第三遍通过才移出并立即补位。  
2. 调度器按活动池固定相对顺序轮转，词可以处于不同轮次；三遍通过后移出并队尾补位。  
3. 第一遍选择题干扰项基于单词相似度（编辑距离 + 前缀相似 + 长度差）生成。  
4. 第二遍展示例句优先，其次词组，再次弱提示（仅音标，不展示释义）。  
5. 拼写错误单词立即放回队尾，直到全部拼写正确才完成本大组。  

## 后续扩展建议

1. 接入 NextAuth + Prisma + PostgreSQL，将 `study progress` 和 `notebook` 从 localStorage 迁移到用户维度云端存储。  
2. 增加 RBAC（管理员/普通用户），管理员可管理词书映射、词库版本与发布策略。  
3. 做双向同步策略（客户端缓存 + 服务端版本号冲突合并），支持多端断点续学。  
4. 增加学习统计看板（遗忘曲线、轮次通过率、拼写错误热词、学习时长分布）。  
5. 引入 AI 能力：自动生成例句、动态出题难度、自适应干扰项与个性化复习计划。  
