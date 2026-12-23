import React, {useEffect} from 'react';
import {Text,View,Pressable,StyleSheet,ScrollView,useWindowDimensions} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import {Provider,useDispatch,useSelector} from 'react-redux';
import {makeStore,actions,MAX_MISSES} from './game.cjs';

const store=makeStore();
const animals=['🐼','🐱','🐸','🦊','🐰','🐶'];
const next=()=>({animal:animals[Math.floor(Math.random()*animals.length)],position:Math.floor(Math.random()*9)});
const names={'🐼':'Панда','🐱':'Кот','🐸':'Лягушка','🦊':'Лиса','🐰':'Кролик','🐶':'Пёс'};

function Bamboo({right=false}) {
 return <View pointerEvents="none" accessible={false} style={[styles.bamboo,right?styles.bambooRight:styles.bambooLeft]}>
  <View style={[styles.stem,{left:10, height:159, top:15}]}>
   {[32,66,100,134].map(top=><View key={top} style={[styles.node,{top}]}/>)}
  </View>
  <View style={[styles.stem,{left:28,height:117,top:60,opacity:.57}]}>
   {[22,53,84].map(top=><View key={top} style={[styles.node,{top}]}/>)}
  </View>
  <View style={[styles.leaf,{top:24,left:17,transform:[{rotate:'-28deg'}]}]}/>
  <View style={[styles.leaf,{top:56,left:-7,transform:[{rotate:'31deg'}]}]}/>
  <View style={[styles.leaf,{top:98,left:34,transform:[{rotate:'-32deg'}]}]}/>
  <View style={[styles.leaf,{top:127,left:7,transform:[{rotate:'35deg'}]}]}/>
 </View>;
}

function BambooFrame({active}) {
 // A restrained four-stalk frame: stems overlap neatly at the rounded corners.
 const stalk=active?'#a5bc99':'#d4e1cd';
 const outline=active?'#829c76':'#c1d2b9';
 const joint=active?'#75916b':'#adbfA4';
 return <View pointerEvents="none" accessible={false} style={styles.tileFrame}>
  {['top','bottom','left','right'].map(side=>{
   const horizontal=side==='top'||side==='bottom';
   return <View key={side} style={[styles.tileStalk,horizontal?styles.tileHorizontal:styles.tileVertical,{[side]:0,backgroundColor:stalk,borderColor:outline}]}>
    {[27,67].map(pct=><View key={pct} style={[styles.tileJoint,horizontal?{left:pct+'%',top:-1,width:2,height:5}:{top:pct+'%',left:-1,width:5,height:2},{backgroundColor:joint}]}/>)}
   </View>;
  })}
 </View>;
}

function Animal({animal}) {
 const panda=animal==='🐼', rabbit=animal==='🐰', dog=animal==='🐶', frog=animal==='🐸', fox=animal==='🦊';
 return <View accessible={false} style={styles.animalWrap}>
  <View style={styles.faceArea}>
   {[false,true].map(right=><View key={String(right)} style={[
    styles.ear,right?styles.earRight:styles.earLeft,
    rabbit&&styles.rabbitEar,dog&&styles.dogEar,frog&&styles.frogEar,(fox||animal==='🐱')&&styles.pointEar,
    panda&&styles.blackEar
   ]}/>)}
   <View style={[styles.face,fox&&styles.foxFace,frog&&styles.frogFace]}>
    <View style={[styles.eye,panda&&styles.patch,styles.eyeLeft]}/>
    <View style={[styles.eye,panda&&styles.patch,styles.eyeRight]}/>
    <View style={[styles.nose,frog&&{width:3,height:3}]}/>
    <View style={styles.mouth}/>
   </View>
  </View>
  <Text style={styles.animalLabel}>{names[animal]}</Text>
 </View>;
}

function Game(){
 const game=useSelector(s=>s.game),dispatch=useDispatch();
 const playing=game.phase==='playing';
 const {width,height}=useWindowDimensions();
 const landscape=width>=580 && width>height*1.05;
 const short=height<740;
 const gameWidth=Math.min(378,Math.max(190,height-180),Math.floor(width*.47));
 const portraitWidth=Math.min(378,Math.max(230,height-440),Math.max(180,width-44));
 const panelWidth=landscape?gameWidth:portraitWidth;
 const cellSize=Math.floor((panelWidth-16)/3);
 useEffect(()=>{
  if(!playing) return;
  dispatch(actions.spawn(next()));
  const timer=setInterval(()=>dispatch(actions.spawn(next())),1500);
  return ()=>clearInterval(timer);
 },[playing,dispatch]);
 return <SafeAreaView style={styles.screen}>
  <Bamboo/><Bamboo right/>
  <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
  <View style={[styles.wrap,landscape?styles.landscape:{maxWidth:portraitWidth}]}>
   <View style={landscape?styles.infoColumn:undefined}>
   <View style={[styles.header,short&&{paddingBottom:14}]}>
    <Text style={styles.eyebrow}>МИНИ-ИГРА  /  01</Text>
    <Text style={[styles.title,short&&styles.shortTitle]}>Береги{'\n'}панду!</Text>
    <View style={styles.accentLine}/>
    <Text style={styles.desc}>Лови зверят, но не трогай панду. Четыре промаха — конец игры.</Text>
   </View>
   <View style={[styles.stats,short&&{marginBottom:12}]}>
    <View style={styles.statBlock}>
     <Text style={styles.statLabel}>ОЧКИ</Text>
     <Text accessibilityLabel={`Очки: ${game.score}`} style={styles.stat}>{String(game.score).padStart(2,'0')}</Text>
    </View>
    <View style={styles.divider}/>
    <View style={styles.statBlock}>
     <Text style={styles.statLabel}>ОШИБКИ</Text>
     <Text accessibilityLabel={`Ошибки: ${game.misses}/${MAX_MISSES}`} style={styles.stat}>{game.misses}<Text style={styles.statMax}> / {MAX_MISSES}</Text></Text>
    </View>
   </View>
   </View>
   <View style={{width:panelWidth,flexShrink:0}}>
   <View style={styles.grid}>{Array.from({length:9},(_,i)=>{
    const t=game.target?.position===i?game.target:null;
    return <Pressable key={i} accessibilityRole="button" accessibilityLabel={t?t.animal:'Пустая клетка'} disabled={!playing}
     onPress={()=>dispatch(t?actions.tap(t.id):actions.empty())}
     style={({pressed})=>[styles.cell,{width:cellSize,height:cellSize},t&&styles.activeCell,pressed&&styles.pressedCell]}>
     <BambooFrame active={!!t}/>
     {t?<Animal animal={t.animal}/>:<View style={styles.emptyDot}/>}
    </Pressable>;
   })}</View>
   <Text accessibilityLiveRegion="polite" style={styles.message}>{game.phase==='lost'?'Игра окончена!':playing?'Следи за полем…':'Готов к игре?'}</Text>
   <Pressable accessibilityRole="button" style={({pressed})=>[styles.button,pressed&&styles.buttonPressed]} onPress={()=>dispatch(playing?actions.stop():actions.start())}>
    <Text style={styles.buttonText}>{playing?'Остановить':game.phase==='lost'?'Попробовать снова':'Играть'}</Text>
    <Text style={styles.arrow}>{playing?'■':'→'}</Text>
   </Pressable>
   <View style={styles.footer}><View style={styles.footerDot}/><Text style={styles.footerText}>СОСРЕДОТОЧЬСЯ · БЕРЕГИ ПАНДУ</Text></View>
   </View>
  </View>
  </ScrollView>
 </SafeAreaView>;
}
export default function App(){return <Provider store={store}><SafeAreaProvider><Game/></SafeAreaProvider></Provider>}
const ink='#151915',green='#72886c';
const styles=StyleSheet.create({
 screen:{flex:1,backgroundColor:'#fafbf8',overflow:'hidden'},
 scroll:{flex:1,width:'100%'},
 scrollContent:{flexGrow:1,alignItems:'center',justifyContent:'center',paddingHorizontal:22,paddingVertical:12},
 wrap:{width:'100%',maxWidth:378},
 landscape:{maxWidth:790,flexDirection:'row',alignItems:'center',columnGap:36},
 infoColumn:{flex:1,minWidth:0},
 header:{paddingBottom:20},
 eyebrow:{fontSize:10,letterSpacing:2.2,fontWeight:'700',color:green},
 title:{fontSize:48,lineHeight:48,letterSpacing:-2.2,fontWeight:'900',color:ink,marginTop:13},
 shortTitle:{fontSize:39,lineHeight:40},
 accentLine:{width:30,height:3,backgroundColor:'#a9bda2',borderRadius:2,marginTop:14,marginBottom:12},
 desc:{color:'#515751',fontSize:14,lineHeight:21,maxWidth:310},
 stats:{flexDirection:'row',borderTopWidth:1,borderBottomWidth:1,borderColor:'#dde3da',marginBottom:17,paddingVertical:12},
 statBlock:{flex:1,paddingHorizontal:6},
 divider:{width:1,backgroundColor:'#dde3da',marginRight:18},
 statLabel:{fontSize:10,letterSpacing:1.5,color:'#657061',fontWeight:'700'},
 stat:{fontSize:30,fontWeight:'700',color:ink,lineHeight:36,fontVariant:['tabular-nums']},
 statMax:{fontSize:18,fontWeight:'500',color:'#7e897b'},
 grid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:8},
 cell:{backgroundColor:'#fff',borderRadius:11,alignItems:'center',justifyContent:'center'},
 activeCell:{backgroundColor:'#eaf0e6'},
 pressedCell:{backgroundColor:'#d4e2ce'},
 tileFrame:{position:'absolute',top:0,bottom:0,left:0,right:0},
 tileStalk:{position:'absolute',borderWidth:1,borderRadius:4},
 tileHorizontal:{left:2,right:2,height:5},
 tileVertical:{top:2,bottom:2,width:5},
 tileJoint:{position:'absolute',borderRadius:1},
 emptyDot:{width:4,height:4,borderRadius:2,backgroundColor:'#d7ded4'},
 animalWrap:{alignItems:'center',justifyContent:'center'},
 faceArea:{width:54,height:44,alignItems:'center',justifyContent:'flex-end'},
 ear:{position:'absolute',height:18,width:18,top:0,backgroundColor:'#fff',borderColor:ink,borderWidth:2,borderRadius:8},
 earLeft:{left:2},earRight:{right:2},
 blackEar:{backgroundColor:ink,borderRadius:10},
 rabbitEar:{height:25,width:12,top:-6,borderRadius:9},
 dogEar:{height:25,width:14,top:6,backgroundColor:ink,borderRadius:7},
 frogEar:{top:0,borderRadius:9,backgroundColor:'#cbdcc4'},
 pointEar:{borderRadius:3,transform:[{rotate:'45deg'}]},
 face:{width:46,height:36,borderRadius:19,borderWidth:2,borderColor:ink,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},
 foxFace:{borderBottomLeftRadius:25,borderBottomRightRadius:25},
 frogFace:{backgroundColor:'#e0ebdc'},
 eye:{position:'absolute',top:12,width:4,height:5,borderRadius:3,backgroundColor:ink},
 eyeLeft:{left:10},eyeRight:{right:10},
 patch:{top:9,width:9,height:11,borderRadius:5},
 nose:{backgroundColor:ink,height:4,width:6,borderRadius:3,marginTop:7},
 mouth:{width:7,height:4,borderBottomWidth:1,borderColor:ink,borderRadius:4},
 animalLabel:{fontSize:10,color:'#465643',fontWeight:'600',marginTop:3},
 message:{textAlign:'center',marginVertical:13,fontSize:13,fontWeight:'600',color:'#585f55'},
 button:{backgroundColor:ink,paddingVertical:15,paddingHorizontal:18,borderRadius:8,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
 buttonPressed:{backgroundColor:'#354735'},
 buttonText:{color:'#fff',fontWeight:'700',fontSize:15},
 arrow:{color:'#b8c9b0',fontSize:18,fontWeight:'600'},
 footer:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:6,marginTop:14},
 footerDot:{width:5,height:5,borderRadius:3,backgroundColor:'#91a88b'},
 footerText:{color:'#7a8575',fontSize:9,letterSpacing:1.1,fontWeight:'600'},
 bamboo:{position:'absolute',width:63,height:190,opacity:.45},
 bambooLeft:{left:0,bottom:0,transform:[{rotate:'-8deg'}]},
 bambooRight:{right:0,top:0,transform:[{rotate:'171deg'}]},
 stem:{position:'absolute',width:5,backgroundColor:'#c7d7bf',borderRadius:3},
 node:{position:'absolute',height:2,width:7,left:-1,backgroundColor:'#91ac86',borderRadius:1},
 leaf:{position:'absolute',width:30,height:9,backgroundColor:'#a5bd9b',borderTopLeftRadius:26,borderBottomRightRadius:26,borderTopRightRadius:2,borderBottomLeftRadius:2},
});
