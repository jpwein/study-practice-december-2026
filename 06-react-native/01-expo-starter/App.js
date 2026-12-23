import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { advance, reset } from './counter.cjs';
export default function App() {
  const [count, setCount] = useState(0);
  return <SafeAreaProvider><SafeAreaView style={styles.root}>
    <View style={styles.card}>
      <Text style={styles.kicker}>УЧЕБНАЯ ПРАКТИКА / 01</Text>
      <Text style={styles.title}>Привет, Expo!</Text>
      <Text style={styles.subtitle}>Первое универсальное приложение на React Native.</Text>
      <View style={styles.counter}><Text style={styles.label}>Счётчик нажатий</Text><Text accessibilityLabel="Счётчик" style={styles.number}>{count}</Text></View>
      <Pressable accessibilityRole="button" onPress={() => setCount(advance)} style={styles.button}><Text style={styles.buttonText}>Добавить +1</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={() => setCount(reset)} style={styles.reset}><Text style={styles.resetText}>Сбросить</Text></Pressable>
      <Text style={styles.foot}>Одна кодовая база · Android · iOS · Web</Text>
    </View>
  </SafeAreaView></SafeAreaProvider>;
}
const styles=StyleSheet.create({
 root:{ flex:1,backgroundColor:'#101b2d',alignItems:'center',justifyContent:'center',padding:24 },
 card:{ width:'100%',maxWidth:420,backgroundColor:'#f1f5fb',padding:28,borderRadius:26 },
 kicker:{fontSize:12,letterSpacing:2,color:'#1d6580',fontWeight:'700'},
 title:{fontSize:34,fontWeight:'900',color:'#14263b',marginTop:16},
 subtitle:{fontSize:16,lineHeight:24,color:'#536579',marginTop:8},
 counter:{backgroundColor:'#e1ebf7',alignItems:'center',padding:24,borderRadius:18,marginVertical:24},
 label:{fontSize:14,color:'#435b75'},number:{fontSize:68,fontWeight:'800',color:'#173d63'},
 button:{backgroundColor:'#174d75',padding:16,borderRadius:13,alignItems:'center'},
 buttonText:{fontWeight:'700',color:'#fff',fontSize:16},
 reset:{padding:16,alignItems:'center'},resetText:{color:'#164d75',fontWeight:'600'},foot:{color:'#64758a',fontSize:12,textAlign:'center'}
});
