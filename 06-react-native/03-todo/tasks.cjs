function addTask(list, text, id) {
 const title=text.trim();
 if(!title) return list;
 return [...list,{title,id,done:false}];
}
function toggleTask(list,id) {return list.map(t=>t.id===id?{...t,done:!t.done}:t);}
function removeTask(list,id) {return list.filter(t=>t.id!==id);}
module.exports={addTask,toggleTask,removeTask};
