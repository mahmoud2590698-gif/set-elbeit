// One-based table numbers and zero-based field positions. All sources use
// the first column of a preceding table. Never infer a link from user data.
type Link = [targetTable:number, column:number, sourceTable:number];
export const links:Record<number,Link[]>={};
function connect(ids:number[],...rules:Link[]){
  for(const id of ids) links[id]=[...(links[id]??[]),...rules];
}
connect([6,48,64,73,80,82,90,233,250,253,281,296,308,359,367,371,382,398,403,600,669,730,763,824,850,894,954,960,970,999,1003],[2,0,1]);
connect([59,65,66,91,92,97,101,102,108,146,147,160,199,212,221,225,228,230,236,311,322,340,343,372,384,389,390,400,401,406,408,410,428,434,593,599,605,620,621,622,626,684,697,723,725,733,734,737,747,767,895,917,935],[2,1,1]);
connect([199,389],[3,0,2]);
connect([228,417,434],[3,1,2]);
connect([236,763],[3,1,1]);
connect([311],[3,0,1]);
connect([394],[3,0,1],[3,1,2],[4,2,1],[4,3,2]);
connect([379],[3,0,1],[3,1,2]);
connect([725],[3,0,2]);
connect([730],[3,1,1]);
connect([387],[2,2,1],[3,2,1],[3,4,2]);
connect([329],[2,2,1],[3,1,2],[3,2,1]);
connect([631,640,666,965],[3,0,2],[3,1,1]);
connect([393],[2,4,1],[3,1,2]);
connect([593],[4,1,1],[4,2,3]);

export function linkedChoices(id:number,tables:string[][][]){
  const choices=new Map<string,string[]>();
  for(const [table,column,source] of links[id]??[]){
    const values=tables[source-1].map(row=>row[0]?.trim()).filter(Boolean);
    if(values.length) choices.set(table+'-'+column,[...new Set(values)]);
  }
  return choices;
}
