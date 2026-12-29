# RSSHub 开发指引

本分支只维护[个人 PR 自查清单](rsshub-pr-checklist.md)。开发路由时以当前代码分支的 AGENTS.md、贡献指南和 PR 模板为准。清单记录过往经验，CI 规则可能已更新。

## 在 Amp 或 Codex 中读取

在云端项目指令中加入下面这段话，确保环境允许访问此 Fork。其他分支不会自动加载这里的文件。

> 开发 RSSHub 路由或准备 PR 前，先阅读当前代码分支的 AGENTS.md。确认 origin 指向 zhangsan-xyz/RSSHub 后，在仓库根目录执行以下命令并阅读输出。若拉取失败，请说明原因。

```sh
git fetch --no-tags origin refs/heads/dev-docs:refs/remotes/origin/dev-docs &&
git show origin/dev-docs:.agents/rsshub-pr-checklist.md
```

## 分支管理

- 功能和修复分支从与上游同步的 master 创建。不要把 dev-docs 合并到代码分支。
- 提交 PR 前用 `git diff --name-status upstream/master...HEAD` 核对文件范围（需先获取上游 master）。
- 更新清单时单独编辑 dev-docs 上的文件。公开内容请去除个人信息与凭据。
