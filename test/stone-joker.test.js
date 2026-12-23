import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
const joker=Function('shuffle',html.slice(html.indexOf('function useStoneJoker'),html.indexOf('function stoneJokerHtml'))+';return useStoneJoker')(a=>a.reverse());
test('2:2 keeps the answer and only works on one of five questions per stone',()=>{
  for(let a=0;a<4;a++)for(let chosen=0;chosen<5;chosen++){
    const j={},q={a,o:['a','b','c','d']};
    for(let i=0;i<5;i++){
      const state={};
      if(i<chosen)continue;
      assert.equal(joker(j,state,q),i===chosen);
      if(i===chosen){
        assert.equal(new Set(state.eliminated).size,2);
        assert.ok(!state.eliminated.includes(a));
        assert.equal(joker(j,state,q),false);
      }
    }
    assert.equal(joker(JSON.parse(JSON.stringify(j)),{},q),false);
    assert.equal(joker({}, {fb:true},q),false);
    assert.equal(joker({}, {},q),true);
  }
});
