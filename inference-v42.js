import {spawn} from 'node:child_process'
import {mkdtemp,rmdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

export async function codex(prompt,signal){
 const cwd=await mkdtemp(join(tmpdir(),'vesper-'))
 try{return await new Promise((resolve,reject)=>{
 const flags=['shell_tool','unified_exec','plugins','apps','hooks','multi_agent','shell_snapshot'].flatMap(f=>['--disable',f])
 const proc=spawn('codex',['-a','never','exec','--ignore-user-config','--ignore-rules','--ephemeral','--skip-git-repo-check','--sandbox','read-only',...flags,'-c','web_search="disabled"','-c','model_reasoning_effort="low"','--color','never','-'],{cwd,signal,env:{HOME:process.env.HOME,PATH:process.env.PATH}})
 let out='',err=''
 proc.stdout.on('data',b=>{out+=b;if(out.length>64000)proc.kill()})
 proc.stderr.on('data',b=>{err=(err+b).slice(-1000)})
 proc.on('error',reject)
 proc.stdin.on('error',()=>{})
 proc.on('close',n=>n===0?resolve(out):reject(Error('Codex unavailable '+(err.match(/(?:ERROR|error:)[^\n]{1,120}/)?.[0]||n))))
 proc.stdin.end(prompt)
 })}finally{await rmdir(cwd).catch(()=>{})}
}
