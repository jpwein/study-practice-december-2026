import React, {useState,useRef} from 'react';
import {View,Text,TextInput,Pressable,FlatList,StyleSheet,KeyboardAvoidingView,Platform,StatusBar} from 'react-native';
import {SafeAreaView,SafeAreaProvider} from 'react-native-safe-area-context';
import {addTask,toggleTask,removeTask} from './tasks.cjs';

const lineColor=(i)=>['#F0EDE4','#E5E1D6','#DDD9CB'][Math.min(i,2)];
export default function App(){
  const [tasks,setTasks]=useState([{id:0,title:'Изучить React Native',done:true},{id:1,title:'Сделать первое приложение',done:false}]);
  const [input,setInput]=useState('');
  const sequence=useRef(2);
  const add=()=>{if(!input.trim())return;const id=sequence.current++;setTasks(old=>addTask(old,input,id));setInput('')};
  return <SafeAreaProvider><SafeAreaView style={styles.root}>
    <StatusBar barStyle="dark-content" backgroundColor="#FBF9F2" />
    <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={styles.paper}>
      <View style={styles.header}>
        <Text style={styles.kicker}>МОИ ЗАПИСИ</Text>
        <Text style={styles.title}>Список дел</Text>
        <Text style={styles.subtitle}>Выполнено {tasks.filter(t=>t.done).length} из {tasks.length}</Text>
        <View style={styles.inputRow}>
          <TextInput accessibilityLabel="Новое дело" style={styles.input} value={input} onChangeText={setInput}
            placeholder="Новое дело…" placeholderTextColor="#96958D" onSubmitEditing={add} returnKeyType="done" maxLength={120}/>
          <Pressable accessibilityRole="button" accessibilityLabel="Добавить дело" onPress={add}
            style={({pressed})=>[styles.add,pressed&&styles.pressed]}><Text style={styles.addText}>+</Text></Pressable>
        </View>
      </View>
      <FlatList data={tasks} keyExtractor={t=>String(t.id)}
        contentContainerStyle={styles.list} style={styles.listArea}
        ListEmptyComponent={<Text style={styles.empty}>Пока дел нет</Text>}
        ListFooterComponent={<View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {Array.from({length:Math.max(8-tasks.length,3)},(_,i)=><View key={i} style={[styles.blank,{borderColor:lineColor(tasks.length+i)}]}/>)}
        </View>}
        renderItem={({item,index})=><View style={[styles.task,{borderColor:lineColor(index)}]}>
          <Pressable accessibilityRole="checkbox" accessibilityState={{checked:item.done}} onPress={()=>setTasks(old=>toggleTask(old,item.id))}
            style={styles.check}>
            <View style={[styles.checkbox,item.done&&styles.checkDone]}><Text style={styles.mark}>{item.done?'✓':''}</Text></View>
            <Text style={[styles.taskText,item.done&&styles.done]}>{item.title}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={'Удалить '+item.title} onPress={()=>setTasks(old=>removeTask(old,item.id))}
            style={styles.remove}><Text style={styles.removeText}>×</Text></Pressable>
        </View>}/>
    </KeyboardAvoidingView>
  </SafeAreaView></SafeAreaProvider>;
}

const styles=StyleSheet.create({
  root:{flex:1,backgroundColor:'#FBF9F2',alignItems:'center'},
  paper:{width:'100%',maxWidth:520,flex:1,backgroundColor:'#FBF9F2'},
  header:{paddingHorizontal:32,paddingTop:50,paddingBottom:14},
  kicker:{color:'#817F74',fontSize:11,fontWeight:'600',letterSpacing:2.2},
  title:{fontSize:40,lineHeight:49,fontWeight:'400',fontFamily:Platform.OS==='android'?'serif':'Georgia',color:'#2B332E',marginTop:12},
  subtitle:{color:'#827E70',fontSize:13,marginTop:9,letterSpacing:.2},
  inputRow:{flexDirection:'row',alignItems:'center',marginTop:34,borderBottomWidth:1,borderBottomColor:'#C4C3B4',paddingBottom:7},
  input:{flex:1,minWidth:0,paddingVertical:10,paddingRight:12,fontSize:17,color:'#303D36'},
  add:{width:39,height:39,borderRadius:8,alignItems:'center',justifyContent:'center',backgroundColor:'#303D36'},
  addText:{color:'#FBF9F2',fontSize:28,fontWeight:'300',lineHeight:31},
  pressed:{opacity:.65},
  listArea:{flex:1},
  list:{paddingHorizontal:32,paddingTop:5,paddingBottom:24},
  task:{flexDirection:'row',alignItems:'center',minHeight:60,borderBottomWidth:1},
  check:{flex:1,flexDirection:'row',alignItems:'center',gap:12,minHeight:60,paddingVertical:9},
  checkbox:{width:20,height:20,borderWidth:1.3,borderColor:'#A09D89',borderRadius:3,alignItems:'center',justifyContent:'center'},
  checkDone:{borderColor:'#536651',backgroundColor:'#536651'},
  mark:{color:'#FBF9F2',fontSize:17,lineHeight:19,fontWeight:'600'},
  taskText:{flex:1,color:'#303D36',fontSize:16,lineHeight:23},
  done:{textDecorationLine:'line-through',color:'#969487'},
  remove:{width:36,minHeight:48,alignItems:'flex-end',justifyContent:'center'},
  removeText:{fontSize:22,fontWeight:'300',color:'#A09D89'},
  blank:{height:60,borderBottomWidth:1},
  empty:{color:'#9A988A',fontSize:15,minHeight:60,paddingTop:22}
});
