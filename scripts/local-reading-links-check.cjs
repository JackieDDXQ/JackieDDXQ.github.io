const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const root=path.resolve(__dirname,'..'),base='http://127.0.0.1:8080/';
function list(dir,recurse=false){return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(f=>f.name==='node_modules'?[]:f.isDirectory()?(recurse?list(path.posix.join(dir,f.name),true):[]):f.name.endsWith('.html')?[path.posix.join(dir,f.name)]:[])}
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'}),report={files:0,links:0,missingFiles:[],missingFragments:[],placeholders:[],external:[],appRoutes:[]};
 try{
  const parser=await browser.newPage(),cache=new Map();
  async function parse(file){
   if(cache.has(file))return cache.get(file);
   const html=fs.readFileSync(file,'utf8');
   const result=await parser.evaluate(html=>{
    const doc=new DOMParser().parseFromString(html,'text/html');
    return {ids:[...doc.querySelectorAll('[id]')].map(e=>e.id),links:[...doc.querySelectorAll('a[href]')].map(e=>({href:e.getAttribute('href'),text:e.textContent.trim().slice(0,80)}))};
   },html);cache.set(file,result);return result;
  }
  const files=[...list(''),...list('projects'),...list('lab'),...list('projects/prototypes',true)].filter(f=>!(/\/(depot|omni|cel\/frontend)\/index.html$/.test(f)));
  for(const source of files){
   const {links}=await parse(path.join(root,source));report.files++;
   for(const link of links){
    report.links++;
    const item={source,...link};
    if(link.href==='#'||/^javascript:/i.test(link.href)){report.placeholders.push(item);continue}
    const url=new URL(link.href,new URL(source,base));
    if(url.origin!==new URL(base).origin){if(/^https?:/.test(url.protocol))report.external.push(item);continue}
    let target=path.join(root,decodeURIComponent(url.pathname));
    if(fs.existsSync(target)&&fs.statSync(target).isDirectory())target=path.join(target,'index.html');
    if(!fs.existsSync(target)){report.missingFiles.push(item);continue}
    if(!url.hash||!target.endsWith('.html'))continue;
    const key=decodeURIComponent(url.hash.slice(1));
    if(url.pathname.includes('/dist/')&&key.startsWith('/')){report.appRoutes.push(item);continue}
    if(!(await parse(target)).ids.includes(key))report.missingFragments.push(item);
   }
  }
  fs.writeFileSync(path.join(os.tmpdir(),'portfolio-local-links.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify({...report,external:report.external.length,appRoutes:report.appRoutes.length},null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
