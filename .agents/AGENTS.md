# RSSHub 开发指引

## Amp / Codex Cloud 项目指令

开发 RSSHub 路由或提交 PR 前，先阅读当前代码分支根目录的 `AGENTS.md`。确认 `origin` 指向 `zhangsan-xyz/RSSHub` 后，在仓库根目录执行以下命令，读取并遵循个人开发规范。每次任务只需加载一次，若拉取失败请说明原因。

```sh
git fetch --no-tags origin refs/heads/dev-docs:refs/remotes/origin/dev-docs &&
git show origin/dev-docs:.agents/AGENTS.md &&
git show origin/dev-docs:.agents/rsshub-pr-checklist.md
```

所有功能和修复分支都从与上游同步的 `master` 创建，禁止将 `dev-docs` 合并到代码分支。

## 使用说明

其他分支不会自动加载本文件。请将上面的项目指令加入 Amp 或 Codex Cloud 的项目配置，并确保环境可以访问此 Fork。

本分支只维护[个人 PR 自查清单](rsshub-pr-checklist.md)。开发路由时以当前代码分支的 AGENTS.md、贡献指南和 PR 模板为准。清单记录过往经验，CI 规则可能已更新。

## 分支管理

- 提交 PR 前用 `git diff --name-status upstream/master...HEAD` 核对文件范围（需先获取上游 master）。
- 更新清单时单独编辑 dev-docs 上的文件。公开内容请去除个人信息与凭据。
