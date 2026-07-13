# NOCTURNE 集成架构

浏览器只保存交互状态与短期缓存；密钥、LLM 调用和第三方曲库访问均经由 Vercel Serverless API。Supabase 负责身份、行级权限、曲库、评分、点评和歌单。音乐服务适配器仅接收用户授权的公开链接或正式 OAuth 授权，返回元数据与获得许可的试听 URL；不抓取音频，不收集 Cookie 或账号密码。

`Web client → Vercel API → DeepSeek / authorised music-provider gateway`
