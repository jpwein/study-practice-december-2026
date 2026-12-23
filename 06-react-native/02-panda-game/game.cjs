const { createSlice, configureStore } = require('@reduxjs/toolkit');
const MAX_MISSES = 4;
const initialState = { phase:'ready',score:0,misses:0,target:null,round:0 };
function miss(state) {
  state.misses++;
  state.target = null;
  if (state.misses >= MAX_MISSES) state.phase = 'lost';
}
const slice=createSlice({
  name:'game',
  initialState,
  reducers:{
    start:()=>({...initialState,phase:'playing'}),
    spawn:(s,{payload})=>{
      if(s.phase!=='playing') return;
      if(s.target && s.target.animal!=='🐼') miss(s);
      if(s.phase==='playing') {
        s.target={...payload,id:++s.round};
      }
    },
    tap:(s,{payload})=>{
      if(s.phase!=='playing'||!s.target||s.target.id!==payload) return;
      if(s.target.animal==='🐼') {s.phase='lost';s.target=null;return;}
      s.score++;s.target=null;
    },
    empty:(s)=>{if(s.phase==='playing') miss(s);},
    stop:(s)=>{s.phase='ready';s.target=null;}
  }
});
const makeStore=()=>configureStore({reducer:{game:slice.reducer}});
module.exports={makeStore,actions:slice.actions,MAX_MISSES};
