// Renders subject/index.html to a transparent clip, or to stills:
//   node render_subject.mjs assets/subject.webm
//   node render_subject.mjs stills/ 2 11 28.3     (numbers are beats)
import {createServer} from "node:http";import {spawn} from "node:child_process";import {readFile,mkdtemp,rm,mkdir,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";import {join,extname,dirname,resolve,sep} from "node:path";import {fileURLToPath} from "node:url";
const [out,...beats]=process.argv.slice(2);if(!out){console.error("usage: node render_subject.mjs <out.webm | folder> [beats...]");process.exit(2)}
const FPS=30,src=join(dirname(fileURLToPath(import.meta.url)),"subject"),{BEAT,LENGTH}=await import(join(src,"acting.js"));
const times=beats.length?beats.map(b=>b*BEAT):Array.from({length:Math.round(LENGTH*FPS)},(_,i)=>i/FPS);
const CHROME=process.env.CHROME||"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
let ff,chrome,finish;const done=new Promise(f=>finish=f);
await mkdir(beats.length?out:dirname(out),{recursive:true});
if(!beats.length){ff=spawn("ffmpeg",["-y","-v","error","-f","image2pipe","-c:v","png","-r",FPS,"-i","-","-c:v","libvpx-vp9","-pix_fmt","yuva420p","-crf","20","-b:v","0","-g","15","-auto-alt-ref","0","-row-mt","1","-cpu-used","3",out],{stdio:["pipe","inherit","inherit"]});
  ff.stdin.on("error",()=>finish("ffmpeg stopped"));ff.on("error",e=>finish(String(e)))}
const TYPE={".html":"text/html",".js":"text/javascript"};
const server=createServer(async(q,a)=>{try{
  if(q.method==="POST"){const c=[];for await(const x of q)c.push(x);const body=Buffer.concat(c);
    if(q.url==="/error"){a.end();return finish(body.toString())}
    const i=+q.url.split("/").pop();
    if(ff){if(!ff.stdin.write(body))await new Promise(f=>ff.stdin.once("drain",f))}else await writeFile(join(out,`b${beats[i]}.png`),body);
    a.end();if(i%90===89)console.log(`${i+1}/${times.length}`);if(i===times.length-1)finish()
  }else if(q.url==="/times")a.end(JSON.stringify(times));
  else{const f=resolve(src,"."+(q.url.split("?")[0].replace(/\/$/,"/index.html")));if(!f.startsWith(src+sep))throw 0;const d=await readFile(f);a.setHeader("content-type",TYPE[extname(f)]||"application/octet-stream");a.end(d)}
}catch{a.statusCode=404;a.end()}}).listen(0,"127.0.0.1");
await new Promise(f=>server.once("listening",f));
const prof=await mkdtemp(join(tmpdir(),"subject-"));
chrome=spawn(CHROME,["--headless=new",`--user-data-dir=${prof}`,...(process.env.GL||"--use-angle=metal").split(" "),"--no-first-run","--window-size=1200,1200","--enable-logging=stderr",`http://127.0.0.1:${server.address().port}/?job=1`],{stdio:["ignore","ignore","pipe"]});
let log="";chrome.stderr.on("data",d=>{log+=d;const m=/CONSOLE.*(Uncaught.*)/.exec(d);if(m)finish(m[1])});chrome.on("exit",()=>finish("Chrome closed early"));chrome.on("error",e=>finish(String(e)));
const err=await done;const gone=new Promise(f=>chrome.exitCode!==null||chrome.signalCode?f():chrome.once("exit",f));chrome.kill();await gone;server.close();
if(ff){ff.stdin.end();const code=ff.exitCode??await new Promise(f=>ff.once("close",f));if(code&&!err)console.error("ffmpeg exit",code),process.exitCode=1}
await rm(prof,{recursive:true,force:true,maxRetries:5,retryDelay:200}).catch(()=>{});
if(err){console.error("FAILED:",err);process.exit(1)}console.log("OK",out);
