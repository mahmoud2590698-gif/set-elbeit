// Local Food-101 recognition mapped onto the leftover names used by tool 8.
export const foodClasses=['apple_pie','baby_back_ribs','baklava','beef_carpaccio','beef_tartare','beet_salad','beignets','bibimbap','bread_pudding','breakfast_burrito','bruschetta','caesar_salad','cannoli','caprese_salad','carrot_cake','ceviche','cheesecake','cheese_plate','chicken_curry','chicken_quesadilla','chicken_wings','chocolate_cake','chocolate_mousse','churros','clam_chowder','club_sandwich','crab_cakes','creme_brulee','croque_madame','cup_cakes','deviled_eggs','donuts','dumplings','edamame','eggs_benedict','escargots','falafel','filet_mignon','fish_and_chips','foie_gras','french_fries','french_onion_soup','french_toast','fried_calamari','fried_rice','frozen_yogurt','garlic_bread','gnocchi','greek_salad','grilled_cheese_sandwich','grilled_salmon','guacamole','gyoza','hamburger','hot_and_sour_soup','hot_dog','huevos_rancheros','hummus','ice_cream','lasagna','lobster_bisque','lobster_roll_sandwich','macaroni_and_cheese','macarons','miso_soup','mussels','nachos','omelette','onion_rings','oysters','pad_thai','paella','pancakes','panna_cotta','peking_duck','pho','pizza','pork_chop','poutine','prime_rib','pulled_pork_sandwich','ramen','ravioli','red_velvet_cake','risotto','samosa','sashimi','scallops','seaweed_salad','shrimp_and_grits','spaghetti_bolognese','spaghetti_carbonara','spring_rolls','steak','strawberry_shortcake','sushi','tacos','takoyaki','tiramisu','tuna_tartare','waffles'];
const leftover={
  fried_rice:'رز',risotto:'رز',paella:'رز',bibimbap:'رز',
  greek_salad:'خضار',caesar_salad:'خضار',beet_salad:'خضار',caprese_salad:'خضار',seaweed_salad:'خضار',edamame:'خضار',
  chicken_curry:'دجاج',chicken_wings:'دجاج',chicken_quesadilla:'دجاج',
  spaghetti_bolognese:'مكرونة',spaghetti_carbonara:'مكرونة',macaroni_and_cheese:'مكرونة',lasagna:'مكرونة',ravioli:'مكرونة',pad_thai:'مكرونة',gnocchi:'مكرونة',
  garlic_bread:'خبز',bruschetta:'خبز',
  cheese_plate:'جبنة',grilled_cheese_sandwich:'جبنة',
  french_fries:'بطاطس',poutine:'بطاطس'
};
export function mapDish(label){return leftover[label]||''}
export function pickLeftovers(scores,limit=0.45){
  const ranked=scores.map((score,i)=>({label:foodClasses[i],score,name:mapDish(foodClasses[i])})).sort((a,b)=>b.score-a.score);
  const top=ranked[0];
  if(!top||top.score<limit||!top.name)return {names:[],top,ranked:ranked.slice(0,5)};
  return {names:[top.name],top,ranked:ranked.slice(0,5)};
}
function softmax(logits){
  const max=Math.max(...logits), exp=logits.map(v=>Math.exp(v-max)), sum=exp.reduce((a,b)=>a+b,0);
  return exp.map(v=>v/sum);
}
async function tensorFromBlob(blob){
  const bitmap=await createImageBitmap(blob);
  try{
    const scale=256/Math.min(bitmap.width,bitmap.height);
    const w=Math.max(224,Math.round(bitmap.width*scale)), h=Math.max(224,Math.round(bitmap.height*scale));
    const canvas=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    const g=canvas.getContext('2d'); g.drawImage(bitmap,0,0,w,h);
    const left=Math.floor((w-224)/2), top=Math.floor((h-224)/2);
    const {data}=g.getImageData(left,top,224,224);
    const input=new Float32Array(3*224*224), mean=[0.485,0.456,0.406], std=[0.229,0.224,0.225];
    for(let i=0,p=0;i<data.length;i+=4,p++){
      input[p]=(data[i]/255-mean[0])/std[0];
      input[p+224*224]=(data[i+1]/255-mean[1])/std[1];
      input[p+2*224*224]=(data[i+2]/255-mean[2])/std[2];
    }
    return input;
  }finally{bitmap.close()}
}
let session;
async function runtime(){
  if(session)return session;
  const path=new URL('./food-v1/',document.baseURI).href;
  const ort=await import(/* @vite-ignore */ path+'ort.wasm.min.mjs');
  ort.env.wasm.wasmPaths=path;
  ort.env.wasm.numThreads=1;
  session=await ort.InferenceSession.create(path+'model.onnx',{executionProviders:['wasm']});
  session.ort=ort;
  return session;
}
export async function looksFromBlob(blob){
  const model=await runtime();
  const input=await tensorFromBlob(blob);
  const tensor=new model.ort.Tensor('float32',input,[1,3,224,224]);
  const output=await model.run({[model.inputNames[0]]:tensor});
  const logits=Array.from(output[model.outputNames[0]].data);
  return pickLeftovers(softmax(logits));
}
