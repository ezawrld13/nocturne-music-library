# NOCTURNE — 私人音乐推荐库

一个以个人评分为核心的轻量音乐档案与推荐网站。它不会假装替代流媒体平台，而是把你主动留下的喜好转化为下一轮更贴近品味的推荐。

## 作业亮点

- **显式反馈推荐**：用户可为每首推荐打 1–10 分；评分会即时影响之后的推荐排序。
- **可解释推荐**：每张推荐卡会展示它与当前偏好的相似原因。
- **筛选机制**：支持按情绪、年代、能量、语言和已评分状态组合筛选。
- **AI 可接入点**：`musicData` 中的 tags 可由大模型从乐评、歌曲简介或用户笔记提取为结构化标签，再进入推荐算法。
- **原创交互与视觉**：暖灰、墨黑与酸性黄构成编辑式极简界面；实现参考“私人音乐库”的产品思路，而非复用任何第三方项目代码。

## 运行方式

这是一个零依赖静态网站。直接双击打开 `index.html`，或用任意静态服务器在项目根目录启动即可。

## 发布到 GitHub Pages

1. 在 GitHub 创建一个空仓库，例如 `nocturne-music-library`。
2. 在本地项目目录运行：

   ```bash
   git init
   git add .
   git commit -m "Initial release: Nocturne music library"
   git branch -M main
   git remote add origin https://github.com/你的用户名/nocturne-music-library.git
   git push -u origin main
   ```

3. 打开仓库 **Settings → Pages**，选择 **Deploy from a branch**，分支选择 `main` 和 `/ (root)`。
4. 等待片刻，GitHub 会给出公开网址。

## 推荐算法（第一版）

每首歌包含情绪、流派、年代、能量、语言等特征。系统从评分不低于 7 分的歌曲中计算用户偏好画像；候选歌曲与画像的匹配得分由特征重合、能量接近度、年代接近度，以及探索性加分组成。评分保存在浏览器本地，刷新页面后仍会保留。

## 后续可以加的功能

- 接入 Supabase，实现跨设备登录与云端评分。
- 用 OpenAI API 将音乐文本自动转换为 tags / mood / energy。
- 接入 MusicBrainz 或 Spotify 的元数据与试听链接（须遵守平台 API 与版权规则）。
- 将本地相似度算法替换为 embedding 向量检索。

