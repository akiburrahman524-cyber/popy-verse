import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
const B1='http://127.0.0.1:8806', B2='http://127.0.0.1:8807';
const SECRET='devsecret123';
const J=async r=>{const t=await r.text();try{return JSON.parse(t)}catch{return t.slice(0,120)}};
const P=(B,p,b,h={})=>fetch(B+p,{method:'POST',headers:{'content-type':'application/json',...h},body:JSON.stringify(b)});
function boot(B,extra){
  const args=['--yes','wrangler@3.114.0','pages','dev','.','--port',B.split(':').pop(),'--ip','127.0.0.1','--d1','DB','--binding','AUTH_SECRET='+SECRET,'--binding','PAY_PROVIDER=manual','--binding','PAY_STORE=d1','--persist-to','/tmp/wrstate3',...extra];
  const p=spawn('npx',args,{cwd:process.cwd(),stdio:'ignore'});
  return p;
}
async function ready(B){for(let i=0;i<60;i++){try{if((await fetch(B+'/')).status===200)return true}catch{}await new Promise(r=>setTimeout(r,1000))}return false}
// fresh local database with the current (still unapplied) migration
execSync('npx --yes wrangler@3.114.0 d1 execute DB --local --file=db/schema.sql --persist-to /tmp/wrstate3',{cwd:process.cwd(),stdio:'ignore'});
execSync('npx --yes wrangler@3.114.0 d1 execute DB --local --file=db/migrations/002_orders.sql --persist-to /tmp/wrstate3',{cwd:process.cwd(),stdio:'ignore'});
console.log('local db ready');

let srv=boot(B1,['--binding','PAY_CONFIG={"number":"+880 1700 000000"}']);
if(!await ready(B1)){console.log('S1 failed');srv.kill();process.exit(1)}
const price1=await J(await fetch(B1+'/api/checkout/price'));
console.log('1 price during offer:',JSON.stringify(price1));
const A=await J(await P(B1,'/auth/v1/signup',{email:`p${Date.now()}@example.com`,password:'TestPass123',data:{login_name:'pricetest',display_name:'Price Test'}}));
const TA=A.access_token, uid=A.user&&A.user.id;
console.log('2 signup:',TA?'ok':'FAILED '+JSON.stringify(A).slice(0,100));
const O=await J(await P(B1,'/api/checkout/create',{course:'a1-live'},{authorization:'Bearer '+TA}));
console.log('3 create:',JSON.stringify({amount:O.amount,base:O.base_amount,discount:O.discount_amount,offer:O.offer_live,ends:O.offer_ends_at,redirect:O.redirect_url,provider:O.provider}));
const ins=await J(await fetch(B1+'/api/checkout/instructions'));
console.log('4 instructions:',JSON.stringify({ready:ins.ready,number:ins.number,account:ins.account_name,inst:ins.institution_name,payable:ins.price&&ins.price.payable,title:ins.text&&ins.text.bn&&ins.text.bn.title}));
srv.kill(); await new Promise(r=>setTimeout(r,1500));
// admin marks the order paid
srv=boot(B1,['--binding','PAY_CONFIG={"number":"+880 1700 000000"}','--binding','ADMIN_IDS='+uid]);
if(!await ready(B1)){console.log('S1b failed');srv.kill();process.exit(1)}
const mp=await J(await P(B1,'/api/checkout/mark-paid',{order_id:O.order_id},{authorization:'Bearer '+TA}));
console.log('5 mark-paid:',JSON.stringify(mp));
const st=await J(await fetch(B1+'/api/checkout/status?order='+O.order_id,{headers:{authorization:'Bearer '+TA}}));
console.log('6 status:',JSON.stringify({status:st.order&&st.order.status,amount:st.order&&st.order.amount,enrolled:st.enrolled}));
srv.kill(); await new Promise(r=>setTimeout(r,1500));
// offer over: same build, only the config changes
srv=boot(B2,['--binding','PAY_OFFER={"ends_at":"2020-01-01T00:00:00+06:00"}']);
if(!await ready(B2)){console.log('S2 failed');srv.kill();process.exit(1)}
const price2=await J(await fetch(B2+'/api/checkout/price'));
console.log('7 price after offer:',JSON.stringify(price2));
const O2=await J(await P(B2,'/api/checkout/create',{course:'a1-live'},{authorization:'Bearer '+TA}));
console.log('8 order after offer:',JSON.stringify({amount:O2.amount,base:O2.base_amount,discount:O2.discount_amount,offer:O2.offer_live,ends:O2.offer_ends_at}));
const ins2=await J(await fetch(B2+'/api/checkout/instructions'));
console.log('9 instructions with no number set:',JSON.stringify({ready:ins2.ready,number:ins2.number,account:ins2.account_name,payable:ins2.price&&ins2.price.payable}));
srv.kill();
