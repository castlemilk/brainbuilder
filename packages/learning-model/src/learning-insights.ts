import type { AdaptiveState, MicroLesson } from "./adaptive";
import { localStudyDate } from "./adaptive";
import { activityCalendar, activityDateLabel, practiceDay } from "./activity-calendar";
import { offsetStudyDate } from "./daily-goals";
import { learningRecord } from "./learning-record";

export type InsightRange = 7 | 30;
export type InsightsView = "insights" | "statistics";
export type InsightsLocation = { view: InsightsView; range?: InsightRange; metric?: string };
export const insightCopy = {
  intro: "See the practice you’ve recorded.",
  statistics: "Totals from the records on this device.",
  scope: "These figures describe recorded activity, not lasting understanding. Idea checks and confidence choices count as practice; course completions and feed scrolling are separate.",
  records: "Saved idea counters and retained dates can cover different periods. Dates without idea records cannot identify which ideas were practiced.",
  local: "Calculated on this device. Up to 365 learning dates are retained; older activity may be outside the date views. Records do not sync between devices.",
  minimum: "Some older records contain learning days without complete practice totals. “At least” marks a minimum, not an exact total.",
};
export const statisticDefinitions = [
  {id:"practices",singular:"practice",plural:"practices",suffix:"recorded",title:"Recorded practices",meaning:"Practices count after an idea’s checks and confidence choice. Repeats count.",coverage:"The total uses saved idea counters and the minimum shown by retained learning dates. It remains a lower bound when older daily totals are incomplete or the counters cannot cover the retained minimum. It is not a time-filtered total.",action:"learn"},
  {id:"ideas",singular:"idea",plural:"ideas",suffix:"with practice records",title:"Ideas with practice records",meaning:"Each saved idea record with at least one practice counts once, however often you return to it.",coverage:"Counts can include ideas that are no longer available. A learning date without an idea record cannot identify an idea.",action:"progress"},
  {id:"repeated",singular:"idea",plural:"ideas",suffix:"practiced again",title:"Ideas practiced again",meaning:"An idea counts here after at least two recorded practices. The practices can happen on the same day.",coverage:"This counts ideas with saved practice records, not the number of repeat sessions or a measure of recall.",action:"progress"},
  {id:"sessions",singular:"micro session",plural:"micro sessions",suffix:"finished",title:"Micro sessions finished",meaning:"A planned micro session counts after every idea’s checks and confidence choice are finished. Each session counts once.",coverage:"Leaving a session early does not finish it. Course lesson completions and feed viewing are tracked separately.",action:"learn"},
  {id:"days",singular:"learning day",plural:"learning days",suffix:"retained",title:"Learning days retained",meaning:"A retained local calendar date with recorded practice counts once, regardless of the daily goal or practice total.",coverage:"Up to 365 learning dates are retained. Future dates are excluded. This is not an all-time history.",action:"activity"},
  {id:"reviews",singular:"available review",plural:"available reviews",suffix:"",title:"Available reviews",meaning:"An available idea is counted when its saved practice record says its next review is due.",coverage:"Only distinct ideas currently available in the built-in or imported library count. Review dates are suggestions, not a test of understanding.",action:"progress"},
] as const;
export const insightNumber = (count:number,exact=true) => `${exact?"":"At least "}${count.toLocaleString()}`;
export function insightDateSpan(start:string,end:string){const label=(date:string)=>new Date(`${date}T12:00:00`).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"});return start===end?label(start):`${label(start)} – ${label(end)}`;}
export function learningInsights(state:AdaptiveState,lessons:MicroLesson[],range:InsightRange=7,now=Date.now()) {
  const today=localStudyDate(now),start=offsetStudyDate(today,1-range),calendar=activityCalendar(state,undefined,now);
  const days=Array.from({length:range},(_,i)=>practiceDay(state,offsetStudyDate(start,i)));
  const practices=days.reduce((sum,day)=>sum+day.count,0),exact=days.every(day=>day.exact),learningDays=days.filter(day=>day.practiced).length;
  const groupSize=range===7?1:7;
  const rows=Array.from({length:Math.ceil(range/groupSize)},(_,index)=>{
    const group=days.slice(index*groupSize,(index+1)*groupSize),first=group[0].date,last=group[group.length-1].date,count=group.reduce((sum,day)=>sum+day.count,0),complete=group.every(day=>day.exact);
    return{start:first,end:last,count,exact:complete,label:first===last?new Date(`${first}T12:00:00`).toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"}):insightDateSpan(first,last),accessibleLabel:first===last?activityDateLabel(first):`${activityDateLabel(first)} – ${activityDateLabel(last)}`,value:insightNumber(count,complete)};
  });
  const maxCount=Math.max(0,...rows.map(row=>row.count));
  const records=Object.values(state.concepts).filter(record=>Number.isInteger(record.attempts)&&record.attempts>0),counterTotal=records.reduce((sum,record)=>sum+record.attempts,0),dateMinimum=calendar.history.reduce((sum,day)=>sum+day.count,0);
  const total=Math.max(counterTotal,dateMinimum),totalExact=calendar.history.every(day=>day.exact)&&counterTotal>=dateMinimum;
  const available=[...new Map(lessons.map(lesson=>[lesson.id,lesson])).values()],due=learningRecord(available,state,now).dueCount;
  const values=[total,records.length,records.filter(record=>record.attempts>=2).length,state.completedSessions,calendar.history.length,due];
  const statistics=statisticDefinitions.map((definition,index)=>({...definition,count:values[index],exact:index!==0||totalExact,value:insightNumber(values[index],index!==0||totalExact),recordLabel:`${insightNumber(values[index],index!==0||totalExact)} ${values[index]===1?definition.singular:definition.plural}${definition.suffix?" "+definition.suffix:""}`}));
  return{today,start,range,learningDays,practices,exact,practiceLabel:`${insightNumber(practices,exact)} ${practices===1?"practice":"practices"} in this period`,dateSpan:insightDateSpan(start,today),rows:rows.map(row=>({...row,fraction:maxCount?row.count/maxCount:0})),maxCount,statistics,due,hasRecords:total>0||calendar.history.length>0||state.completedSessions>0};
}
export function insightsPath(location:InsightsLocation){const base=location.metric?`/insights/statistics/${location.metric}`:location.view==="statistics"?"/insights/statistics":"/insights";return base+(location.range===30?"?range=30":"");}
