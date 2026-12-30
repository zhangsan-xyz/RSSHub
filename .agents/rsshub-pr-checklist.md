# RSSHub PR 提交与代码规范自查清单（Checklist）

> [!NOTE]
> 本文档基于 `DIYgod/RSSHub` 仓库实战经验总结，汇总了账号安全/防封禁、CI 自动化机器人校验硬性要求、CodeQL/CodeFactor 静态分析规则以及核心路由代码规范，供后续功能路由（如经济日报 `ce`、求是网 `qstheory` 等）PR 提交前逐项核对复用。

---

## 官方规范文档索引（Official Documentation URLs）

项目官方与 CI 自动化脚本所依赖的核心规范文档地址如下，开发与提 PR 时务必对照查阅：

### 1. PR 流程与提交指南
* **提交新路由指引**：
  - 中文文档：[https://docs.rsshub.app/zh/joinus/new-rss/submit-route](https://docs.rsshub.app/zh/joinus/new-rss/submit-route)
  - 英文文档：[https://docs.rsshub.app/joinus/new-rss/submit-route](https://docs.rsshub.app/joinus/new-rss/submit-route)
* **参与我们（Join Us 总入口）**：
  - [https://docs.rsshub.app/joinus/](https://docs.rsshub.app/joinus/)

### 2. 路由开发与数据处理规范
* **路由脚本标准（Script Standard）**：
  - 中文规范：[https://docs.rsshub.app/zh/joinus/advanced/script-standard](https://docs.rsshub.app/zh/joinus/advanced/script-standard)
  - 英文规范：[https://docs.rsshub.app/joinus/advanced/script-standard](https://docs.rsshub.app/joinus/advanced/script-standard)
* **日期与时区处理规范（Date and Time）**：
  - 日期解析指南：[https://docs.rsshub.app/zh/joinus/advanced/pub-date](https://docs.rsshub.app/zh/joinus/advanced/pub-date)
  - 无发布时间处理原则（严禁使用 `new Date()` 填充伪造日期）：[https://docs.rsshub.app/joinus/advanced/pub-date#no-date](https://docs.rsshub.app/joinus/advanced/pub-date#no-date)
* **缓存使用规范（Use Cache）**：
  - 循环抓取详情必须使用 `cache.tryGet()`：[https://docs.rsshub.app/joinus/advanced/use-cache](https://docs.rsshub.app/joinus/advanced/use-cache)
* **通用参数与过滤规范（Parameters）**：
  - 通用参数说明：[https://docs.rsshub.app/guide/parameters](https://docs.rsshub.app/guide/parameters)
  - 条目数量限制规范（使用内置 `limit`）：[https://docs.rsshub.app/guide/parameters#limit-entries](https://docs.rsshub.app/guide/parameters#limit-entries)

### 3. 代码类型与内部实现定义
* **合法 Item 与 Route 属性类型定义**：
  - [https://github.com/DIYgod/RSSHub/blob/master/lib/types.ts](https://github.com/DIYgod/RSSHub/blob/master/lib/types.ts)（仅允许使用此处定义的属性）
* **参数中间件与防绕过拦截检查**：
  - [https://github.com/DIYgod/RSSHub/blob/master/lib/middleware/parameter.ts](https://github.com/DIYgod/RSSHub/blob/master/lib/middleware/parameter.ts)（严禁返回空数组绕过空检查）

### 4. 社区公约与防封禁准则
* **Contributor Covenant 3.0 行为准则**：
  - [https://www.contributor-covenant.org/version/3/0/](https://www.contributor-covenant.org/version/3/0/)（严禁 Misleading identity / 冒用/虚构维护者身份）

### 5. 项目核心 Markdown 文档（项目相对路径与职责）
* [**`AGENTS.md`**](https://github.com/DIYgod/RSSHub/blob/master/AGENTS.md)：
  - **核心职责**：项目 Review guidelines 总纲。文档会随上游持续更新，开发与复核时必须以该文件的实时最新内容为准，全量对照其所列的全部规范要求（涵盖路由命名规范、单分类限制、严禁手动裁剪标题、防伪造日期、缓存使用、Code Review 闭环与禁止编写路由测试等），严禁依赖固定条目数记忆。
* [**`CONTRIBUTING.md`**](https://github.com/DIYgod/RSSHub/blob/master/CONTRIBUTING.md)：
  - **核心职责**：贡献指南与最新脚手架工具（`pnpm new:route`）、每主机外发请求限流配置（`REQUEST_RATE_LIMITS`）以及私有独立路由挂载机制（`USER_ROUTES_PATH`）。
* [**`CODE_OF_CONDUCT.md`**](https://github.com/DIYgod/RSSHub/blob/master/CODE_OF_CONDUCT.md)：
  - **核心职责**：社区行为准则（基于 Contributor Covenant 3.0），重点定义了身份伪造（Misleading identity）红线与阶梯式处罚规则。
* [**`README.md`**](https://github.com/DIYgod/RSSHub/blob/master/README.md)：
  - **核心职责**：项目官方介绍、功能特性、自建部署指南以及核心生态导航。
* [**`SECURITY.md`**](https://github.com/DIYgod/RSSHub/blob/master/SECURITY.md)：
  - **核心职责**：安全策略与漏洞披露渠道（Security Advisories 与联系邮箱）。
* [**`.github/PULL_REQUEST_TEMPLATE.md`**](https://github.com/DIYgod/RSSHub/blob/master/.github/PULL_REQUEST_TEMPLATE.md)：
  - **核心职责**：官方 PR 必须严格遵照的四段式模板（CI 机器人 `identify.mjs` 强制 AST 解析校验）。
* [**`.github/prompts/pr_review_rules.md`**](https://github.com/DIYgod/RSSHub/blob/master/.github/prompts/pr_review_rules.md)：
  - **核心职责**：上游官方自动审查机器人（Codex / Claude Code PR Review）运行时挂载的全部审查规则提示词。提交前必须动态对齐该文件中的全部当前规则。

---

## 阶段一：账号身份与隐私安全规范（防封禁基准）

> [!CAUTION]
> **切勿触碰 Misleading Identity 红线**：上游在 `CODE_OF_CONDUCT.md` 与 `CONTRIBUTING.md` 中严格禁止伪造维护者身份。

- [ ] **1. Maintainer 真实性**
  - `maintainers` 字段中填写的 GitHub 用户名必须是真实存在且有效的账号。
  - 严禁留空、严禁使用虚拟名称或他人未授权账号。
- [ ] **2. Git Commit 作者与 GitHub 提交身份统一**
  - Git Commit 的 Author 与 Committer 必须与提交 PR 的 GitHub 账号一致。
  - 邮箱使用 GitHub 官方分配的隐私邮箱。
  - 提交前检查：`git log -1 --format="%an <%ae> | %cn <%ce>"`。
- [ ] **3. 提 PR 环境隔离确认**
  - 若本机 CLI（`gh`）登录了其他账号，**切勿使用 `gh pr create`**。
  - 推荐直接在浏览器中使用 目标账号 登录并访问 GitHub Compare 页面发起 PR。

---

## 阶段二：PR 模板与 CI 机器人防关闭清单

> [!IMPORTANT]
> 上游 CI 脚本 `scripts/workflow/test-route/identify.mjs` 使用 AST 严格校验 PR 描述。**任何格式缺漏都会导致机器人直接自动 Close 该 PR 并打上 `auto: route no found` 标签。**

- [ ] **1. 保留全部 4 个二级标题（文字必须一字不差）**
  - `## Involved Issue / 该 PR 相关 Issue`
  - `## Example for the Proposed Route(s) / 路由地址示例`
  - `## New RSS Route Checklist / 新 RSS 路由检查表`
  - `## Note / 说明`
- [ ] **2. 路由示例区域（`routes` 代码块）格式严格合规**
  - 必须使用 `` ```routes `` 标记的代码块包裹。
  - 必须以 `/` 开头（例如 `/gmrb/paper`）。
  - **严禁包含路径参数占位符**（例如写 `/gmrb/paper/:page` 会触发报错，必须填**真实完整路径**如 `/gmrb/paper/01`）。
- [ ] **3. Checklist 复选框数量不少于 5 个**
  - 必须完整保留原模板中的 checkbox 项（CI 校验 `checkboxCount >= 5`）。

````markdown
<!-- 标准 PR 正文参考模板 -->
## Involved Issue / 该 PR 相关 Issue

Close #

## Example for the Proposed Route(s) / 路由地址示例

```routes
/<namespace>/<route>
/<namespace>/<route>/<sample_param>
```

## New RSS Route Checklist / 新 RSS 路由检查表

- [x] New Route / 新的路由
    - [x] Follows [Script Standard](https://docs.rsshub.app/joinus/advanced/script-standard) / 跟随 [路由规范](https://docs.rsshub.app/zh/joinus/advanced/script-standard)
- [ ] Anti-bot or rate limit / 反爬/频率限制
    - [ ] If yes, do your code reflect this sign? / 如果有, 是否有对应的措施?
- [x] [Date and time](https://docs.rsshub.app/joinus/advanced/pub-date) / [日期和时间](https://docs.rsshub.app/zh/joinus/advanced/pub-date)
    - [x] Parsed / 可以解析
    - [x] Correct time zone / 时区正确
- [ ] New package added / 添加了新的包
- [ ] `Puppeteer`

## Note / 说明
...
````

---

## 阶段三：静态安全与代码质量（CodeQL & CodeFactor）

- [ ] **1. 严禁使用正则剥离 HTML 标签（CodeQL CWE-116 拦截）**
  - ❌ **高危写法**：`.replaceAll(/<[^>]+>/g, '')` 或 `.replace(/<[^>]+>/g, '')`。CodeQL 规则 `js/incomplete-sanitization` 会直接报高危阻断。
  - ✅ **正确写法**：
    - 若标签内本就是纯文本（如方正系统的 `<author>`、`<date>`）：使用非 `<` 匹配，如 `data.match(/<author>([^<]*)<\/author>/)?.[1]?.trim()`。
    - 若需要提取 HTML 节点的纯文本：使用 Cheerio 的 `$el.text().trim()` 或 `load(content).text().replaceAll(/\s+/g, '')`。
- [ ] **2. 跨版连载文章去重标准范式（DOM 纯文本签名 vs 正则 vs 前缀截断）**
  - ❌ **前缀截断碰撞陷阱**：严禁采用固定前缀字符截断（如 `${title}:::${content.slice(0, 200)}`）作为去重签名。新闻 CMS 在文章开头常统一渲染相同的富文本 wrapper（如 `<div class="ueditor...">`），截断极易导致同版面内不同的短文在前 200 字符完全一致而被误杀。
  - ❌ **直接比对原始 HTML 的脆弱性**：转版文章在内版常被编辑微调内联样式、空格或换行，直接比对包含 HTML 的字符串会导致去重失败。
  - ✅ **标准健壮写法（DOM 纯文本全文签名）**：
    ```ts
    // Compare full text to ignore markup differences.
    const buildArticleSignature = (title: string, content?: string): string | undefined => {
        if (!title || !content) {
            return undefined;
        }
        const text = load(content).text().replaceAll(/\s+/g, '');
        return text ? `${title}:::${text}` : undefined;
    };
    ```
- [ ] **3. 多媒体新闻（图片、组图）免签名去重保护**
  - 💡 **原则**：数字报纸中，`xy.type === '图片'` 或纯图片新闻具有独立的摄影和新闻价值，即使版面内多张独立照片使用了相同的配文，也严禁因正文/配文相同而执行签名去重；只保留原生 `id` 校验，确保每张照片条目完整输出：
    ```ts
    const isGenericOrMedia = xy.type === '图片' || /^(?:图片|短讯|快讯|广告)$/.test(xy.title?.trim() ?? '');
    const signature = isGenericOrMedia ? undefined : buildArticleSignature(title, xy.content);
    ```
- [ ] **4. 禁止对同一内容重复调用 Cheerio `load()`（AGENTS.md Rule 12）**
  - 不得在提取局部内容时反复 `load(subHtml)`，应尽量复用初始生成的 `$` 根对象。
- [ ] **5. 降低主 Handler 圈复杂度（CodeFactor Complexity 拦截）**
  - CodeFactor 会检测函数的圈复杂度（Cyclomatic Complexity），单函数分支/循环过多（>10~15）会被报 `Complex Method`。
  - ✅ **重构模式（Move Functions Up）**：
    - 将页面布局列表解析抽离为独立的顶层函数（如 `getEditionLayout`）。
    - 将版面文章抓取与去重抽离为独立的顶层函数（如 `parseArticlesFromPages`）。
    - 将条目对象具体转换组装抽离为纯函数（如 `formatArticleItem`）。
    - 将 Feed 元数据或日期解析抽离为函数（如 `resolveFeedMetadata`）。
    - 让 `handler(ctx)` 只保留核心流程调度（复杂度控制在 5 以内）。
- [ ] **6. 优先早返回（Early Return / Early Continue）**
  - 避免深层嵌套 `if`，多使用 `if (seen.has(x)) continue;`。

---

## 阶段四：RSSHub 路由元数据与逻辑规范（AGENTS.md 准则）

- [ ] **1. 命名空间（`namespace.ts`）**
  - `url` 字段不得带 `https://` 或 `http://` 协议前缀（Rule 5）。
  - `categories` 数组必须且**只能声明一个分类**（Rule 6）。
- [ ] **2. 路由配置（`paper.ts`）**
  - `name`：**不要重复命名空间**（如命名空间是“光明日报”，route name 写作“电子版”，而非“光明日报电子版”）（Rule 2）。
  - `example`：必须以 `/` 开头，且为可直接请求的完整示例（Rule 1）。
  - `radar[].source`：不能包含 `https://` 协议前缀（Rule 3）。
  - `features`：准确标记，未使用 Playwright 时必须为 `requirePuppeteer: false`（Rule 8）。
  - **访问限制**：同一网址本地可读、GitHub Actions 却收到源站 `403` 时，对照请求和日志，排除链接或请求配置错误。若确认存在访问限制，考虑为受影响的路由声明 `features.antiCrawler: true`，并在 PR 中说明实测差异。该标记只提示风险，不能解决 `403`；不要仅凭状态码推断封禁原因。
- [ ] **3. 数据处理与性能**
  - **严禁手动裁剪标题与内容（No Title Trimming / AGENTS.md Rule 22 & pr_review_rules.md Rule 16）**：
    - 🚨 **核心红线**：严禁对提取的 `title`、`subtitle`、`headline` 等标题字段或 `description` 正文手动调用 `.trim()`、`.replaceAll(/\s+/g, ' ')` 或截断处理。
    - **架构底层原因**：RSSHub 核心中间件（`lib/middleware/template.tsx`）会在输出渲染前统一调用 `collapseWhitespace` 完成多余空白合并、首尾空格剥离与超长截断。路由层手动调用会导致逻辑重复并破坏核心处理一致性。
    - ✅ **正确做法**：提取的字符串原样保留；非空/存在性判定一律使用 `/\S/.test(str)`，避免依赖 `.trim()`。
  - **详情页必须使用 `cache.tryGet()`（Rule 17）**：循环发起的详情页抓取必须接入缓存。
  - **多路由共享 URL 缓存隔离（Cache Key Collision Avoidance）**：
    - ⚠️ **痛点**：若同一命名空间下多个路由（例如 `index.ts` 新闻栏目与 `magazine.ts` 杂志读刊）共享相同的文章详情页，且各自对条目字段（如标题深度、作者解析）需求不同，直接用 `item.link` 作 Key 会互相覆盖污染。
    - ✅ **规范写法**：必须加上命名空间与路由专有前缀，如 `cache.tryGet(`${namespace}:${route}:${item.link}`, ...)`。
  - **关联 DOM 元素严格相对定位（避免全局松散选择器）**：
    - ❌ **松散写法**：分别全局执行 `$('h1')` 和 `$('h2')`，容易误抓页面顶栏或侧边栏的相关推荐标题。
    - ✅ **优雅写法**：基于 DOM 层级或紧邻兄弟关系组合，如：
      ```ts
      const $title = $('.inner > h1').first();
      const title = [$title.text(), $title.next('h2').text()].filter((text) => /\S/.test(text)).join(' ');
      ```
  - **共享 Parser 工具函数显式参数控制（Explicit Behavior Control）**：
    - 当底层 `getItem` 等解析工具被多个路由共享时，对有差异的解析需求（如是否提取文章正文主副标题覆盖原列表标题），提供具有默认值的布尔开关（如 `getItem(item, useArticleTitle = false)`），确保老路由行为不变，新路由按需开启。
  - **函数式链式数据清洗（降低圈复杂度）**：
    - 多节点模式匹配提取（如作者字段）优先使用链式管道：
      ```ts
      const author = $('.appellation')
          .toArray()
          .map((el) => $(el).text().match(/作者[：:]\s*(.+)/)?.[1]?.replaceAll(/\s+/g, ' ')?.trim())
          .find(Boolean);
      ```
    - 避免深层嵌套的 `let author; if ... else if ...`，天然免疫 CodeFactor 圈复杂度警告。
  - 循环发起外部请求必须使用 `pMap` 设置并发度（concurrency 建议 2~5）。
  - **多栏目聚合**：先合并列表、去重，再按排序规则选取候选项，最后请求详情。用 `getRouteLimit(ctx, 30)` 等方式设置合理的默认上限，避免先抓完所有详情再截断。实测冷启动和 `limit` 与过滤参数组合的结果；若候选范围有限，文档应说明范围，并引导只看一个栏目的用户直接订阅该栏目。
  - **严禁捕获并静默吞没详情页抓取异常（Fail Fast 铁律 / 反“静默降级假象”）**：
    - ❌ **严禁反模式**：在 `getArticleDetails` 中写 `try { cache.tryGet(...) } catch { return { title: item.title, link: item.link } }` 将失败的详情请求降级为仅有标题的空正文条目。
    - 💡 **底层原因**：详情请求失败（如 404/500/反爬拦截）必须直接抛出异常中断，以便 PR 自动化路由测试（`identify.mjs`）和上游监控能第一时间暴露破损。静默降级会让 CI 给出虚假绿灯，使残缺 Feed 长期潜伏。
  - **并发抓取 `pMap` 必须保持默认的 `stopOnError: true`（严禁显式配置 `stopOnError: false`）**：
    - ❌ **严禁写法**：`await pMap(items, mapper, { concurrency: 3, stopOnError: false })`。
    - 💡 **底层原因**：`p-map` 在 `stopOnError: false` 下抛出的 `AggregateError` 其 `message` 恒为空字符串 `""`，导致 RSSHub 统一错误日志（`lib/errors/index.tsx`）丢失具体的 HTTP 状态码与请求 URL。保持默认 `stopOnError: true` 能实现首错即断并完整透传原始异常。
  - **文章标题降级优先级遵循领域特征（禁止回退到正文 HTML `<title>`）**：
    - ❌ **严禁写法**：`let title = h1 || $('title').text()`。
    - 💡 **底层原因**：报刊新闻 CMS 的 HTML `<title>` 几乎恒等于站点刊名（如《学习时报》）。若正文标题缺失回退到此处，会导致抓出的文章标题被篡改为报纸名称。标题降级链路必须严格遵循：`正文专用 h1/标题选择器 -> 列表页提取的 article.title -> article.link`。
  - **防御 CMS 空占位节点并推荐使用 `hasText` 类型守卫**：
    - 💡 **推荐模式**：面对新闻 CMS 模板中固定渲染的空占位标签（如 `<h3 class="subtitle"></h3>`），在文件顶部定义通用类型守卫：
      ```ts
      // Empty placeholders like `<h3 class="subtitle"></h3>` should not end up in titles
      const hasText = (text?: string | null): text is string => Boolean(text && /\S/.test(text));
      ```
      既天然符合“严禁对标题手动 trim”的审查红线，又具备 TypeScript 类型收窄能力，替代散落的三元表达式。
  - `description` 仅包含正文（剥离无关排版注释、元数据注释、标题、发布日期）（Rule 18）。
  - `pubDate` 使用 `parseDate` 与 `timezone`，**严禁使用 `new Date()` 填充伪造日期**（Rule 21）。
  - **列表缺少日期**：检查文章 URL 是否包含日期（如 `/tYYYYMMDD_<id>.shtml`）。抽样对照官网明确标注的发布日期，确认可靠后再用它补齐列表日期，以便请求详情前排序和筛选。无法确认时查详情页，仍无可靠日期则留空。
  - `category` 存入标签/分类，不要混入正文。
  - **严禁使用未经校验的死链（Dead Links）作 Feed Image / Fallback（AGENTS.md Rule 47）**：
    - ❌ **臆想式兜底反模式**：习惯性地随手写入 `image: ... ?? 'http://www.site.com/favicon.png'`。很多传统媒体、政企网站改版后，这些根目录静态图标早已 404 或重定向失效。
    - ✅ **合规做法**：若上游数据源（如每期报纸 `paperImg`）已天然具备封面图，直接使用 `page.paperImg || latestPaper.paperImg` 即可；严禁追加未通过 `curl -I` 真实校验的死链兜底。
  - **数字报类路由的自然版序保护（`sortItems: false`）**：
    - 数字报纸在导出发布时，各内版生成的时间戳毫秒值常有无规律的前后偏差。必须在 Feed 返回对象中显式声明 `sortItems: false`，保证条目严格遵循报纸 01 版至 12 版的自然版序排列，不被发布时间的微小毫秒差打乱。
  - **唯一链接与 GUID 防阅读器折叠（AGENTS.md Rule 23）**：
    - 任何由于上游 API 数据残缺导致缺失数字 ID 的文章，严禁直接回退到版面根 URL（`page.webUrl`），必须使用携带版号与序号的唯一锚点格式：`${page.webUrl}#article-${page.paperNumber}-${index + 1}`，防止 RSS 阅读器发生条目冲突与折叠。
  - **禁止路由参数重叠自建分类过滤（严格遵守 AGENTS.md Rule 30）**：
    - 路径参数 `:page?` 或 `:category?` 必须保持语义纯粹（仅匹配可枚举的版号如 `01`、`第1版`），严禁在路径参数中混入栏目名称字符串过滤。对于内容栏目（如“军营观察”、“要闻”），必须在路由描述中指引用户使用 RSSHub 内置的全局参数 `?filter_category=xxx`。
- [ ] **4. 文件与测试管理**
  - **切勿在 `lib/routes/` 目录下编写任何测试文件**（Rule 50）。
  - 不创建多余的 `README.md` 或 `radar.ts`。

---

## 阶段五：本地双重门禁验证（提交前必跑）

在创建新分支并提交代码前，确保在本地通过以下两道防线：

### 门禁 1：自动化工程校验
```bash
# 1. TypeScript 类型校验（0 错误）
pnpm run typecheck

# 2. 路由文件专用 linter 校验（0 警告、0 错误）
pnpm exec oxlint --type-aware lib/routes/<namespace>

# 3. 代码格式校验与自动对齐
pnpm exec oxfmt lib/routes/<namespace> --check
```

### 门禁 2：规范文档动态全量审计与特征扫描
在提交 commit 前，必须使用 `git diff` 针对项目根目录的 [`AGENTS.md`](https://github.com/DIYgod/RSSHub/blob/master/AGENTS.md) 与 [`.github/prompts/pr_review_rules.md`](https://github.com/DIYgod/RSSHub/blob/master/.github/prompts/pr_review_rules.md) 当前最新内容进行逐条自查，并运行以下正则快查命令排查典型高危反模式：

```bash
# 1. 扫描是否有违规的标题 trim 操作（直接拦截）
git diff master -- 'lib/routes/**/*.ts' | grep -E '\b(title|headline|subtitle)\b.*\.trim\('

# 2. 扫描是否有伪造日期（直接拦截）
git diff master -- 'lib/routes/**/*.ts' | grep -E 'pubDate.*new Date\('

# 3. 扫描 categories 是否有多分类（直接拦截）
git diff master -- 'lib/routes/**/*.ts' | grep -E 'categories:\s*\[.*\b,\b.*\]'

# 4. 扫描是否存在抑制异常传播的 stopOnError 配置（直接拦截）
git diff master -- 'lib/routes/**/*.ts' | grep -E 'stopOnError:\s*false'
```
确认无任何违规后，方可创建 Git Commit。

---

## 阶段六：PR 提交后与审查期执行边界（Execution Boundary）

> [!CAUTION]
> **全周期用户授权铁律（Hard Boundary）**：
> **PR 一旦提交发起，后续凡发生 CI 失败、出现 Review 评论（无论是 Codex 等前置审查机器人还是人类维护者）或 PR 被关闭，AI 严禁擅自编写代码修复或自行 push 提交！**
> 必须第一时间向用户如实汇报现状、深入说明失败/评论原因，提出具体的修复方案，**在获得用户的明确确认与授权后，方可执行下一步代码修改与提交**。

### 1. 监控与汇报原则（严禁擅自修复）
- **主动监听**：PR 创建后，AI 负责主动监听 CI 自动化路由测试状态及拉取 PR Review 评论（含 Codex Review 与人类维护者反馈）。
- **遇异常立即阻断并汇报用户**：
  - ❌ **CI 构建/测试失败（如 Route Test failed、Docker build failed、Lint 报错等）**：**严禁自行修改 PR 正文或代码直接推送！** 必须提取 CI 日志中的关键失败原因向用户说明，并给出整改方案等待确认。
  - ❌ **收到 Review 评论（含自动化审查和人工意见）**：**严禁自行静默修改推送！** 向用户原样反馈意见，对照项目规范、源码和实际输出核实问题，提出处理建议，经用户明确同意后再执行。
  - **有依据地保留实现**：若自动化建议会丢失有效内容或不适用，说明依据和取舍。经用户授权后，在原讨论中引用可复核的样例或上游先例，解释保留实现的理由，交由维护者判断。已回复不等于已解决，未经授权不要标记 Resolve。
  - ❌ **PR 被系统机器人或维护者关闭（CLOSED）**：**严禁自行 force-push 或另建新分支重开 PR！** 必须彻查关闭原因并向用户说明，由用户决策后续处理路径。

### 2. 授权后的修复与提交流程（必须经用户明确同意）
- **单提交与分支管理**：
  - 经用户明确授权后，在当前 PR 分支内针对性修复；
  - ⚠️ **重开保护铁律**：若 PR 处于关闭状态，**严禁对原分支执行 force-push**，否则 GitHub API 会报 HTTP 422 校验失败阻断 reopen 导致彻底无法重开。
- **审查闭环核销（AGENTS.md Rule 44: Resolve All Review Comments）**：
  - 修复推送后，持续跟踪直至相关 CI 恢复绿灯且 Review 意见被彻底消除（例如 Codex 给出 👍 且 `has_unresolved_findings: false`）。在未完全消除审查意见前，严禁向用户汇报“任务已完成”。

---

## 阶段七：PR 合并后代码复盘与规范反哺（Post-Merge Review & Reflection）

> [!IMPORTANT]
> **合并完成不等于流程结束**：在上游维护者将 PR 合并（MERGED）到主干之后，必须主动核验合并者在合并前夕或合并时是否对代码进行了额外调整。任何来自维护者的微调都是理解上游深层品味与潜在技术要求的最高价值输入。

### 1. 合并差异检查机制（Merge Diff Inspection）
PR 显示合并后，在同步 upstream/master 时，必须执行差异比对：
```bash
# 检查维护者在合并前或 Squash 时是否追加了额外的改动
git diff <pr_head_commit> upstream/master -- lib/routes/<namespace>/
```

### 2. 差异复盘与经验沉淀流程（Post-Mortem & Rules Update）
若检测到合并者对代码进行了调整或重构，**必须主动进行深度复盘并向用户汇报**：
1. **改动定位与核实**：精确定位维护者修改的具体代码段（如异常传播方式、类型守卫抽象、降级链精简等）；
2. **技术动机与意图剖析**：深入分析维护者修改的根本原因（如是否规避了深层反模式、解决了潜在日志丢失、提升了代码健壮性等）；
3. **经验总结与反哺规则**：评估改动是否属于通用的最佳实践；若具通用价值，必须主动向用户汇报分析结论，并将经验及时固化到本项目规范文档（`rsshub-pr-checklist.md`）中，确保后续路由开发中全量继承。
