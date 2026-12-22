import { spawn, execFileSync } from 'node:child_process';
const B='http://127.0.0.1:8815', SECRET='devsecret123';
const P=(p,b,h={})=>fetch(B+p,{method:'POST',headers:{'content-type':'application/json',...h},body:JSON.stringify(b)});
const J=async r=>{const t=await r.text();try{return JSON.parse(t)}catch{return t.slice(0,140)}};
const boot=()=>spawn('npx',['--yes','wrangler@3.114.0','pages','dev','.','--port','8815','--ip','127.0.0.1','--d1','DB','--binding','AUTH_SECRET='+SECRET,'--binding','PAY_PROVIDER=manual','--binding','PAY_STORE=d1','--binding','PAY_CONFIG={"number":"+880 1700 000000"}','--persist-to','/tmp/wrstate3'],{cwd:process.cwd(),stdio:'ignore'});
async function ready(){for(let i=0;i<45;i++){try{if((await fetch(B+'/')).status===200)return true}catch{}await new Promise(r=>setTimeout(r,1000))}return false}
let srv=boot(); if(!await ready()){console.log('fail');process.exit(1)}
const mail=`buyer${Date.now()}@example.com`;
const BU=await J(await P('/auth/v1/signup',{email:mail,password:'TestPass123',data:{login_name:'buyerx',display_name:'Buyer X'}}));
const TB=BU.access_token;
const O=await J(await P('/api/checkout/create',{course:'a1-live'},{authorization:'Bearer '+TB}));
console.log('1 order:',JSON.stringify({id:O.order_id,amount:O.amount,base:O.base_amount,discount:O.discount_amount}));
const AD=await J(await P('/auth/v1/signup',{email:`adm${Date.now()}@example.com`,password:'TestPass123',data:{login_name:'adminy',display_name:'Admin Y'}}));
const TA=AD.access_token, uid=AD.user.id;
srv.kill(); await new Promise(r=>setTimeout(r,1500));
execFileSync('python3',['-c',`import sqlite3,glob
f=[x for x in glob.glob('/tmp/wrstate3/v3/d1/miniflare-D1DatabaseObject/*.sqlite') if 'e735' in x][0]
c=sqlite3.connect(f);c.execute("update profiles set role='admin' where id=?",('${uid}',));c.commit()`],{stdio:'ignore'});
srv=boot(); if(!await ready()){console.log('fail2');process.exit(1)}
console.log('2 mark-paid:',JSON.stringify(await J(await P('/api/checkout/mark-paid',{order_id:O.order_id},{authorization:'Bearer '+TA}))));
const rc=await J(await fetch(B+'/api/checkout/orders',{headers:{authorization:'Bearer '+TB}}));
console.log('3 buyer receipt:',JSON.stringify(rc.orders));
const ao=await J(await fetch(B+'/api/checkout/all-orders',{headers:{authorization:'Bearer '+TA}}));
console.log('4 admin list:',JSON.stringify(ao.orders&&ao.orders.slice(0,2)));
const st=await J(await fetch(B+'/api/checkout/status?order='+O.order_id,{headers:{authorization:'Bearer '+TB}}));
console.log('5 buyer status:',JSON.stringify({status:st.order&&st.order.status,amount:st.order&&st.order.amount,discount:st.order&&st.order.discount_amount,enrolled:st.enrolled}));
srv.kill(); process.exit(0);
