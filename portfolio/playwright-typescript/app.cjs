// Deliberately small, local-only application for an isolated QA portfolio.
const http = require('node:http');
const products = [{ id: 1, name: 'Demo notebook', price: 12 }, { id: 2, name: 'Demo pen', price: 3 }];
const html = '<!doctype html><html lang="en"><meta charset="utf-8"><title>QA Demo Shop</title><main><h1>QA Demo Shop</h1><form id="login"><label>Email <input name="email" type="email" required></label><label>Password <input name="password" type="password" required></label><button>Sign in</button></form><p role="status" id="status"></p><section hidden id="shop"><h2>Products</h2><ul id="products"></ul><p>Cart total: <output id="total">$0</output></p><button id="checkout">Checkout</button></section></main><script src="/app.js"></script></html>';
const script = "let cart=[]; const status=document.querySelector('#status'); const shop=document.querySelector('#shop'); const total=document.querySelector('#total'); document.querySelector('#login').addEventListener('submit',async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));const r=await fetch('/api/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});if(!r.ok){status.textContent='Invalid credentials';return;}status.textContent='Signed in';e.target.hidden=true;shop.hidden=false;const items=await (await fetch('/api/products')).json();const list=document.querySelector('#products');for(const p of items){const li=document.createElement('li');li.textContent=p.name+' $'+p.price+' ';const b=document.createElement('button');b.textContent='Add '+p.name;b.addEventListener('click',()=>{cart.push(p);total.textContent='$'+cart.reduce((a,c)=>a+c.price,0);});li.append(b);list.append(li);}});document.querySelector('#checkout').addEventListener('click',()=>{status.textContent=cart.length?'Order placed (demo only)':'Cart is empty';});";
function json(res, code, body) { res.writeHead(code, {'content-type':'application/json'}); res.end(JSON.stringify(body)); }
const server=http.createServer(async(req,res)=>{
  if(req.url==='/health') return json(res,200,{ok:true});
  if(req.url==='/' && req.method==='GET'){res.writeHead(200,{'content-type':'text/html; charset=utf-8'});return res.end(html);}
  if(req.url==='/app.js'){res.writeHead(200,{'content-type':'application/javascript'});return res.end(script);}
  if(req.url==='/api/products' && req.method==='GET') return json(res,200,products);
  if(req.url==='/api/admin' && req.method==='GET') return json(res,403,{error:'Forbidden'});
  if(req.url==='/api/login' && req.method==='POST'){
    try{let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>10000)return json(res,413,{error:'Too large'});}
      const body=JSON.parse(raw);return body.email==='demo@example.test'&&body.password==='demo-only' ? json(res,200,{role:'customer'}) : json(res,401,{error:'Invalid credentials'});
    }catch{return json(res,400,{error:'Invalid JSON'});}
  }
  return json(res,404,{error:'Not found'});
});
server.listen(4173,'127.0.0.1',()=>console.log('Synthetic test application ready'));
