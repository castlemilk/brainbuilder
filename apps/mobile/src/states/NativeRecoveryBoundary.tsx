import { Component,Fragment,useState,type ReactNode } from "react";
import { Linking,ScrollView,StyleSheet,View,useWindowDimensions } from "react-native";
import { SafeAreaProvider,SafeAreaView,initialWindowMetrics } from "react-native-safe-area-context";
import { screenStates,supportEmail } from "@brainbuilder/learning-model";
import { useLearningAppearance } from "../design/learning-theme";
import { LearningText as Text } from "../components/LearningText";
import { NativeScreenState,NativeStateNotice } from "./NativeScreenState";
export class NativeRecoveryBoundary extends Component<{children:ReactNode},{failed:boolean;attempt:number}>{
 state={failed:false,attempt:0};static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<Recovery onRetry={()=>this.setState(s=>({failed:false,attempt:s.attempt+1}))}/>:<Fragment key={this.state.attempt}>{this.props.children}</Fragment>;}
}
function Recovery({onRetry}:{onRetry:()=>void}){const{theme}=useLearningAppearance(),{width,height}=useWindowDimensions(),[notice,setNotice]=useState("");async function email(){try{await Linking.openURL(`mailto:${supportEmail}?subject=Brainbuilder%20support`);setNotice("Email draft opened. Review it in your mail app before sending.");}catch{setNotice(`Email could not open. You can copy this address: ${supportEmail}`);}}
 return <SafeAreaProvider initialMetrics={initialWindowMetrics??{frame:{x:0,y:0,width,height},insets:{top:0,right:0,bottom:0,left:0}}}><SafeAreaView style={{flex:1,backgroundColor:theme.canvas}}><ScrollView contentContainerStyle={s.content}><View style={s.inner}><Text style={[s.brand,{color:theme.ink}]}>brainbuilder</Text><NativeScreenState kind="error" {...screenStates.screenError} action={{label:"Try again",onPress:onRetry}} secondary={{label:"Email support",onPress:()=>void email()}}/><Text selectable style={[s.body,{color:theme.muted}]}>Support: {supportEmail}</Text>{!!notice&&<NativeStateNotice>{notice}</NativeStateNotice>}</View></ScrollView></SafeAreaView></SafeAreaProvider>;
}
const s=StyleSheet.create({content:{flexGrow:1,justifyContent:"center",padding:24},inner:{width:"100%",maxWidth:760,alignSelf:"center"},brand:{fontSize:20,lineHeight:28,fontWeight:"600",marginBottom:24},body:{fontSize:17,lineHeight:26}});
