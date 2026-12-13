import {regionMaterial} from './resonance.js'

// Each signature has a preferred element supplied by a teammate. Only the
// original hit gets this bonus, never chained or lingering reaction damage.
export const catalysts='火冰影水影雷光星水木雷星火光水冰'.split('')
export const echoes='焚风 烬雪 晦星 霜潮 蚀影 春雷 樱照 残星 雨竹 燎花 潮鸣 晨星 雷火 琥光 沸羽 寒夜'.split(' ')
export function resonates(data,i,reaction){
 return data.signatures[i].rank>=3&&!!reaction?.name&&reaction.active===catalysts[i]
}
// The two paths amplify a character-specific action or a reaction. Switching
// is free after the second rank, and never destroys a forged rank.
export const origins=[0,5,6,1,2,4,9,3,4,5,8,7,11,2,10,6]
export const affinity=[1,0,2,0,2,1,0,2,1,3,0,1,2,3,1,2]
export const pathNames='逐浪 飞火 星坠 霜华 日耀 盘根 飞樱 蚀月 新绿 花祭 叠潮 晨祷 震天 磐岩 重燃 星隙'.split(' ')
export function initSignatures(data){
 data.signatures??=[]
 for(let i=0;i<16;i++)data.signatures[i]??={rank:0,branch:0}
}
export function signatureCost(data,i){
 const s=data.signatures[i]
 if(!s||!data.levels[i]||s.rank>=5)return null
 const k=s.rank,xp=120*(k+1),ore=2+2*k,seals=[0,1,2,3,4][k]
 const m=regionMaterial(origins[i]-1)
 const items=[[m,1+k*2]]
 if(k>=3)items.push([9,k-2])
 return {ore,seals,xp,items,ready:data.ore>=ore&&data.seals>=seals&&data.xp>=xp&&items.every(([j,n])=>data.stock[j]>=n)}
}
export function refine(data,i){
 const cost=signatureCost(data,i)
 if(!cost?.ready)return false
 data.xp-=cost.xp;data.ore-=cost.ore;data.seals-=cost.seals
 for(const [m,n] of cost.items)data.stock[m]-=n
 data.signatures[i].rank++
 return true
}
export function attune(data,i,branch){
 const s=data.signatures[i]
 if(!s||!data.levels[i]||s.rank<2||![0,1].includes(branch)||s.branch===branch)return false
 s.branch=branch
 return true
}
export function signatureFactor(data,i,slot,reaction){
 const {rank,branch}=data.signatures[i]
 const bonus=rank<2?0:branch?(reaction?.name ? rank*.05:0):(slot===affinity[i]?rank*.07:0)
 return (1+rank*.05)*(1+bonus)*(resonates(data,i,reaction)?1.2:1)
}
