const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const memory=new Map(),listeners={};
const stub={addEventListener(){},classList:{toggle(){}},setAttribute(){},hidden:true};
const ctx=vm.createContext({console,URLSearchParams,URL,Date,JSON,Number,String,Boolean,Array,Object,Set,Promise,Blob,FormData,location:{hash:'#home'},history:{replaceState(){}},window:{addEventListener(){},scrollTo(){}},localStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)},document:{querySelector:()=>stub,querySelectorAll:()=>[],addEventListener:(type,fn)=>{(listeners[type]??=[]).push(fn)},body:{classList:{toggle(){}}}},setTimeout:()=>0,clearTimeout(){},fetch:async()=>({ok:true,json:async()=>({ok:true})})});
vm.runInContext(fs.readFileSync(path.join(__dirname,'dist/app.js'),'utf8'),ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'dist/account.js'),'utf8').replace(/boot\(\);\s*$/,''),ctx);
vm.runInContext("profile={name:'<script>alert(1)</script>',email:'test@example.test',specialty:'Кардіологія',city:'Київ'};accountState={saved:[2],registrations:[{id:1}],history:[2],read:[2],quizResults:[{score:3,date:'2026-10-28T00:00:00Z'}],settings:{interests:['Кардіологія'],largeText:true},notes:{2:'<b>Нотатка</b>'}};saved=[2]",ctx);
for(const section of ['overview','profile','saved','events','history','learning','settings']){
 const html=vm.runInContext('accountPage('+JSON.stringify(section)+')',ctx);
 assert.ok(html.includes('Особистий кабінет'),section);assert.ok(!html.includes('<script>alert(1)</script>'),section);
 assert.ok(html.includes('href="#account/'+section+'"'),section);
}
assert.ok(vm.runInContext("accountPage('saved')",ctx).includes('Серце у фокусі'));
assert.ok(vm.runInContext("accountPage('events')",ctx).includes('data-cancel-event="1"'));
assert.ok(vm.runInContext("accountPage('learning')",ctx).includes('3 / 3'));
assert.ok(vm.runInContext("accountPage('profile')",ctx).includes('&lt;script&gt;'));
vm.runInContext('profile=null;accountState=null;saved=[]',ctx);
assert.ok(vm.runInContext("accountPage('overview')",ctx).includes('Увійдіть'));
for(const fn of ['home()','eventsPage()','library()','toolsPage()','bmi()','quizPage()',"authPage('signup')","authPage('login')",'article(1)','article(999)','eventPage(1)','eventPage(999)']){
 assert.ok(vm.runInContext(fn,ctx).length>50,fn);
}
console.log('PASS: 7 account sections, guest access, saved/event/learning state, HTML escaping, 12 public page renderers.');
