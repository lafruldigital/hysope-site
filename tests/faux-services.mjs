// Faux Brevo et faux Turnstile pour les tests : aucun email ne part.
import http from 'node:http';const mails=[];http.createServer(async(q,r)=>{let b='';for await(const c of q)b+=c;r.setHeader('content-type','application/json');
if(q.url==='/brevo'){if(b.includes('panne@'))  {r.statusCode=500;return r.end('{}')}mails.push(JSON.parse(b));return r.end('{"messageId":"x"}')}
if(q.url==='/turnstile')return r.end(JSON.stringify({success:JSON.parse(b).response==='ok'}));if(q.url==='/mails')return r.end(JSON.stringify(mails));r.statusCode=404;r.end()}).listen(8799)
