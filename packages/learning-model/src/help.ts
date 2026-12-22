export type HelpCategory = "all" | "learning" | "device";
export type HelpTarget = "browse" | "saved" | "progress" | "reminders" | "motion" | "settings";
export type HelpArticle = { id:string; title:string; summary:string; category:Exclude<HelpCategory,"all">; keywords:string; sections:{title:string;body:string;nativeBody?:string}[]; action:{label:string;target:HelpTarget;webPath:string} };
export const helpCategories = [{id:"all",label:"All"},{id:"learning",label:"Learning"},{id:"device",label:"Your device"}] as const;
export const helpArticles:HelpArticle[] = [
  {id:"finding-lessons",title:"Finding lessons",summary:"Search courses, paths, lessons and labs.",category:"learning",keywords:"browse search filter subjects query",sections:[
    {title:"Start with a question",body:"Open Browse and enter a topic or a few words. Search checks every word and ignores case and accents."},
    {title:"Narrow the results",body:"Choose Courses, Paths, Lessons or Labs, then use Subjects if you want a narrower list. Clear search keeps your filters. Clear filters returns to all learning."},
    {title:"Keep exploring",body:"Open a result to learn or practice. When you return from a lesson to Browse, your search and filters are kept. Show more results reveals the next group."}
  ],action:{label:"Browse learning",target:"browse",webPath:"/browse"}},
  {id:"saved-learning",title:"Saved learning",summary:"Find and revisit saved ideas.",category:"learning",keywords:"bookmark library save later remove",sections:[
    {title:"Keep an idea close",body:"Choose Save for later during a learning session. Saved learning keeps a link to the idea so you can return to it."},
    {title:"Find it again",body:"Open Saved in the main navigation, then choose an idea to revisit it.",nativeBody:"Open Progress in the main navigation, then choose Saved. Select an idea to revisit it."},
    {title:"Remove a saved idea",body:"Use Remove in Saved learning, or Remove from Saved during the session. Removing a bookmark does not erase your practice record. Saved ideas stay on this device and do not sync between devices."}
  ],action:{label:"Open your learning",target:"saved",webPath:"/library"}},
  {id:"progress",title:"Progress",summary:"Understand practice records and review dates.",category:"learning",keywords:"practice review records sessions course completion",sections:[
    {title:"Read your record",body:"Progress shows completed sessions, ideas practiced and ideas ready to review. Review dates help you return after a gap; practice records are not a measure of lasting understanding."},
    {title:"Keep course progress",body:"The course keeps its own lesson record. Opening an idea or saving a bookmark does not complete it."},
    {title:"If a record is missing",body:"Check that you are using the same app or browser on the same device. Learning records do not currently sync between devices. If a storage warning appears, new changes may last only for this visit."}
  ],action:{label:"Open Progress",target:"progress",webPath:"/progress"}},
  {id:"reminders",title:"Reminders",summary:"Choose days, time and in-app delivery.",category:"device",keywords:"notifications inbox schedule time days push",sections:[
    {title:"Choose your schedule",body:"Open Reminders from the notifications inbox. Turn on In-app reminders, choose at least one day and enter a 24-hour time such as 18:00. Save changes starts the schedule from that moment; Cancel changes discards your draft."},
    {title:"Where reminders appear",body:"Reminders appear in the inbox when you visit it, while it is open, or when you return to it. Push notifications, email and lock-screen delivery are not available. The schedule follows device local time."},
    {title:"Keep the inbox quiet",body:"Only the latest missed reminder is added when you return. Mark as read changes its unread state; Dismiss removes it. Turning reminders off stops new reminders and keeps the existing inbox."}
  ],action:{label:"Open Reminders",target:"reminders",webPath:"/settings/reminders"}},
  {id:"motion",title:"Motion",summary:"Reduce animations and use device settings.",category:"device",keywords:"accessibility display text size dark appearance animations",sections:[
    {title:"Choose quieter movement",body:"Open Animation preferences in Settings. Choose Reduce animations for still transitions and manual walkthrough controls, then Save changes."},
    {title:"Follow your device",body:"Your device’s reduced-motion setting always applies. Follow device does not switch off that accessibility setting."},
    {title:"Make text comfortable",body:"Use your browser’s zoom to enlarge the web app.",nativeBody:"Brainbuilder follows your device appearance and text size. Change these in your device settings; the app supports dark appearance and enlarged text."}
  ],action:{label:"Open Motion",target:"motion",webPath:"/settings/preferences"}},
  {id:"your-data",title:"Your data",summary:"Understand local storage and save warnings.",category:"device",keywords:"offline storage saved error account profile sync privacy",sections:[
    {title:"On this device",body:"Learning records, saved ideas, profile details, preferences and reminders are kept separately on this device. Learning records and saved ideas do not currently sync between devices."},
    {title:"If a save fails",body:"A warning explains when changes are available only for the current visit. Keep Brainbuilder open while you copy any words you need. Existing unreadable data is preserved rather than overwritten."},
    {title:"Before clearing app data",body:"Clearing browser storage or deleting app data can remove local records. Help does not include a cloud restore or account recovery service. Prepare a support report if you need to explain a problem; your learning records are not attached automatically."}
  ],action:{label:"Open Settings",target:"settings",webPath:"/settings"}}
];
const normalize=(text:string)=>text.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
export function searchHelp(query:string,category:HelpCategory="all") { const words=normalize(query).trim().split(/\s+/).filter(Boolean);return helpArticles.filter(a=>(category==="all"||a.category===category)&&words.every(word=>normalize([a.title,a.summary,a.keywords,...a.sections.map(s=>s.title+" "+s.body+" "+(s.nativeBody??""))].join(" ")).includes(word))); }
export const supportTopics=["App problem","Learning content","Something else"] as const;
export type SupportDraft={topic:typeof supportTopics[number];happened:string;expected:string};
export const emptySupportDraft=():SupportDraft=>({topic:"App problem",happened:"",expected:""});
export function supportDraftError(d:SupportDraft){if(!d.happened.trim())return "Describe what happened before reviewing your report.";if(d.happened.length>2000||d.expected.length>1000)return "Keep what happened under 2,000 characters and what you expected under 1,000.";return "";}
export function supportReport(d:SupportDraft,platform:string){return `Brainbuilder support report\n\nTopic: ${d.topic}\nPlatform: ${platform}\n\nWhat happened?\n${d.happened.trim()}\n\nWhat did you expect?\n${d.expected.trim()||"Not provided"}`;}
export const supportEmail="ben.ebsworth@gmail.com";
export function supportEmailUrl(report:string){return `mailto:${supportEmail}?subject=${encodeURIComponent("Brainbuilder support report")}&body=${encodeURIComponent(report)}`;}
export const supportContactNote="Email opens a draft in your mail app. Review it there before sending.";
export const supportPrivacyNote="Only your words and the platform name go into the report. Your profile and learning records are not attached. Nothing is sent automatically.";
