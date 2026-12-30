import {lists} from './from-empty.mjs'
import {createServer} from 'vite'
const vite=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'});
const {links}=await vite.ssrLoadModule('/src/shell/tools/linkedRows.ts')
let n=0
for(let [id,rules] of Object.entries(links))for(const [t,col,src] of rules){
 const cfg=lists[id],test=cfg.ex
 const names = test['rows'+(src===1?'':src)].map(x=>x.split('|')[0].trim())
 const matches=test['rows'+t]?.map(x=>x.split('|')[col].trim())
 if(!matches?.some(x=>names.includes(x))||cfg['cols'+t][col][1]==='choice') throw Error('Reference mismatch in '+id)
 n++
}
console.log(Object.keys(links).length,n)
await vite.close()
