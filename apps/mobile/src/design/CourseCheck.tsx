import { useEffect, useState } from "react";
import { AccessibilityInfo, View } from "react-native";
import type { CourseCheckResult, QuizBlock } from "@brainbuilder/courseware";
import { LearningText as Text } from "../components/LearningText";
import { AnswerGroup } from "./reference-components";
import { Button } from "./components";
import { useLearningAppearance } from "./learning-theme";

/** Native course assessment shares the explicit-check contract with web. */
export function CourseCheck({block,result,onAnswer}:{block:QuizBlock;result?:CourseCheckResult;onAnswer:(quizId:string,optionId:string)=>void}) {
  const {theme,displayFont}=useLearningAppearance();const [selection,setSelection]=useState(""),[draft,setDraft]=useState(false);const visible=draft?undefined:result;
  useEffect(()=>{if(visible)AccessibilityInfo.announceForAccessibility(visible.feedback);},[visible]);
  return <View style={{gap:16,padding:20,backgroundColor:theme.surface,borderWidth:1,borderColor:theme.divider,borderRadius:16}}><Text accessibilityRole="header" style={{fontFamily:displayFont,color:theme.ink,fontSize:24,lineHeight:32,fontWeight:"600"}}>{block.question}</Text><AnswerGroup label={block.question} hideLabel options={block.options.map(option=>({value:option.id,label:option.label}))} value={selection} onChange={value=>{setSelection(value);setDraft(true);}}/><Button label="Check answer" disabled={!selection||!draft} onPress={()=>{setDraft(false);onAnswer(block.id,selection);}}/><Text accessibilityLiveRegion="polite" style={{padding:16,borderRadius:12,fontSize:17,lineHeight:27,color:visible?visible.correct?theme.success:theme.danger:theme.muted,backgroundColor:visible?visible.correct?theme.successSurface:theme.dangerSurface:theme.canvas}}>{visible?visible.feedback:`Worth ${block.xp} XP — choose an answer, then check your reasoning.`}</Text></View>;
}
