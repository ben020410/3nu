import {DurableObject} from 'cloudflare:workers';
import {Buffer} from 'node:buffer'
import {timingSafeEqual} from 'node:crypto'
import db from './lib/db.cjs'
import api from './lib/http107.cjs'
import game from './lib/local106.cjs'
const origin='https://3nu.vercel.app'
const equal=(a,b)=>a&&b&&/^[a-f0-9]{64}$/.test(a)&&timingSafeEqual(Buffer.from(a),Buffer.from(b))
const fail=(status=403)=>new Response(null,{status})
export default {async fetch(r,e){
 const u=new URL(r.url),h=r.headers
 if(u.pathname==="/ready"||u.pathname==="/health")return e.ROOM.get(e.ROOM.idFromName("production2"),{locationHint:"apac"}).fetch(r)
 if(h.get('origin')!==origin)return fail()
 if(u.pathname==='/multiplayer'){
 if(h.get('upgrade')!=='websocket'||r.method!=='GET')return fail()
 }else if(!u.pathname.startsWith('/api/')||h.has('upgrade')||!equal(h.get('x-3nu-edge-key'),e.EDGE)||!h.get('x-3nu-client-ip'))return fail()
 return e.ROOM.get(e.ROOM.idFromName('production2'),{locationHint:'apac'}).fetch(r)
}}
export class Campus extends DurableObject{
 init(){
 if(this.a)return
 db.use(this.ctx.storage)
 this.a=api.createCommunityHTTP({directory:'/private',environment:'production',config:JSON.parse(this.env.CONFIG),requestPolicy:{inspect:req=>({origin,secure:true,address:req.headers['x-3nu-client-ip']||'127.0.0.1'})}})
 this.a.store.beginCollection()
 this.g=game.createCampusServer({capacity:200,channels:['01'],legacyChannels:['02','03'],social:this.a.social,verifySocialToken:this.a.verifySocialToken})
 this.connected=0;this.rates=new Map()
 }
 async fetch(r){
 try{
 let u=new URL(r.url),headers=Object.fromEntries(r.headers)
 this.init()
 if(u.pathname==='/ready'||u.pathname==='/health'){
 const channels=this.g.channelList()
 this.ctx.storage.sql.exec('SELECT 1').one()
 return Response.json({ok:true,build:155,players:channels[0].population,capacity:200,channels},{headers:{'cache-control':'no-store'}})
 }
 if(u.pathname==='/multiplayer'&&headers.upgrade==='websocket'){
 if(headers.origin!==origin||this.connected>=232)return fail()
 const ip=headers['cf-connecting-ip'],now=Date.now()
 for(let [k,v] of this.rates)if(v.until<=now)this.rates.delete(k)
 const v=this.rates.get(ip)||{n:0,until:now+60000}
 if(++v.n>600||this.rates.size>=4096)return fail(429)
 this.rates.set(ip,v)
 const [client,s]=Object.values(new WebSocketPair());s.accept();this.connected++
 let handlers={}
 this.g.connect({get readyState(){return s.readyState},bufferedAmount:0,on:(k,f)=>handlers[k]=f,send:m=>s.send(m),close:(c,m)=>s.close(c===1000?1000:3000+c,m)},{headers})
 s.addEventListener('message',evt=>{if(typeof evt.data!=='string'||Buffer.byteLength(evt.data)>2048)return s.close(4009,'bad size');handlers.message(evt.data,false)})
 s.addEventListener('close',()=>{this.connected--;handlers.close()})
 return new Response(null,{status:101,webSocket:client})
 }
 if(!u.pathname.startsWith('/api/'))return fail(410)
 const buf=Buffer.from(await r.arrayBuffer())
 if(buf.length>229376)return fail(413)
 return await new Promise((resolve,reject)=>{
 let status=200,out=new Headers()
 const res={setHeader(k,v){out.delete(k);for(let x of [].concat(v))out.append(k,x)},getHeader:k=>k==='Set-Cookie'?out.getSetCookie():out.get(k),writeHead(n,h){status=n;for(let k in h)this.setHeader(k,h[k])},end(data){resolve(new Response(data,{status,headers:out}))}}
 this.a.handle({url:u.pathname+u.search,method:r.method,headers,async *[Symbol.asyncIterator](){yield buf}},res)
 })
 }catch(e){return fail(500)}
 }
}
