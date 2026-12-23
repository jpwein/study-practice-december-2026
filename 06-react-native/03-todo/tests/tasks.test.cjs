const { test }=require('node:test');
const assert=require('node:assert/strict');
const {addTask,toggleTask,removeTask}=require('../tasks.cjs');
test('create, toggle, delete',()=>{
 const original=[];const added=addTask(original,'  Test  ',1);
 assert.deepEqual(added,[{title:'Test',id:1,done:false}]);
 assert.equal(original.length,0);assert.equal(toggleTask(added,1)[0].done,true);
 assert.deepEqual(removeTask(added,1),[]);
});
test('blank not added; unknown id unchanged',()=>{
 const list=addTask([],'hello',0);assert.equal(addTask(list,'  ',1),list);
 assert.deepEqual(toggleTask(list,9),list);assert.deepEqual(removeTask(list,9),list);
});
