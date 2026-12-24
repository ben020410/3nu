async function probe(url,valid,service) {
 for(let i=0;i<2;i++)try{
  const req=new Request(url)
  const r=await fetch(req)
  if(r.ok&&valid(await r.text()))return
 }catch(err){console.log(new URL(url).pathname,err.name)}
 throw Error('Probe failed: '+new URL(url).pathname)
}
export default {async scheduled(_,env){
 const base='https://3nu.vercel.app',worker='three-nu-campus.ben020410.workers.dev'
 await Promise.all([
 probe(base+'/',s=>s.includes('hosting116.js')),
 probe(base+'/hosting116.js',s=>s.includes(worker+'/multiplayer')),
 probe(base+'/api/public/visitor-count',s=>Number.isInteger(JSON.parse(s).count))
 ])
 const p=await fetch(env.PING,{method:'GET',headers:{'User-Agent':'3NU-Uptime/1.0'},redirect:'manual'}).catch(err=>{console.log('fetch',err.name);return null})
 if(!p?.ok)throw Error('Heartbeat not accepted '+p?.status)
 console.log('3NU probes passed and heartbeat accepted')
}}
