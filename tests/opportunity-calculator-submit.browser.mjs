import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

const chrome = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const dist = path.resolve('dist')
const mime = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.png':'image/png', '.woff2':'font/woff2' }
const server = createServer(async (req,res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname
  const decoded=decodeURIComponent(pathname === '/' ? '/index.html' : pathname)
  const file = path.resolve(dist, `.${decoded.endsWith('/') ? `${decoded}index.html` : decoded}`)
  if (!file.startsWith(dist)) { res.writeHead(403).end(); return }
  try { const data=await readFile(file); res.writeHead(200, {'content-type':mime[path.extname(file)]||'application/octet-stream'}); res.end(data) }
  catch { res.writeHead(404).end() }
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const webPort=server.address().port
const probe=createServer(); await new Promise(resolve=>probe.listen(0,'127.0.0.1',resolve)); const debugPort=probe.address().port; await new Promise(resolve=>probe.close(resolve))
const profile=await mkdtemp(path.join(os.tmpdir(),'ledgerline-calculator-browser-'))
const browser=spawn(chrome,['--headless=new','--no-first-run','--no-default-browser-check',`--remote-debugging-port=${debugPort}`,`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore',windowsHide:true})
let ws
try {
  let version
  for(let i=0;i<60;i++){ try{const r=await fetch(`http://127.0.0.1:${debugPort}/json/version`);if(r.ok){version=await r.json();break}}catch{} await delay(250) }
  assert.ok(version,'Chrome DevTools endpoint did not start')
  const targetRes=await fetch(`http://127.0.0.1:${debugPort}/json/new?http://127.0.0.1:${webPort}/opportunity-calculator/`,{method:'PUT'})
  const target=await targetRes.json(); ws=new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject})
  let seq=0; const pending=new Map(); const frames=[]; let pageLoadCount=0
  ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.method==='Page.frameNavigated')frames.push(m.params.frame.url); if(m.method==='Page.loadEventFired')pageLoadCount++; if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(new Error(m.error.message)):p.resolve(m.result)}}
  const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))})
  await send('Page.enable'); await send('Runtime.enable')
  const navigate=async url=>{const old=pageLoadCount;await send('Page.navigate',{url});for(let i=0;i<100&&pageLoadCount===old;i++)await delay(50);assert.ok(pageLoadCount>old,'page load event must complete before interaction')}
  await send('Page.addScriptToEvaluateOnNewDocument',{source:`
    let testConfig={apiBase:'https://mock-calculator.test',turnstileSiteKey:'mock-site-key'};Object.defineProperty(window,'LEDGERLINE_CALCULATOR_CONFIG',{configurable:false,get(){return testConfig},set(v){if(v?.apiBase)testConfig=v}});
    window.__mockMode='success'; window.__posts=[]; window.__turnstileExecutions=0;window.__turnstileAction='';
    window.turnstile={render(_node,opts){window.__turnstileAction=opts.action;window.__turnstileCallback=opts.callback;window.__turnstileError=opts['error-callback'];return 'mock-widget'},execute(){window.__turnstileExecutions++;if(window.__turnstileAction!=='book_demo'){window.__turnstileError();return}window.__turnstileCallback('mock-turnstile-token')},reset(){}};
    const originalFetch=window.fetch.bind(window);
    window.fetch=async (input,init={})=>{const url=typeof input==='string'?input:input.url;if(url==='https://mock-calculator.test/api/v2/calculator/assessments'){window.__posts.push({method:init.method,body:JSON.parse(init.body)});const mode=window.__mockMode;let status=202,payload={status:'accepted'};if(mode==='disabled'){status=404;payload={status:'disabled'}}else if(mode==='retry'){status=window.__posts.length===1?503:202;payload={status:status===202?'accepted':'error'}};return new Response(JSON.stringify(payload),{status,headers:{'content-type':'application/json'}})}return originalFetch(input,init)};
  `})
  await navigate(`http://127.0.0.1:${webPort}/opportunity-calculator/`)
  const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.text);return r.result?.value}
  const waitFor=async expression=>{for(let i=0;i<80;i++){if(await evaluate(expression))return;await delay(100)}const diag=await evaluate(`({posts:window.__posts,err:document.querySelector('#l-err')?.textContent,config:window.LEDGERLINE_CALCULATOR_CONFIG,turnstile:window.__turnstileExecutions,success:document.querySelector('#assessment-success')?.hidden})`);throw new Error(`Timed out: ${expression}; state=${JSON.stringify(diag)}`)}
  const fill=()=>evaluate(`(()=>{document.querySelector('#l-name').value='Browser Test';document.querySelector('#l-co').value='Synthetic Company';document.querySelector('#l-email').value='browser.test@example.test';document.querySelector('#assessment-submit').click();return true})()`)
  await waitFor("document.querySelector('#assessment-submit') !== null")
  await fill(); await waitFor("!document.querySelector('#assessment-success').hidden")
  const success=await evaluate(`({count:__posts.length,method:__posts[0]?.method,confirmation:!document.querySelector('#assessment-success').hidden,turnstile:__turnstileExecutions,turnstileAction:__turnstileAction,sections:['01','02','03','04','05'].every(n=>document.body.innerText.includes(n+' ·')),copyButton:!!document.querySelector('#copy'),bookCall:[...document.querySelectorAll('a')].some(a=>a.textContent.includes('Book a call')),footerEmail:[...document.querySelectorAll('footer a[href^="mailto:"]')].some(a=>a.href==='mailto:sales@highvolt.tech')})`)
  assert.equal(success.count,1);assert.equal(success.method,'POST');assert.equal(success.confirmation,true);assert.ok(success.turnstile>=1)
  assert.equal(success.turnstileAction,'book_demo');assert.equal(success.sections,true);assert.equal(success.copyButton,true);assert.equal(success.bookCall,true);assert.equal(success.footerEmail,true)
  assert.equal(frames.some(url=>url.startsWith('mailto:')),false,'form must not navigate to mailto')

  await navigate(`http://127.0.0.1:${webPort}/opportunity-calculator/`)
  await evaluate("window.__mockMode='disabled'"); await fill(); await waitFor("document.querySelector('#l-err').textContent.includes('could not submit')")
  const disabled=await evaluate(`({count:__posts.length,formHidden:document.querySelector('#lead').hidden,error:document.querySelector('#l-err').textContent})`)
  assert.equal(disabled.count,1);assert.equal(disabled.formHidden,false);assert.ok(disabled.error.length>0)
  assert.equal(frames.some(url=>url.startsWith('mailto:')),false)

  await navigate(`http://127.0.0.1:${webPort}/opportunity-calculator/`)
  await evaluate("window.__mockMode='retry'"); await fill(); await waitFor("document.querySelector('#l-err').textContent.includes('could not submit')")
  const firstKey=await evaluate('__posts[0].body.idempotencyKey')
  await evaluate("document.querySelector('#assessment-submit').click();true"); await waitFor("!document.querySelector('#assessment-success').hidden")
  const retry=await evaluate(`({count:__posts.length,first:__posts[0].body.idempotencyKey,second:__posts[1].body.idempotencyKey,accepted:!document.querySelector('#assessment-success').hidden})`)
  assert.equal(retry.count,2);assert.equal(retry.first,firstKey);assert.equal(retry.second,firstKey);assert.equal(retry.accepted,true)
  assert.equal(frames.some(url=>url.startsWith('mailto:')),false)
  console.log(JSON.stringify({browser:'Chrome headless (installed local browser)',success,disabled:{...disabled,errorPresent:true},failedSubmissionRecovery:{attempts:retry.count,sameIdempotencyKey:retry.first===retry.second,accepted:retry.accepted},mailtoNavigations:frames.filter(url=>url.startsWith('mailto:')).length},null,2))
} finally {
  try{ws?.close()}catch{}
  browser.kill()
  if (browser.exitCode === null) await Promise.race([new Promise(resolve=>browser.once('exit',resolve)),delay(2000)])
  server.close()
  try { await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:250}) } catch (error) { if (error.code !== 'EBUSY' && error.code !== 'EPERM') throw error }
}
