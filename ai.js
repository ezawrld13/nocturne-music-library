export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).json({error:'POST required'});
 if(!process.env.DEEPSEEK_API_KEY)return res.status(503).json({error:'AI service is not configured.'});
 const {action,library=[],prompt=''}=req.body||{};
 const tasks={taste_memory:'根据用户曲库、评分与标签，生成 3 条简短可编辑的品味记忆。',functional_playlist:`基于用户曲库生成一份功能性歌单方案。用户需求：${prompt}`,review_outline:`根据用户曲库与个人点评，生成可编辑的乐评大纲。主题：${prompt}`};
 if(!tasks[action])return res.status(400).json({error:'Unknown action.'});
 try{const up=await fetch('https://api.deepseek.com/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${process.env.DEEPSEEK_API_KEY}`},body:JSON.stringify({model:'deepseek-chat',temperature:.65,response_format:{type:'json_object'},messages:[{role:'system',content:'你是私人音乐知识库助手。只能依据用户提供的数据；不编造歌曲事实。以 JSON 返回 {title,summary,items}。'},{role:'user',content:`${tasks[action]}\n曲库数据：${JSON.stringify(library).slice(0,18000)}`} ]})});if(!up.ok)return res.status(502).json({error:'DeepSeek request failed.'});const data=await up.json();return res.status(200).json({result:JSON.parse(data.choices?.[0]?.message?.content||'{}')});}catch{return res.status(502).json({error:'AI service is temporarily unavailable.'});}
}
