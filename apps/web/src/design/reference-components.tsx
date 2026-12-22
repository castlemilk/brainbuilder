import { useId } from "react";

export type AnswerOption = { value: string; label: string; description?: string; disabled?: boolean };
/** Gamma Choice card group adapted to flat answer rows. Selection does not imply assessment. */
export function AnswerGroup({label,description,options,value,onChange,disabled=false,describedBy,hideLabel=false}:{label:string;description?:string;options:readonly AnswerOption[];value:string;onChange:(value:string)=>void;disabled?:boolean;describedBy?:string;hideLabel?:boolean}) {
  const id=useId();
  return <fieldset className="bb-answer-group" disabled={disabled} aria-describedby={[description?`${id}-description`:undefined,describedBy].filter(Boolean).join(" ")||undefined}>
    <legend className={hideLabel?"sr-only":undefined}>{label}</legend>{description&&<p id={`${id}-description`}>{description}</p>}
    <div>{options.map((option,index)=><label key={option.value} className="bb-answer-option" data-selected={value===option.value} data-disabled={disabled||option.disabled}>
      <input type="radio" name={id} value={option.value} checked={value===option.value} disabled={option.disabled} aria-labelledby={`${id}-${index}-label`} aria-describedby={option.description?`${id}-${index}-detail`:undefined} onChange={()=>onChange(option.value)}/>
      <span><strong id={`${id}-${index}-label`}>{option.label}</strong>{option.description&&<span id={`${id}-${index}-detail`}>{option.description}</span>}</span>
    </label>)}</div>
  </fieldset>;
}

/** Position in a preview sequence, not completion or mastery. Gamma's determinate-value principle. */
export function LessonPosition({steps,current,label="Lesson position",compact=false}:{steps:readonly string[];current:number;label?:string;compact?:boolean}) {
  if(!steps.length)return null;
  const position=Number.isInteger(current)?Math.max(0,Math.min(steps.length-1,current)):0;
  return <div className="bb-lesson-position"><progress aria-label={label} aria-valuetext={`Step ${position+1} of ${steps.length}: ${steps[position]}`} max={steps.length} value={position+1}/>{compact?<p>Step {position+1} of {steps.length}</p>:<ol aria-label={`${label} steps`}>{steps.map((step,index)=><li key={index} aria-current={index===position?"step":undefined}><span aria-hidden="true">{index+1}</span>{step}{index===position&&<strong>Current</strong>}</li>)}</ol>}</div>;
}
