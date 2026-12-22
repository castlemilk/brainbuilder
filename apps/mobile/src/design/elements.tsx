import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { foundation, nextHintIds, type HintItem } from "@brainbuilder/design-system";
import { LearningText as Text } from "../components/LearningText";
import { useReducedMotion } from "../settings/Preferences";
import { useLearningAppearance, type LearningTheme } from "./learning-theme";

const curve = foundation.motion.ease.match(/-?\d*\.?\d+/g)!.map(Number);
const easing = Easing.bezier(curve[0],curve[1],curve[2],curve[3]);
/** Bounded state feedback; stop an interrupted animation before starting another. */
export function useElementProgress(active: boolean, reduced: boolean, duration = foundation.motion.settle) {
  const value=useRef(new Animated.Value(active?1:0)).current;
  useEffect(()=>{
    value.stopAnimation();
    if(reduced){value.setValue(active?1:0);return;}
    const animation=Animated.timing(value,{toValue:active?1:0,duration,easing,useNativeDriver:true});
    animation.start();return()=>animation.stop();
  },[active,reduced,duration,value]);
  return value;
}

/** Gamma Task check translated to native checkbox semantics; selection is not completion. */
export function TaskCheck({label,detail,checked,defaultChecked=false,onCheckedChange,disabled=false,reduceMotion=false}:{label:string;detail?:string;checked?:boolean;defaultChecked?:boolean;onCheckedChange?:(checked:boolean)=>void;disabled?:boolean;reduceMotion?:boolean}) {
  const {theme}=useLearningAppearance(),systemReduced=useReducedMotion(),s=useMemo(()=>styles(theme),[theme]);
  const [internal,setInternal]=useState(defaultChecked),[focused,setFocused]=useState(false),selected=checked??internal;
  const progress=useElementProgress(selected,systemReduced||reduceMotion,foundation.motion.fast);
  return <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityHint={detail} accessibilityState={{checked:selected,disabled}} disabled={disabled} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} onPress={()=>{if(checked===undefined)setInternal(!selected);onCheckedChange?.(!selected);}} style={({pressed})=>[s.check,focused&&s.focused,(disabled||pressed)&&s.pressed]}>
    <View style={[s.box,selected&&s.checked]}><Animated.View style={{opacity:progress,transform:[{scale:progress.interpolate({inputRange:[0,1],outputRange:[.85,1]})}]}}><Ionicons name="checkmark" size={18} color={theme.onAction} accessible={false}/></Animated.View></View>
    <View style={s.copy}><Text style={s.label}>{label}</Text>{!!detail&&<Text style={s.detail}>{detail}</Text>}</View>
  </Pressable>;
}
/** Read-only supporting hints; hidden content stays mounted and out of accessibility. */
export function HintDisclosure({items,mode="single",defaultOpen=[],openIds,collapsible=true,onOpenChange,reduceMotion=false}:{items:readonly HintItem[];mode?:"single"|"multiple";defaultOpen?:string[];openIds?:string[];collapsible?:boolean;onOpenChange?:(ids:string[])=>void;reduceMotion?:boolean}) {
  const [internal,setInternal]=useState(defaultOpen),systemReduced=useReducedMotion(),current=openIds??internal;
  return <View>{items.map(item=><HintRow key={item.id} item={item} expanded={current.includes(item.id)} reduced={systemReduced||reduceMotion} toggle={()=>{const next=nextHintIds(current,item.id,mode,collapsible);if(openIds===undefined)setInternal(next);onOpenChange?.(next);}}/>)}</View>;
}
function HintRow({item,expanded,reduced,toggle}:{item:HintItem;expanded:boolean;reduced:boolean;toggle:()=>void}) {
  const {theme}=useLearningAppearance(),s=useMemo(()=>styles(theme),[theme]),progress=useElementProgress(expanded,reduced);
  return <View style={s.hint}><Pressable accessibilityRole="button" accessibilityLabel={item.title} accessibilityState={{expanded}} onPress={toggle} style={({pressed})=>[s.trigger,pressed&&s.pressed]}><Text style={[s.label,{flex:1}]}>{item.title}</Text><Animated.View style={{transform:[{rotate:progress.interpolate({inputRange:[0,1],outputRange:["0deg","90deg"]})}]}}><Ionicons name="chevron-forward" size={18} color={theme.action} accessible={false}/></Animated.View></Pressable><View accessibilityElementsHidden={!expanded} importantForAccessibility={expanded?"auto":"no-hide-descendants"} style={{display:expanded?"flex":"none"}}><Text style={s.hintBody}>{item.content}</Text></View></View>;
}
function styles(t:LearningTheme){return StyleSheet.create({
  check:{minHeight:48,flexDirection:"row",alignItems:"flex-start",gap:12,paddingVertical:16,paddingHorizontal:2,borderBottomWidth:1,borderBottomColor:t.divider,borderWidth:2,borderColor:"transparent",borderRadius:4},
  focused:{borderColor:t.action},box:{width:24,height:24,borderRadius:4,borderWidth:1,borderColor:t.boundary,backgroundColor:t.surface,alignItems:"center",justifyContent:"center",marginTop:2},checked:{backgroundColor:t.action,borderColor:t.action},copy:{flex:1,gap:6},label:{color:t.ink,fontSize:17,lineHeight:26,fontWeight:"600",flexShrink:1},detail:{color:t.muted,fontSize:15,lineHeight:24},pressed:{opacity:.65},
  hint:{borderBottomWidth:1,borderBottomColor:t.divider},trigger:{minHeight:52,paddingVertical:16,gap:16,flexDirection:"row",alignItems:"center"},hintBody:{color:t.muted,fontSize:17,lineHeight:27,paddingBottom:20},
});}
