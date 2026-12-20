# Skills

两套可以独立使用的 Agent Skills。想把一个问题弄懂，用 [`understand`](understand/SKILL.md)。想把内容整理成便于查阅、评审或更新的文档，用 [`visual-doc`](visual-doc/SKILL.md)。

| 你想做什么 | 调用示例 |
| --- | --- |
| 解释原理，改变条件看结果 | `$understand 为什么窗口一直在办，队伍却越来越长？让我调一下每分钟能放行的人数。` |
| 审阅已有文档 | `$visual-doc 检查这份技术方案，指出证据不足和还没决定的地方。` |
| 从零写一份图解教程 | `$understand $visual-doc 从零讲清排队与拥堵，整理成一份带交互示例的本地 HTML 手册。` |

组合使用时，`understand` 选出关键前提、例子和反例，`visual-doc` 负责组织、呈现和检查。最终交付一份文档。

## 安装与更新

在 Magpie 的资源库中添加本仓库的 GitHub 地址，勾选需要的技能。要持续接收更新，请使用远程仓库作为安装来源，在仓库里维护文件。自动更新开启时，Magpie 会跳过安装后在本机改动过的技能。

也可以把所需技能的完整目录放到支持 Agent Skills 的客户端中。保留 `SKILL.md` 旁边的资源文件。两个目录都可单独使用。

## 试一试

下载仓库后，直接用浏览器打开以下文件，无需服务器。

- [排队，究竟在排什么？](understand/assets/queue.html)　改变站位、检票速度和入场规则，分别观察概念边界、人数变化和公平取舍。
- [图解文档组件](visual-doc/assets/style-kit.html)　查看图示、交互例子、证据对照、决策清单和页内跳转。

制作 HTML 时可选用 [页面检查脚本](visual-doc/assets/check-page.cjs)。运行它需要 Node.js、Playwright 和 Chromium，具体命令见 [检查与交付](visual-doc/SKILL.md#检查与交付)。
