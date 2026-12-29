import {marksFromBlob} from './careMarks.mjs';
self.onmessage=async ({data})=>{
 try{self.postMessage(await marksFromBlob(data))}
 catch{self.postMessage(null)}
};
