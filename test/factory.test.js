import test from 'node:test';
import assert from 'node:assert/strict';
import {observation,species,license,safeURL} from '../src/sources/factory.js';
import {comparable} from '../dist/assets/daily-factory.js';
const sample={indicator:{id:'SP.POP.TOTL'},country:{id:'TR'},countryiso3code:'TUR',date:'2022',value:100,unit:'',obs_status:''};
test('WDI rejects wrong date, property, invalid numbers, unit and geography',()=>{
 const read=x=>observation({...sample,...x},'SP.POP.TOTL','2022');
 assert.equal(read({}).code,'TR');
 for(const x of [{date:'2001'},{indicator:{}},{value:0},{value:NaN},{unit:'km'},{country:{id:'XA'}},{countryiso3code:'DEU'}])assert.throws(()=>read(x));
});
test('comparisons reject uncertainty, ties and mixed metrics',()=>{
 const a={code:'TR',metric:'SP.POP.TOTL',year:'2022',unit:'people',value:100},b={...a,code:'FR',value:150};
 assert.ok(comparable(a,b));
 for(const x of [{code:'TR'},{year:'2023'},{unit:'km'},{metric:'x'},{value:100},{value:102},{uncertainty:60}])assert.ok(!comparable(a,{...b,...x}));
});
test('no arbitrary urls or incomplete evidence',()=>{
 for(const u of ['http://api.worldbank.org','https://upload.wikimedia.org.example.org','https://127.0.0.1','https://user@commons.wikimedia.org/','file:///tmp/a'])assert.throws(()=>safeURL(u));
 assert.throws(()=>license({License:{value:'cc0'}}));
 assert.throws(()=>species({rank:'GENUS'},['Panthera leo','Lion','Aslan']));
});
