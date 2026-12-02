// Tests for the home planner logic (recurrence, auto-reset, week plan, money, validation).
import * as P from './src/shell/planner-store.ts';
let n=0,fail=[];const eq=(a,b,m)=>{n++;if(JSON.stringify(a)!==JSON.stringify(b))fail.push(`${m}: got ${JSON.stringify(a)} want ${JSON.stringify(b)}`)};
const mk=(o)=>P.newTask({roomId:'r',name:'x',freq:'daily',start:'2026-12-02',...o});
// 2026-12-02 is a Wednesday
eq(P.weekdayOf('2026-12-02'),3,'weekday of Wed');
eq(P.addMonths('2026-01-31',1),'2026-02-28','month clamp');
eq(P.addMonths('2026-11-30',3),'2027-02-28','quarter clamp');
eq(P.addMonths('2026-12-15',1),'2027-01-15','month year rollover');
// daily: auto reset next day
let t=mk();eq(P.statusOf(t,'2026-12-02').status,'today','daily due today');
t={...t,lastDone:'2026-12-02'};eq(P.statusOf(t,'2026-12-02').status,'done','daily done today');
eq(P.statusOf(t,'2026-12-03').status,'today','daily resets next day');
eq(P.statusOf(t,'2026-12-05').status,'overdue','daily overdue after skipped days');
// weekly anchored to weekday (Friday=5)
t=mk({freq:'weekly',weekday:5});eq(P.nextDue(t),'2026-12-04','weekly first Friday');
eq(P.statusOf(t,'2026-12-02').status,'later','weekly later before Friday');
t={...t,lastDone:'2026-12-04'};eq(P.nextDue(t),'2026-12-11','weekly next Friday after done');
t={...t,lastDone:'2026-12-06'};eq(P.nextDue(t),'2026-12-11','weekly late tick stays anchored');
// every N days, monthly, quarterly are relative to completion
t=mk({freq:'every',everyDays:10,lastDone:'2026-12-02'});eq(P.nextDue(t),'2026-12-12','every 10 days');
t=mk({freq:'monthly',lastDone:'2026-12-31'});eq(P.nextDue(t),'2027-01-31','monthly');
t=mk({freq:'quarterly',lastDone:'2026-12-02'});eq(P.nextDue(t),'2027-03-02','quarterly');
// once
t=mk({freq:'once',lastDone:'2026-12-02'});eq(P.nextDue(t),'','once finished');eq(P.statusOf(t,'2026-12-09').status,'done','once stays done');
// snooze
t=mk();t={...t,snoozeUntil:'2026-12-04'};eq(P.statusOf(t,'2026-12-02').status,'later','snoozed hidden');eq(P.statusOf(t,'2026-12-04').status,'today','snooze ends');
// mark / undo
let p=P.emptyPlanner();p.rooms=[{id:'r',name:'المطبخ',icon:'🍳'}];const tk=mk({id:'t1'});p.tasks=[tk];
p=P.markDone(p,'t1','2026-12-02');eq(p.tasks[0].lastDone,'2026-12-02','markDone');eq(p.history.length,1,'history added');
p=P.markDone(p,'t1','2026-12-02');eq(p.history.length,1,'double tick ignored');
p=P.undoDone(p,'t1','2026-12-02');eq(p.tasks[0].lastDone,'','undo restores');eq(p.history.length,0,'undo history');
// week plan
p=P.emptyPlanner();p.rooms=[{id:'r',name:'a',icon:''}];
p.tasks=[mk({id:'d'}),mk({id:'w',freq:'weekly',weekday:5}),mk({id:'m',freq:'monthly',lastDone:'2026-11-30'})];
const ids=day=>P.tasksOnDay(p,day,'2026-12-02').map(x=>x.t.id).sort();
eq(ids('2026-12-02'),['d'],'today list');
eq(ids('2026-12-03'),['d'],'thursday');
eq(ids('2026-12-04'),['d','w'],'friday has weekly');
eq(ids('2026-12-05'),['d'],'saturday');
eq(ids('2026-12-09'),['d'],'next wed daily only');
eq(ids('2026-12-11'),['d','w'],'next friday weekly again');
p.tasks=[mk({id:'m',freq:'monthly',lastDone:'2026-11-08'})];eq(ids('2026-12-08'),['m'],'monthly shows on its date');eq(ids('2026-12-07'),[],'monthly not before');
p.tasks=[mk({id:'o',start:'2026-11-20'})];eq(P.tasksOnDay(p,'2026-12-02','2026-12-02')[0].overdue,true,'overdue flagged');
// money
eq(P.parseAmount('٢٥٠٫٥'),250.5,'arabic digits');eq(P.parseAmount('abc'),null,'bad amount');eq(P.parseAmount('0'),null,'zero rejected');eq(P.parseAmount('12.345'),null,'3 decimals rejected');
p=P.emptyPlanner();p.budget=1000;p.expenses=[{id:'1',date:'2026-12-01',amount:100.1,cat:'طعام',note:''},{id:'2',date:'2026-12-02',amount:50.2,cat:'طعام',note:''},{id:'3',date:'2026-11-30',amount:999,cat:'أخرى',note:''}];
const mt=P.monthTotals(p,'2026-12');eq(mt.total,150.3,'month total');eq(mt.byCat,{'طعام':150.3},'by cat');eq(mt.left,849.7,'budget left');
// starter + normalize round trip + hostile input
const s=P.starterPlanner('2026-12-02');eq(s.rooms.length,6,'starter rooms');eq(s.tasks.length>10,true,'starter tasks');
eq(P.normalize(JSON.parse(JSON.stringify(s))).tasks.length,s.tasks.length,'roundtrip');
eq(P.normalize({v:2}),null,'bad version');eq(P.normalize(null),null,'null');
const bad=P.normalize({v:1,rooms:[{id:'r',name:'<b>x</b>'}],tasks:[{id:'a',roomId:'zzz',name:'n',freq:'daily',start:'2026-12-02'},{id:'b',roomId:'r',name:'n',freq:'evil',start:'2026-12-02'},{id:'c',roomId:'r',name:'ok',freq:'daily',start:'bad'},{id:'d',roomId:'r',name:'ok',freq:'daily',start:'2026-12-02',lastDone:'nope'}],expenses:[{id:'e',date:'2026-12-02',amount:-5}]});
eq(bad.tasks.length,1,'only valid task kept');eq(bad.tasks[0].lastDone,'','bad lastDone dropped');eq(bad.expenses.length,0,'negative expense dropped');
// week text
eq(P.weekText(s,'2026-12-02').includes('خطة الأسبوع'),true,'week text');
console.log(JSON.stringify({tests:n,passed:n-fail.length,failed:fail}));if(fail.length)process.exitCode=1;
