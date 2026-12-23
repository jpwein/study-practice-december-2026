import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, StatusBar } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { advance, reset } from './counter.cjs';

export default function App() {
  const [count, setCount] = useState(0);
  return <SafeAreaProvider><SafeAreaView style={styles.root}>
    <StatusBar barStyle="light-content" backgroundColor="#111213" />
    <View style={styles.content}>
      <View style={styles.heading}>
        <Text style={styles.title}>Счётчик Expo</Text>
        <Text style={styles.subtitle}>Проверка отдачи приложения с пользователем</Text>
      </View>
      <View style={styles.counter}>
        <Text accessibilityLabel="Счётчик" accessibilityLiveRegion="polite" style={styles.number} adjustsFontSizeToFit numberOfLines={1}>{count}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Добавить +1" onPress={() => setCount(advance)}
        style={({pressed})=>[styles.button, pressed && styles.pressed]}><Text style={styles.buttonText}>+1</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={() => setCount(reset)} style={({pressed})=>[styles.reset,pressed&&styles.resetPressed]}>
        <Text style={styles.resetText}>Сбросить</Text>
      </Pressable>
    </View>
  </SafeAreaView></SafeAreaProvider>;
}

const styles=StyleSheet.create({
  root:{flex:1,backgroundColor:'#111213',alignItems:'center',justifyContent:'center',padding:24},
  content:{width:'100%',maxWidth:420,alignItems:'center',paddingVertical:28},
  heading:{alignItems:'center',paddingHorizontal:4},
  title:{fontSize:30,fontWeight:'700',color:'#F5F6F3',letterSpacing:-0.8,textAlign:'center'},
  subtitle:{fontSize:14,lineHeight:21,color:'#A5A8A6',marginTop:12,textAlign:'center',maxWidth:290},
  counter:{width:'100%',alignItems:'center',justifyContent:'center',minHeight:174,marginTop:46,marginBottom:32},
  number:{fontSize:112,fontWeight:'300',fontVariant:['tabular-nums'],color:'#F5F6F3',letterSpacing:-4,textAlign:'center',width:'100%'},
  button:{backgroundColor:'#C9FF54',height:66,width:'100%',maxWidth:300,borderRadius:15,alignItems:'center',justifyContent:'center'},
  pressed:{backgroundColor:'#B9E94E',transform:[{scale:0.98}]},
  buttonText:{fontWeight:'700',color:'#111213',fontSize:29,letterSpacing:-1},
  reset:{minHeight:48,marginTop:12,paddingHorizontal:28,alignItems:'center',justifyContent:'center'},
  resetPressed:{opacity:0.65},resetText:{color:'#A5A8A6',fontSize:14,fontWeight:'500'}
});
