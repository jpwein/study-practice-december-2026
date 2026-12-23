import React,{useState,useRef} from 'react';
import {View,Text,TextInput,Pressable,FlatList,StyleSheet,KeyboardAvoidingView,Platform} from 'react-native';
import {SafeAreaView,SafeAreaProvider} from 'react-native-safe-area-context';
import {addTask,toggleTask,removeTask} from './tasks.cjs';
export default function App(){
 const [tasks,setTasks]=useState([{id:0,title:'Изучить React Native',done:true},{id:1,title:'Сделать первое приложение',done:false}]);
 const [input,setInput]=useState('');
 const sequence=useRef(2);
 const add=()=>{if(!input.trim())return;const id=sequence.current++;setTasks(old=>addTask(old,input,id));setInput('')};
 return <SafeAreaProvider><SafeAreaView style={styles.root}><KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={styles.wrap}>
  <Text style={styles.kicker}>МОЙ ПЛАН</Text>
  <Text style={styles.title}>Список дел</Text>
  <Text style={styles.subtitle}>Выполнено {tasks.filter(t=>t.done).length} из {tasks.length}</Text>
  <View style={styles.row}><TextInput accessibilityLabel="Новое дело" style={styles.input} value={input} onChangeText={setInput} placeholder="Добавить дело…" onSubmitEditing={add} returnKeyType="done" maxLength={120}/><Pressable accessibilityRole="button" accessibilityLabel="Добавить дело" onPress={add} style={styles.add}><Text style={styles.addText}>+</Text></Pressable></View>
  <FlatList data={tasks} keyExtractor={t=>String(t.id)} contentContainerStyle={styles.list} ListEmptyComponent={<Text style={styles.subtitle}>Пока дел нет</Text>} renderItem={({item})=><View style={styles.task}>
    <Pressable accessibilityRole="checkbox" accessibilityState={{checked:item.done}} onPress={()=>setTasks(old=>toggleTask(old,item.id))} style={styles.check}><Text style={styles.mark}>{item.done?'✓':'○'}</Text><Text style={[styles.taskText,item.done&&styles.done]}>{item.title}</Text></Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={'Удалить '+item.title} onPress={()=>setTasks(old=>removeTask(old,item.id))} style={styles.remove}><Text style={styles.removeText}>×</Text></Pressable>
  </View>}/>
 </KeyboardAvoidingView></SafeAreaView></SafeAreaProvider>;
}
const styles=StyleSheet.create({
 root:{flex:1,backgroundColor:'#29223c',alignItems:'center',padding:20},
 wrap:{width:'100%',maxWidth:450,marginTop:30,flex:1,backgroundColor:'#f9f4ff',borderRadius:24,padding:22,maxHeight:620},
 kicker:{color:'#875cae',fontSize:12,fontWeight:'800',letterSpacing:2},title:{fontSize:32,fontWeight:'900',color:'#37234d',marginTop:8},
 subtitle:{color:'#765d8c',marginVertical:12},row:{flexDirection:'row',gap:8,alignItems:'center'},
 input:{flex:1,minWidth:0,backgroundColor:'#e9e0f4',borderRadius:12,padding:13,color:'#37234d',fontSize:16},
 add:{padding:11,backgroundColor:'#68488c',borderRadius:12},addText:{color:'white',fontSize:24,fontWeight:'800'},
 list:{paddingVertical:16,gap:9},task:{backgroundColor:'white',borderRadius:11,flexDirection:'row',alignItems:'center',padding:11},
 check:{flex:1,flexDirection:'row',alignItems:'center',gap:9},mark:{color:'#68488c',fontSize:22},taskText:{flex:1,color:'#37234d',fontSize:15},done:{textDecorationLine:'line-through',color:'#9586a8'},remove:{padding:7},removeText:{fontSize:25,color:'#a84f76'}
});
