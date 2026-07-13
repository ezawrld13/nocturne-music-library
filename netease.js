export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).json({error:'POST required'});const {playlistUrl}=req.body||{};
 if(!/^https:\/\/(music\.163\.com|y\.music\.163\.com)\//.test(playlistUrl||''))return res.status(400).json({error:'请输入有效的网易云公开歌单链接。'});
 if(!process.env.NETEASE_OFFICIAL_GATEWAY_URL)return res.status(501).json({error:'网易云正式导入网关尚未配置。请导出歌单 JSON/CSV 后导入；不要提供账号密码或 Cookie。'});
 const up=await fetch(process.env.NETEASE_OFFICIAL_GATEWAY_URL,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${process.env.NETEASE_OFFICIAL_GATEWAY_TOKEN}`},body:JSON.stringify({playlistUrl})});return res.status(up.ok?200:502).json(await up.json());
}
