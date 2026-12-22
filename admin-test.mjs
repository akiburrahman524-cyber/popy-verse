import { spawn } from 'node:child_process';
import { execFileSync } from 'node:child_process';
const B='http://127.0.0.1:8810', SECRET='devsecret123';
const P=(p,b,h={})=>fetch(B+p,{method:'POST',headers:{'content-type':'application/json',...h},body:JSON.stringify(b)});
const J=async r=>{const t=await r.text();try{return JSON.parse(t)}catch{return t.slice(0,150)}};
const boot=()=>spawn('npx',['--yes','wrangler@3.114.0','pages','dev','.','--port','8810','--ip','127.0.0.1','--d1','DB','--binding','AUTH_SECRET='+SECRET,'--binding','PAY_PROVIDER=manual','--binding','PAY_STORE=d1','--binding','PAY_CONFIG={"number":"+880 1700 000000"}','--persist-to','/tmp/wrstate3'],{cwd:process.cwd(),stdio:'ignore'});
async function ready(){for(let i=0;i<45;i++){try{if((await fetch(B+'/')).status===200)return true}catch{}await new Promise(r=>setTimeout(r,1000))}return false}
let srv=boot(); if(!await ready()){console.log('fail');srv.kill();process.exit(1)}
const A=await J(await P('/auth/v1/signup',{email:`adm${Date.now()}@example.com`,password:'TestPass123',data:{login_name:'admintest',display_name:'Admin Test'}}));
const T=A.access_token, uid=A.user.id;
console.log('1 admin signup', uid?'ok':'fail');
srv.kill(); await new Promise(r=>setTimeout(r,1500));
execFileSync('python3',['-c',`import sqlite3,glob
f=[x for x in glob.glob('/tmp/wrstate3/v3/d1/miniflare-D1DatabaseObject/*.sqlite') if 'e735' in x][0]
c=sqlite3.connect(f);c.execute("update profiles set role='admin' where id=?",('${uid}',));c.commit();print('promoted',c.total_changes)`],{stdio:'inherit'});
srv=boot(); if(!await ready()){console.log('fail2');srv.kill();process.exit(1)}
const before=await J(await fetch(B+'/api/checkout/all-orders',{headers:{authorization:'Bearer '+T}}));
console.log('2 all-orders as admin:',JSON.stringify(before.orders&&before.orders.map(o=>({id:o.id,amount:o.amount,status:o.status}))));
const mp=await J(await P('/api/checkout/mark-paid',{order_id:'ORD-598B1D44390912BD'},{authorization:'Bearer '+T}));
console.log('3 mark-paid:',JSON.stringify(mp));
const st=await J(await fetch(B+'/api/checkout/status?order=ORD-598B1D44390912BD',{headers:{authorization:'Bearer '+T}}));
console.log('4 status:',JSON.stringify({status:st.order&&st.order.status,amount:st.order&&st.order.amount,enrolled:st.enrolled}));
const en=await J(await fetch(B+'/api/checkout/entitlements',{headers:{authorization:'Bearer '+T}}));
console.log('5 entitlements:',JSON.stringify(en));
const rc=await J(await fetch(B+'/api/checkout/orders',{headers:{authorization:'Bearer '+T}}));
console.log('6 receipts:',JSON.stringify(rc.orders&&rc.orders.map(o=>({id:o.id,amount:o.amount,status:o.status}))));
srv.kill(); process.exit(0);
