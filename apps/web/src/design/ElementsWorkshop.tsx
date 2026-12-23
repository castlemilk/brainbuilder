import "./catalogue.css";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "./icons/glyphs";
import { searchWindowStudy as study, searchHintItems, studyChoiceItems } from "@brainbuilder/design-system";
import { usePreferences } from "../settings/Preferences";
import { ActionLink, Button, ChoiceGroup, HintDisclosure, PageHeader, TaskCheck } from "./components";

function useSystemMotion() {
  const [reduced,setReduced] = useState(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(()=>{const media=window.matchMedia("(prefers-reduced-motion: reduce)"),update=()=>setReduced(media.matches);media.addEventListener("change",update);return()=>media.removeEventListener("change",update);},[]);
  return reduced;
}
/** Interactive component reference. All examples are local and write no learning records. */
export function ElementsWorkshop() {
  const [mode,setMode]=useState("system"),[previewReduced,setPreviewReduced]=useState(false),[index,setIndex]=useState(0),[choices,setChoices]=useState<string[]>([]),[hints,setHints]=useState<string[]>([]);
  const {preferences}=usePreferences(),systemReduced=useSystemMotion();
  const enforced=systemReduced||preferences.motion==="reduced",reduced=enforced||previewReduced;
  return <div className="bb-system bb-catalogue bb-elements" data-bb-theme={mode==="system"?undefined:mode} data-bb-motion={reduced?"reduced":"standard"}>
    <aside className="bb-catalogue-nav"><a href="/design-system" className="bb-catalogue-brand">Brainbuilder</a><nav aria-label="Elements reference"><a href="#learning-object">Learning object</a><a href="#supporting-hints">Supporting hints</a><a href="#study-choices">Study choices</a></nav><a href="/design-system/references">Patterns and assets</a><a href="/design-system"><ArrowLeft size={18} aria-hidden="true"/>Design foundations</a></aside>
    <main className="bb-page">
      <PageHeader title="Elements that explain.">Tactile learning material, quiet controls and motion that helps you follow a change.</PageHeader>
      <p>These are interactive examples. They do not change your learning records.</p>
      <ChoiceGroup label="Preview appearance" choices={[{value:"system",label:"System"},{value:"light",label:"Light"},{value:"dark",label:"Dark"}]} value={mode} onChange={setMode}/>
      <TaskCheck label="Reduce motion in this preview" checked={reduced} disabled={enforced} onCheckedChange={setPreviewReduced} detail={enforced?"Your device or app setting already reduces motion.":reduced?"State changes are immediate. All controls and explanations remain available.":"Try the same components without spatial animation."}/>
      <section id="learning-object" className="bb-catalogue-section"><h2>Narrow the window</h2><p>Keep the values in place. Let the changing window explain which possibilities remain.</p>
        <SearchWindowStudy index={index} onIndexChange={setIndex}/>
      </section>
      <section id="supporting-hints" className="bb-catalogue-section"><h2>Reveal the reasoning</h2><p>Open supporting detail when you want it. Each hint keeps its place beside the concept.</p><HintDisclosure items={searchHintItems} mode="multiple" openIds={hints} onOpenChange={setHints}/></section>
      <section id="study-choices" className="bb-catalogue-section"><h2>Choose what to explore</h2><p>A checked choice means selected, not learned. Labels stay readable and nothing is crossed out.</p><div>{studyChoiceItems.map(item=><TaskCheck key={item.id} label={item.label} detail={item.detail} checked={choices.includes(item.id)} onCheckedChange={checked=>setChoices(current=>checked?[...current,item.id]:current.filter(id=>id!==item.id))}/>)}</div><p role="status">{choices.length? `${choices.length} preview ${choices.length===1?"choice":"choices"} selected.`:"No preview choices selected."}</p><ActionLink href="/design-system" variant="quiet"><ArrowLeft size={18} aria-hidden="true"/>Back to design foundations</ActionLink></section>
    </main>
  </div>;
}

/** Controlled prototype: the owner retains the example step through surrounding UI changes. */
export function SearchWindowStudy({index:requestedIndex,onIndexChange}:{index:number;onIndexChange:(index:number)=>void}) {
  const index=Number.isInteger(requestedIndex)&&requestedIndex>=0&&requestedIndex<study.frames.length?requestedIndex:0,frame=study.frames[index];
  const remaining=study.values.slice(frame.low,frame.high+1).join(", ");
  return <div className="bb-search-study">
          <div className="bb-study-heading"><h3>{frame.title}</h3><p>Example step {index+1} of {study.frames.length} · Target {study.target}</p></div>
          <div className="bb-study-progress" aria-hidden="true">{study.frames.map((_,i)=><span key={i} data-current={i<=index}/>)}</div>
          <div className="bb-number-array" role="img" aria-label={`Sorted values: ${study.values.join(", ")}. Remaining window: ${remaining}. Midpoint ${study.values[frame.mid]}.${frame.found?" Target found.":""}`}>
            {study.values.map((value,i)=><span key={value} aria-hidden="true" className="bb-number-tile" data-active={i>=frame.low&&i<=frame.high} data-midpoint={i===frame.mid} data-found={frame.found&&i===frame.mid}>{value}</span>)}
          </div>
          <p className="bb-study-detail" role="status">{frame.detail}</p>
          <div className="bb-study-controls"><Button variant="secondary" disabled={index===0} onClick={()=>onIndexChange(Math.max(0,index-1))}><ArrowLeft size={18} aria-hidden="true"/>Back</Button><Button onClick={()=>onIndexChange(index===study.frames.length-1?0:index+1)}>{index===study.frames.length-1?"Start again":"Next comparison"}{index===study.frames.length-1?<RotateCcw size={18} aria-hidden="true"/>:<ArrowRight size={18} aria-hidden="true"/>}</Button></div>
        </div>;
}
