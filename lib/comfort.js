// Pace affects the active foreground session. Background progress uses normal speed.
export const CHECKPOINT_SECONDS=3
export const timerOptions=Array.from({length:60},(_,i)=>i+1)
export const nightSound=v=>Math.min(.24,v)
export const nightDim=d=>Math.max(45,d)
export function stepProgress(dt,duration,hold,boost,pace){
 const live=Math.min(.25,dt)
 return (dt+live*(pace-1+(hold?3.5:boost*1.7)))*1000/duration
}
