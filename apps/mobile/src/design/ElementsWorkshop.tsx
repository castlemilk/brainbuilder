import { useMemo, useState } from "react";
import { Animated, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { foundation, searchWindowStudy as study, searchHintItems, studyChoiceItems } from "@brainbuilder/design-system";
import { LearningText as Text } from "../components/LearningText";
import { useReducedMotion } from "../settings/Preferences";
import { useLearningAppearance, type LearningTheme } from "./learning-theme";
import { learningStyles, Button, ChoiceGroup } from "./components";
import { HintDisclosure, TaskCheck, useElementProgress } from "./elements";

type Part="concept"|"hints"|"choices";
/** Native workshop: production primitives, illustrative inputs and no learning writes. */
export function NativeElementsWorkshop({onBack,initialPart="concept"}:{onBack?:()=>void;initialPart?:Part}) {
  const {theme,displayFont}=useLearningAppearance(),{fontScale}=useWindowDimensions(),systemReduced=useReducedMotion();
  const s=useMemo(()=>({...learningStyles(theme,displayFont,fontScale),...styles(theme)}),[theme,displayFont,fontScale]);
  const [part,setPart]=useState<Part>(initialPart),[previewReduced,setPreviewReduced]=useState(false),[index,setIndex]=useState(0),[choices,setChoices]=useState<string[]>([]),[hints,setHints]=useState<string[]>([]);
  const reduced=systemReduced||previewReduced;
  return <SafeAreaView style={{flex:1,backgroundColor:theme.canvas}}><ScrollView contentContainerStyle={{padding:24,gap:24,maxWidth:760,width:"100%",alignSelf:"center"}} keyboardShouldPersistTaps="handled">
    {onBack&&<Button variant="quiet" direction="back" label="Back to design foundations" onPress={onBack}/>}
    <Text accessibilityRole="header" style={s.title}>Elements that explain.</Text><Text style={s.body}>Tactile learning material, quiet controls and motion that helps you follow a change.</Text><Text style={s.note}>These interactive examples do not change your learning records.</Text>
    <ChoiceGroup label="Explore components" choices={[{value:"concept",label:"Learning object"},{value:"hints",label:"Supporting hints"},{value:"choices",label:"Study choices"}]} value={part} onChange={setPart}/>
    <TaskCheck label="Reduce motion in this preview" checked={reduced} disabled={systemReduced} onCheckedChange={setPreviewReduced} reduceMotion={reduced} detail={systemReduced?"Your device or app setting already reduces motion.":reduced?"State changes are immediate. All controls and explanations remain available.":"Try the same components without spatial animation."}/>
    {part==="concept"&&<View style={s.section}><Text accessibilityRole="header" style={s.heading}>Narrow the window</Text><Text style={s.body}>Keep the values in place. Let the changing window explain which possibilities remain.</Text><SearchWindowStudy index={index} onIndexChange={setIndex} reduceMotion={reduced}/></View>}
    {part==="hints"&&<View style={s.section}><Text accessibilityRole="header" style={s.heading}>Reveal the reasoning</Text><Text style={s.body}>Open supporting detail when you want it. Each hint keeps its place beside the concept.</Text><HintDisclosure items={searchHintItems} mode="multiple" openIds={hints} onOpenChange={setHints} reduceMotion={reduced}/></View>}
    {part==="choices"&&<View style={s.section}><Text accessibilityRole="header" style={s.heading}>Choose what to explore</Text><Text style={s.body}>A checked choice means selected, not learned. Labels stay readable and nothing is crossed out.</Text>{studyChoiceItems.map(item=><TaskCheck key={item.id} label={item.label} detail={item.detail} checked={choices.includes(item.id)} onCheckedChange={checked=>setChoices(current=>checked?[...current,item.id]:current.filter(id=>id!==item.id))} reduceMotion={reduced}/>)}<Text accessibilityLiveRegion="polite" style={s.body}>{choices.length?`${choices.length} preview ${choices.length===1?"choice":"choices"} selected.`:"No preview choices selected."}</Text></View>}
  </ScrollView></SafeAreaView>;
}
function NumberTile({value,active,midpoint,found,reduced,columns}:{value:number;active:boolean;midpoint:boolean;found:boolean;reduced:boolean;columns:2|4|8}) {
  const {theme}=useLearningAppearance(),progress=useElementProgress(midpoint,reduced);
  return <Animated.View style={{width:columns===2?"46%":columns===4?"22%":"11%",padding:4,borderWidth:2,borderColor:midpoint?theme.action:"transparent",borderRadius:16,transform:[{translateY:reduced?0:progress.interpolate({inputRange:[0,1],outputRange:[0,-4]})}]}}><View style={{minHeight:68,paddingVertical:16,borderRadius:12,backgroundColor:found?theme.action:active?theme.selection:theme.canvas,alignItems:"center",justifyContent:"center",shadowColor:"#000",shadowOffset:{width:0,height:3},shadowOpacity:.12,shadowRadius:4,elevation:2}}><Text style={{color:found?theme.onAction:active?theme.ink:theme.muted,fontSize:24,lineHeight:34,fontWeight:"600",fontVariant:["tabular-nums"]}}>{value}</Text></View></Animated.View>;
}
function styles(t:LearningTheme){return StyleSheet.create({progress:{flexDirection:"row",gap:6,maxWidth:240,marginVertical:12},mark:{height:4,flex:1,borderRadius:4,backgroundColor:t.divider},array:{flexDirection:"row",flexWrap:"wrap",gap:12,paddingVertical:12},controls:{flexDirection:"row",flexWrap:"wrap",gap:12}});}

/** Controlled teaching-object prototype; uses the same preference policy as other native components. */
export function SearchWindowStudy({index:requestedIndex,onIndexChange,reduceMotion=false}:{index:number;onIndexChange:(index:number)=>void;reduceMotion?:boolean}) {
  const {theme,displayFont}=useLearningAppearance(),{fontScale,width}=useWindowDimensions(),systemReduced=useReducedMotion();
  const s=useMemo(()=>({...learningStyles(theme,displayFont,fontScale),...styles(theme)}),[theme,displayFont,fontScale]);
  const index=Number.isInteger(requestedIndex)&&requestedIndex>=0&&requestedIndex<study.frames.length?requestedIndex:0,frame=study.frames[index],reduced=systemReduced||reduceMotion;
  const remaining=study.values.slice(frame.low,frame.high+1).join(", ");
  return <View style={{gap:12}}><Text accessibilityRole="header" style={s.rowTitle}>{frame.title}</Text><Text style={s.body}>Example step {index+1} of {study.frames.length} · Target {study.target}</Text>
      <View accessibilityRole="progressbar" accessibilityLabel="Example steps" accessibilityValue={{min:1,max:study.frames.length,now:index+1,text:`Step ${index+1} of ${study.frames.length}`}} style={s.progress}>{study.frames.map((_,i)=><View key={i} style={[s.mark,i<=index&&{backgroundColor:theme.action}]}/>)}</View>
      <View accessible accessibilityRole="image" accessibilityLabel={`Sorted values: ${study.values.join(", ")}. Remaining window: ${remaining}. Midpoint ${study.values[frame.mid]}.${frame.found?" Target found.":""}`}><View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={s.array}>{study.values.map((value,i)=><NumberTile key={value} value={value} active={i>=frame.low&&i<=frame.high} midpoint={i===frame.mid} found={frame.found&&i===frame.mid} reduced={reduced} columns={fontScale>=1.3?2:width<640?4:8}/>)}</View></View>
      <Text accessibilityLiveRegion="polite" style={[s.body,fontScale<1.3&&{minHeight:108}]}>{frame.detail}</Text><View style={s.controls}><Button label="Back" variant="secondary" disabled={index===0} onPress={()=>onIndexChange(Math.max(0,index-1))}/><Button label={index===study.frames.length-1?"Start again":"Next comparison"} onPress={()=>onIndexChange(index===study.frames.length-1?0:index+1)}/></View></View>;
}
