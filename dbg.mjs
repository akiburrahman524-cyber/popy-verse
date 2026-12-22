import { spawn } from 'node:child_process';
const B='http://127.0.0.1:8809', SECRET='devsecret123';
const srv=spawn('npx',['--yes','wrangler@3.114.0','pages','dev','.','--port','8809','--ip','127.0.0.1','--d1','DB','--binding','AUTH_SECRET='+SECRET,'--binding','PAY_PROVIDER=manual','--binding','PAY_STORE=d1','--binding','PAY_CONFIG={"number":"+880 1700 000000"}','--persist-to','/tmp/wrstate3'],{cwd:process.cwd(),stdio:'ignore'});
let up=false;
for(let i=0;i<45;i++){try{if((await fetch(B+'/')).status===200){up=true;break}}catch{}await new Promise(r=>setTimeout(r,1000))}
console.log('up',up);
if(up){
 const r1=await fetch(B+'/auth/v1/signup',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:`d${Date.now()}@example.com`,password:'TestPass123',data:{login_name:'dbg',display_name:'D'}})});
 const t1=await r1.text(); console.log('signup',r1.status,t1.slice(0,100));
 const tok=JSON.parse(t1).access_token;
 const r2=await fetch(B+'/api/checkout/create',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+tok},body:JSON.stringify({course:'a1-live'})});
 const t2=await r2.text(); console.log('create',r2.status,t2.slice(0,500));
}
srv.kill(); process.exit(0);
