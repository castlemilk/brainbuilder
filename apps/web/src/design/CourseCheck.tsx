import { useId, useState } from "react";
import type { CourseCheckResult, QuizBlock } from "@brainbuilder/courseware";
import { AnswerGroup, Button } from "./components";

/** Selection is a draft. Only the explicit check calls the existing course scorer. */
export function CourseCheck({block,result,onAnswer}:{block:QuizBlock;result?:CourseCheckResult;onAnswer:(quizId:string,optionId:string)=>void}) {
  const [selection,setSelection]=useState(""),[draft,setDraft]=useState(false);const feedbackId=useId();const visible=draft?undefined:result;
  return <article id={block.id} className="course-check-block bb-course-check" data-result={visible?visible.correct?"correct":"incorrect":"unchecked"}><h2>{block.question}</h2><AnswerGroup label={block.question} hideLabel options={block.options.map(option=>({value:option.id,label:option.label}))} value={selection} onChange={value=>{setSelection(value);setDraft(true);}} describedBy={feedbackId}/><Button disabled={!selection||!draft} onClick={()=>{setDraft(false);onAnswer(block.id,selection);}}>Check answer</Button><p id={feedbackId} role="status" className="bb-course-feedback" data-result={visible?visible.correct?"correct":"incorrect":"pending"}>{visible?visible.feedback:`Worth ${block.xp} XP — choose an answer, then check your reasoning.`}</p></article>;
}
