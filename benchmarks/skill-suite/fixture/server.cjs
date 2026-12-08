const http=require('node:http'), fs=require('node:fs'),path=require('node:path');
const server=http.createServer((req,res)=>{if(req.url==='/offline'){req.socket.destroy();return}if(req.url==='/favicon.ico'){res.writeHead(204).end();return}res.setHeader('content-type','text/html');res.end(fs.readFileSync(path.join(__dirname,'index.html')))});
server.listen(Number(process.env.PORT||4179),'127.0.0.1',()=>console.log('Fixture listening '+server.address().port));
