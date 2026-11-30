// MiniSaaS on-device records for pilot tools: the user's own inputs AND the
// computed result, saved under one isolated localStorage key per tool.
// No network, no sync, no encryption, no automatic writes.
import {definitions} from './tool-definitions.mjs';
export const miniSaasIds=[9,41,82,123,143,222,321,341,421,601];
const SCHEMA='set-elbeit.minisaas-record.v1';
export function recordKey(id){if(!miniSaasIds.includes(id))throw new Error('أداة غير مدعومة.');return `${SCHEMA}.${id}`;}
function fieldKeys(id){const def=definitions.find(d=>d.id===id);if(!def)throw new Error('أداة غير معروفة.');return def.fields.map(f=>f[0]);}
export function validateRecord(value,id){
 if(!miniSaasIds.includes(id)||!value||typeof value!=='object'||Array.isArray(value))throw new Error('سجل غير مدعوم.');
 if(value.schema!==SCHEMA||value.toolId!==id)throw new Error('ملف مختلف أو أداة مختلفة.');
 if(typeof value.savedAt!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value.savedAt))throw new Error('تاريخ الحفظ غير صالح.');
 const keys=fieldKeys(id);
 if(!value.inputs||typeof value.inputs!=='object'||Array.isArray(value.inputs))throw new Error('مدخلات غير صالحة.');
 if(Object.keys(value.inputs).some(k=>!keys.includes(k)))throw new Error('حقول غير معروفة في السجل.');
 const inputs={};for(const key of keys){const v=value.inputs[key]??'';if(typeof v!=='string'||v.length>30000)throw new Error('حجم الحقل أو نوعه غير صالح.');inputs[key]=v;}
 if(!Array.isArray(value.output)||!value.output.length||value.output.length>300)throw new Error('نتيجة غير صالحة.');
 let total=0;const output=value.output.map(s=>{if(typeof s!=='string'||s.length>2000)throw new Error('سطر نتيجة غير صالح.');total+=s.length;return s;});
 if(total>60000)throw new Error('النتيجة أكبر من الحد المسموح.');
 return {inputs,output,savedAt:value.savedAt};
}
export function encodeRecord(id,inputs,output,savedAt){const envelope={schema:SCHEMA,toolId:id,savedAt:savedAt||new Date().toISOString(),inputs,output};validateRecord(envelope,id);return JSON.stringify(envelope,null,2);}
export function decodeRecord(text,id){if(typeof text!=='string'||text.length>130000)throw new Error('السجل أكبر من الحد المسموح.');let v;try{v=JSON.parse(text)}catch{throw new Error('سجل JSON غير صالح.')}return validateRecord(v,id);}
