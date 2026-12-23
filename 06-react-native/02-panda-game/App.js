import React, {useEffect} from 'react';
import {Text,View,Pressable,StyleSheet} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import {Provider,useDispatch,useSelector} from 'react-redux';
import {makeStore,actions,MAX_MISSES} from './game.cjs';
const store=makeStore();
const animals=['🐼','🐱','🐸','🦊','🐰','🐶'];
const next=()=>({animal:animals[Math.floor(Math.random()*animals.length)],position:Math.floor(Math.random()*9)});
function Game(){
 const game=useSelector(s=>s.game),dispatch=useDispatch();
 const playing=game.phase==='playing';
 useEffect(()=>{
  if(!playing) return;
  dispatch(actions.spawn(next()));
  const timer=setInterval(()=>dispatch(actions.spawn(next())),1500);
  return ()=>clearInterval(timer);
 },[playing,dispatch]);
 return <SafeAreaView style={styles.screen}><View style={styles.wrap}>
  <Text style={styles.eyebrow}>EXPO × REDUX</Text>
  <Text style={styles.title}>Береги панду!</Text>
  <Text style={styles.desc}>Нажимай на зверят, но не трогай панду. Четыре промаха — конец игры.</Text>
  <View style={styles.stats}><Text style={styles.stat}>Очки: {game.score}</Text><Text style={styles.stat}>Ошибки: {game.misses}/{MAX_MISSES}</Text></View>
  <View style={styles.grid}>{Array.from({length:9},(_,i)=>{
   const t=game.target?.position===i?game.target:null;
   return <Pressable key={i} accessibilityRole="button" accessibilityLabel={t?t.animal:'Пустая клетка'} disabled={!playing} onPress={()=>dispatch(t?actions.tap(t.id):actions.empty())} style={styles.cell}><Text style={styles.animal}>{t?t.animal:'·'}</Text></Pressable>;
  })}</View>
  <Text style={styles.message}>{game.phase==='lost'?'Игра окончена!':playing?'Следи за полем…':'Готов к игре?'}</Text>
  <Pressable accessibilityRole="button" style={styles.button} onPress={()=>dispatch(playing?actions.stop():actions.start())}><Text style={styles.buttonText}>{playing?'Остановить':game.phase==='lost'?'Попробовать снова':'Играть'}</Text></Pressable>
 </View></SafeAreaView>;
}
export default function App(){return <Provider store={store}><SafeAreaProvider><Game/></SafeAreaProvider></Provider>}
const styles=StyleSheet.create({
 screen:{flex:1,backgroundColor:'#183c33',alignItems:'center',justifyContent:'center',padding:18},
 wrap:{width:'100%',maxWidth:440,padding:22,backgroundColor:'#eef5df',borderRadius:22},
 eyebrow:{fontSize:12,letterSpacing:2,fontWeight:'800',color:'#446b46'},
 title:{fontSize:32,fontWeight:'900',color:'#234b3a',marginVertical:8},
 desc:{color:'#435d4c',lineHeight:21},
 stats:{flexDirection:'row',justifyContent:'space-between',marginVertical:16},
 stat:{fontSize:15,fontWeight:'800',color:'#234b3a'},
 grid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:8},
 cell:{width:'31%',aspectRatio:1,backgroundColor:'#d6e7c6',borderRadius:12,alignItems:'center',justifyContent:'center'},
 animal:{fontSize:36,color:'#8ca283'},message:{textAlign:'center',marginVertical:15,fontWeight:'700',color:'#234b3a'},
 button:{backgroundColor:'#285b41',padding:15,alignItems:'center',borderRadius:12},buttonText:{color:'white',fontWeight:'800',fontSize:16}
});
