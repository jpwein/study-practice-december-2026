const { test }=require('node:test');
const assert=require('node:assert/strict');
const {makeStore,actions}=require('../game.cjs');
const spawn=(store,animal)=>store.dispatch(actions.spawn({animal,position:0}));
const state=store=>store.getState().game;
test('correct animal scores and cannot double-score',()=>{
 const s=makeStore();s.dispatch(actions.start());spawn(s,'🐱');
 const id=state(s).target.id;s.dispatch(actions.tap(id));s.dispatch(actions.tap(id));
 assert.equal(state(s).score,1);
});
test('panda ends game if tapped; expires safely',()=>{
 const s=makeStore();s.dispatch(actions.start());spawn(s,'🐼');spawn(s,'🐼');
 assert.equal(state(s).misses,0); s.dispatch(actions.tap(state(s).target.id));
 assert.equal(state(s).phase,'lost');
});
test('four misses end game and restart resets',()=>{
 const s=makeStore();s.dispatch(actions.start());for(let i=0;i<4;i++)s.dispatch(actions.empty());
 assert.equal(state(s).phase,'lost');s.dispatch(actions.start());assert.equal(state(s).misses,0);
});
test('expired ordinary animal counts as miss',()=>{
 const s=makeStore();s.dispatch(actions.start());spawn(s,'🐱');spawn(s,'🐼');assert.equal(state(s).misses,1);
});
