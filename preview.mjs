import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve('dist');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://127.0.0.1:4174'),name=url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname),file=path.resolve(root,'.'+name);if(!file.startsWith(root)){res.writeHead(403).end('Forbidden');return}fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end('Not found');return}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data)})});
server.listen(4174,'127.0.0.1',()=>console.log('Haatly preview: http://127.0.0.1:4174/'));
