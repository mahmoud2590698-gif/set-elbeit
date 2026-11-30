// Offline input drafts only. No network or automatic writes.
import {definitions} from './tool-definitions.mjs';
export const supportedDraftIds=[124,133,9,41,82,123,143,222,321,341,421,601];
export function validateDraft(value,id){
 if(!supportedDraftIds.includes(id)||!value||typeof value!=='object'||Array.isArray(value))throw new Error('نسخة غير مدعومة.');
 if(value.schema!=='set-elbeit.input-draft.v1'||value.toolId!==id)throw new Error('ملف مختلف أو أداة مختلفة.');
 const def=definitions.find(d=>d.id===id);if(!def)throw new Error('أداة غير معروفة.');
 const keys=def.fields.map(f=>f[0]);
 if(!value.inputs||typeof value.inputs!=='object'||Array.isArray(value.inputs))throw new Error('مدخلات غير صالحة.');
 if(Object.keys(value.inputs).some(k=>!keys.includes(k)))throw new Error('حقول غير معروفة في النسخة.');
 const inputs={};for(const key of keys){const v=value.inputs[key]??'';if(typeof v!=='string'||v.length>30000)throw new Error('حجم الحقل أو نوعه غير صالح.');inputs[key]=v;}
 return inputs;
}
export function encodeDraft(id,inputs){const envelope={schema:'set-elbeit.input-draft.v1',toolId:id,inputs};validateDraft(envelope,id);return JSON.stringify(envelope,null,2);}
export function decodeDraft(text,id){if(typeof text!=='string'||text.length>65000)throw new Error('الملف أكبر من الحد المسموح.');let v;try{v=JSON.parse(text)}catch{throw new Error('ملف JSON غير صالح.')}return validateDraft(v,id);}
export function draftKey(id){if(!supportedDraftIds.includes(id))throw new Error('أداة غير مدعومة.');return `set-elbeit.input-draft.v1.${id}`;}
