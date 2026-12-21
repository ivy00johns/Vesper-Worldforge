import {prove} from './proof-v44.js'
// A checkpoint can start past the writer's trigger or with a key held.
// Explore alternative key taps, never altering the game or the victory test.
export function verifyPilot(p,base,tape){
 try{return {start:prove(p,base,tape),pilot:p.pilot}}
 catch(original){
 if(original.message.startsWith('Pilot failed to win')){
 // A held ability may pin the pilot. Try a short tap without changing the game.
 const pilot='const keys=(()=>{'+p.pilot+'\n})();if(t>=6){keys.action=false;keys.down=false}return keys'
 tape.length=0
 try{return {start:prove({...p,pilot},base,tape),pilot}}catch{throw original}
 }
 if(!original.message.startsWith('Removing the last relic'))throw original
 const began=performance.now()
 for(const key of ['action','down','up']){
 for(const held of [1,8]){
 if(performance.now()-began>2200)throw original
 const pilot='const keys=(()=>{'+p.pilot+'\n})();if(t<40)keys.'+key+'=t%12>=1&&t%12<='+ (held+1) +';return keys'
 tape.length=0
 try{return {start:prove({...p,pilot},base,tape),pilot}}catch{}
 }
 }
 throw original
 }
}
