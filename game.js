(() => {
"use strict";
const $ = id => document.getElementById(id);
const SAVE_KEY = "my-gas-station-save-v2";
const fuelTypes = [
  {id:"ai92",name:"АИ-92",base:1000,buy:760,color:"#74aef0",emoji:"🟢"},
  {id:"ai95",name:"АИ-95",base:1180,buy:900,color:"#e0b35f",emoji:"🟡"},
  {id:"ai98",name:"АИ-98",base:1390,buy:1080,color:"#c18ee8",emoji:"🟣"},
  {id:"diesel",name:"Дизель",base:1080,buy:820,color:"#8eaaa7",emoji:"⚫"},
  {id:"gas",name:"Газ",base:690,buy:490,color:"#8ecb95",emoji:"🔵"}
];
const services = [
  {id:"pump2",name:"Вторая колонка",desc:"Позволяет одновременно обслуживать ещё одного водителя.",price:52000,icon:"⛽",tag:"ОБОРУДОВАНИЕ",kind:"pump"},
  {id:"shop",name:"Мини-маркет",desc:"Продажа напитков, снеков и товаров в дорогу.",price:78000,icon:"🏪",tag:"ТОРГОВЛЯ",kind:"shop"},
  {id:"coffee",name:"Кофейня",desc:"Горячие напитки и дополнительные покупки клиентов.",price:65000,icon:"☕",tag:"СЕРВИС",kind:"coffee"},
  {id:"wash",name:"Автомойка",desc:"Новый источник дохода и удобство для автомобилистов.",price:105000,icon:"🚿",tag:"АВТОСЕРВИС",kind:"wash"},
  {id:"tire",name:"Шиномонтаж",desc:"Обслуживание колёс и сезонный спрос.",price:118000,icon:"🛞",tag:"АВТОСЕРВИС",kind:"tire"},
  {id:"detail",name:"Детейлинг",desc:"Премиальный уход за автомобилями.",price:155000,icon:"✨",tag:"ПРЕМИУМ",kind:"detail"},
  {id:"ev",name:"Зарядка электромобилей",desc:"Современная зарядная точка для электрокаров.",price:132000,icon:"⚡",tag:"ЭНЕРГИЯ",kind:"ev"},
  {id:"plot",name:"Расширение участка",desc:"Откроет место для новых построек и дополнительных колонок.",price:175000,icon:"🗺️",tag:"ТЕРРИТОРИЯ",kind:"plot"}
];
const employees = [
  {id:"attendant",name:"Заправщик",desc:"Автоматически обслуживает клиентов у свободной колонки.",price:30000,salary:3200,icon:"🧑‍🔧",role:"attendant"},
  {id:"buyer",name:"Закупщик",desc:"Помогает поддерживать запасы топлива. Снижает стоимость закупок на 3%.",price:42000,salary:2600,icon:"📦",role:"buyer"},
  {id:"manager",name:"Менеджер",desc:"Улучшает репутацию и повышает эффективность станции.",price:65000,salary:4500,icon:"👔",role:"manager"}
];
const campaigns = [
  {id:"flyers",name:"Листовки в районе",desc:"Небольшое продвижение поблизости. +20% потока на 90 секунд.",cost:9000,duration:90,icon:"📄",boost:1.2},
  {id:"social",name:"Реклама в интернете",desc:"Привлеки больше водителей через онлайн-рекламу. +45% потока на 120 секунд.",cost:18000,duration:120,icon:"📱",boost:1.45},
  {id:"billboard",name:"Большой билборд",desc:"Заметная реклама вдоль трассы. +70% потока на 150 секунд.",cost:32000,duration:150,icon:"🪧",boost:1.7}
];
const carNames=["Седан","Кроссовер","Такси","Хэтчбек","Минивэн","Внедорожник","Электрокар"];
const carEmojis=["🚗","🚙","🚕","🚘","🚐","🚙","🚗"];
const people=["Артём","Малика","Тимур","София","Даниил","Амина","Ильяс","Лейла","Максим","Самира","Азиз","Марк","Диана","Рустам"];
const fresh=()=>({
 version:2,cash:120000,day:1,minute:0,rep:75,served:0,capacity:300,
 stock:{ai92:100,ai95:30,ai98:10,diesel:25,gas:20},
 prices:Object.fromEntries(fuelTypes.map(f=>[f.id,f.base])),
 pumps:1,buildings:[],staff:[],expanded:false,rival:false,
 customers:[],selected:null,nextId:1,nextArrival:5,running:true,
 filled:0,fillFuel:null,filling:false,advertisingUntil:0,advertisingBoost:1,
 revenue:0,expenses:0,totalRevenue:0,totalExpenses:0,history:[],
 events:["Твоя первая АЗС открыта. Сегодня начинается первый рабочий день."],
 taskRewarded:false,dayServed:0,quests:{cars:0,profit:0}
});
let state=loadState(), toastTimer=null, tickTimer=null, fillTimer=null;
const canvas=$("stationMap"),ctx=canvas.getContext("2d");
const camera={x:0,y:8,zoom:1};
let pointers=new Map(),drag=null,pinchStart=0;
function loadState(){try{const v=JSON.parse(localStorage.getItem(SAVE_KEY));if(v&&v.version===2)return {...fresh(),...v};}catch(e){}return fresh()}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify({...state,version:2}))}catch(e){console.warn("Save failed",e)}}
function money(n){return Math.round(n).toLocaleString("ru-RU")+" сум"}
function fuel(id){return fuelTypes.find(f=>f.id===id)||fuelTypes[0]}
function totalStock(){return Object.values(state.stock).reduce((a,b)=>a+b,0)}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2300)}
function log(message){const t=String(Math.floor(state.minute/60)).padStart(2,"0")+":"+String(state.minute%60).padStart(2,"0");state.events.unshift({time:t,message});state.events=state.events.slice(0,9)}
function finance(message,amount,type){state.history.unshift({day:state.day,time:state.minute,text:message,amount,type});state.history=state.history.slice(0,30);if(type==="in"){state.revenue+=amount;state.totalRevenue+=amount}else{state.expenses+=amount;state.totalExpenses+=amount}}
function currentCustomer(){return state.customers.find(c=>c.id===state.selected)||null}
function nextCustomer(){return {id:state.nextId++,name:people[Math.floor(Math.random()*people.length)],car:Math.floor(Math.random()*carNames.length),fuel:["ai92","ai92","ai92","ai95","ai95","ai98","diesel","gas"][Math.floor(Math.random()*8)],litres:8+Math.floor(Math.random()*15),wait:90,status:"waiting",filled:0,pump:null}}
function activeAds(){return state.advertisingUntil>state.minute}
function freePump(){const busy=state.customers.filter(c=>c.status==="fueling"||c.status==="ready").map(c=>c.pump);for(let i=0;i<state.pumps;i++)if(!busy.includes(i))return i;return -1}
function addCustomer(){if(state.customers.length>=Math.min(8,3+state.pumps*2))return;const c=nextCustomer();state.customers.push(c);if(!state.selected)state.selected=c.id;log("На станцию приехал "+c.name+" · "+carNames[c.car]+".")}
function setTab(tab){document.querySelectorAll(".tab-page").forEach(p=>p.classList.toggle("active",p.id==="tab-"+tab));document.querySelectorAll(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));renderTab(tab);window.scrollTo({top:0,behavior:"smooth"})}
function renderTop(){ $("cashTop").textContent=money(state.cash);$("dayTop").textContent=state.day;$("repTop").textContent=state.rep+"%";$("cashKpi").textContent=money(state.cash);$("fuelKpi").textContent=Math.floor(totalStock())+" / "+state.capacity+" л";$("repKpi").textContent=state.rep+" / 100";$("servedKpi").textContent=state.served;$("fuelBar").style.width=Math.min(100,totalStock()/state.capacity*100)+"%";$("repBar").style.width=state.rep+"%";$("level").textContent=1+Math.floor(state.served/10);$("levelBar").style.width=(state.served%10)*10+"%";$("shiftPill").classList.toggle("paused",!state.running);$("shiftPill").innerHTML="<i></i> "+(state.running?"РАБОТАЕТ":"ПАУЗА");$("pauseBtn").textContent=state.running?"Ⅱ Пауза":"▶ Продолжить"}
function renderQueue(){const box=$("customerList");$("queueCount").textContent=state.customers.length;$("mapVehicleCount").textContent=state.customers.length+" машин на станции";if(!state.customers.length){box.innerHTML='<div class="empty-state"><span>🚗</span><b>Пока нет клиентов</b><small>Машины скоро приедут.</small></div>'}else{box.innerHTML=state.customers.map(c=>'<button class="customer '+(c.id===state.selected?"selected":"")+'" data-customer="'+c.id+'"><span class="car-icon">'+carEmojis[c.car]+'</span><span><strong>'+c.name+' · '+carNames[c.car]+'</strong><small>'+fuel(c.fuel).name+' · '+c.litres+' л · ожидание '+Math.ceil(c.wait/60)+' мин.</small></span><em class="'+(c.status==="fueling"?"fueling":c.status==="ready"?"ready":"")+'">'+(c.status==="fueling"?"ЗАПРАВКА":c.status==="ready"?"ЧЕК":"ОЖИДАЕТ")+'</em></button>').join("")}renderOrder()}
function renderOrder(){
 const c=currentCustomer(),btn=$("holdFuel"),select=$("fuelTypeSelect"),receipt=$("issueReceipt");
 if(!c){
  $("orderStatus").textContent="НЕ ВЫБРАН";
  $("orderDetails").textContent="Выбери автомобиль в очереди.";
  select.disabled=true;select.innerHTML="";
  $("filledLitres").textContent="0.0 / 0 л";
  $("fillBar").style.width="0%";
  btn.disabled=true;btn.textContent="⛽ Удерживай, чтобы заправлять";
  $("fuelHint").textContent="Сначала выбери машину.";
  receipt.disabled=true;
  return;
 }
 const isFueling=c.status==="fueling",isReady=c.status==="ready";
 $("orderStatus").textContent=isReady?"ГОТОВО К ЧЕКУ":isFueling?"ЗАПРАВКА ИДЁТ":c.filled>0?"ЗАПРАВКА ПРИОСТАНОВЛЕНА":"ОЖИДАЕТ";
 $("orderDetails").textContent=c.name+" · "+carNames[c.car]+". Заказ: "+fuel(c.fuel).name+", "+c.litres+" литров.";
 select.disabled=c.status!=="waiting";
 select.innerHTML=fuelTypes.map(f=>'<option value="'+f.id+'" '+(f.id===c.fuel?"selected":"")+'>'+f.name+'</option>').join("");
 $("filledLitres").textContent=c.filled.toFixed(1)+" / "+c.litres+" л";
 $("fillBar").style.width=Math.min(100,c.filled/c.litres*100)+"%";
 btn.disabled=!state.filling&&(c.status!=="waiting"||!state.running||state.stock[c.fuel]<=0||freePump()<0);
 btn.classList.toggle("filling",state.filling);
 btn.textContent=state.filling?"● ИДЁТ ЗАПРАВКА — ОТПУСТИ":isReady?"✓ ЗАПРАВКА ЗАВЕРШЕНА":c.filled>0?"▶ ПРОДОЛЖИТЬ ЗАПРАВКУ":"⛽ Удерживай, чтобы заправлять";
 receipt.disabled=!isReady;
 $("fuelHint").textContent=isReady?"Нужное количество залито. Выдай чек, чтобы отпустить автомобиль.":isFueling?"Заправка выполняется.":!state.running?"Смена приостановлена.":state.stock[c.fuel]<=0?"Нет этого топлива на складе. Закажи поставку.":freePump()<0?"Все колонки заняты.":"Выбери марку топлива и удерживай кнопку до отметки заказа.";
}
function renderStock(){const total=totalStock();$("stockSummary").innerHTML=fuelTypes.map(f=>'<div class="stock-line"><span>'+f.name+'</span><div class="mini-track"><i style="width:'+Math.min(100,state.stock[f.id]/state.capacity*100)+'%;background:'+f.color+'"></i></div><b>'+Math.floor(state.stock[f.id])+' л</b></div>').join("");}
function renderEvents(){$("eventLog").innerHTML=state.events.slice(0,6).map(e=>typeof e==="string"?'<div class="event-item">• '+e+'</div>':'<div class="event-item"><time>'+e.time+'</time>'+e.message+'</div>').join("")}
function renderGoal(){$("dayGoal").textContent="Обслужи "+5+" автомобилей";$("goalCount").textContent=Math.min(5,state.dayServed)+" / 5";$("goalBar").style.width=Math.min(100,state.dayServed/5*100)+"%"}
function renderStation(){renderTop();renderQueue();renderStock();renderEvents();renderGoal();drawMap()}
function renderTab(tab){if(tab==="station")return; if(tab==="prices")renderPrices();if(tab==="build")renderBuild();if(tab==="staff")renderStaff();if(tab==="marketing")renderMarketing();if(tab==="finance")renderFinance();if(tab==="tasks")renderTasks()}
function renderPrices(){$("fuelManagement").innerHTML=fuelTypes.map(f=>'<article class="fuel-card"><div class="fuel-card-head"><h3>'+f.emoji+' '+f.name+'</h3><small>Закупка: '+money(f.buy)+'/л</small></div><div class="fuel-price"><span>Твоя цена продажи</span><b>'+money(state.prices[f.id])+'/л</b></div><div class="price-controls"><button data-price="'+f.id+'" data-delta="-10">−</button><output>'+money(state.prices[f.id])+'</output><button data-price="'+f.id+'" data-delta="10">+</button></div><div class="stock-line" style="margin-top:10px"><span>Остаток</span><div class="mini-track"><i style="width:'+Math.min(100,state.stock[f.id]/state.capacity*100)+'%;background:'+f.color+'"></i></div><b>'+Math.floor(state.stock[f.id])+' л</b></div></article>').join("");$("supplierList").innerHTML=fuelTypes.map(f=>'<div class="supplier-row"><div><b>'+f.name+' · 50 литров</b><small>'+money(f.buy*50)+' · на складе '+Math.floor(state.stock[f.id])+' л</small></div><button data-buy="'+f.id+'" '+(state.cash<f.buy*50||totalStock()+50>state.capacity?"disabled":"")+'>Заказать · '+money(f.buy*50)+'</button></div>').join("")}
function renderBuild(){$("buildOverview").innerHTML='<article><small>Топливные колонки</small><b>'+state.pumps+'</b></article><article><small>Постройки и сервисы</small><b>'+state.buildings.length+'</b></article><article><small>Вместимость склада</small><b>'+state.capacity+' л</b></article>';$("buildGrid").innerHTML=services.map(x=>{let owned=x.kind==="pump"?state.pumps>1:state.buildings.includes(x.id);let blocked=x.kind==="plot"&&state.expanded;return '<article class="build-card"><div class="build-art">'+x.icon+'</div><small>'+x.tag+'</small><h3>'+x.name+'</h3><p>'+x.desc+'</p><strong>'+money(x.price)+'</strong><button data-build="'+x.id+'" class="'+(owned||blocked?"owned":"")+'" '+(owned||blocked||state.cash<x.price?"disabled":"")+'>'+(owned||blocked?"УЖЕ ОТКРЫТО":"Построить")+'</button></article>'}).join("");$("buyRival").disabled=state.rival||state.cash<1500000||!state.expanded;$("buyRival").textContent=state.rival?"СТАНЦИЯ ВЫКУПЛЕНА":"Выкупить станцию";}
function renderStaff(){$("staffStats").innerHTML='<article><small>СОТРУДНИКОВ В ШТАТЕ</small><b>'+state.staff.length+'</b></article><article><small>ЗАРПЛАТА ЗА ДЕНЬ</small><b>'+money(state.staff.reduce((a,id)=>a+employees.find(e=>e.id===id).salary,0))+'</b></article><article><small>АВТОМАТИЗАЦИЯ</small><b>'+state.staff.filter(x=>x==="attendant").length+' заправщика</b></article>';$("staffGrid").innerHTML=employees.map(e=>{let count=state.staff.filter(x=>x===e.id).length;return '<article class="staff-card"><div class="staff-avatar">'+e.icon+'</div><div class="staff-info"><h3>'+e.name+' '+(count?"· "+count:"")+'</h3><p>'+e.desc+'</p><b>Найм: '+money(e.price)+' · Зарплата: '+money(e.salary)+'/день</b></div><button data-hire="'+e.id+'" '+(state.cash<e.price?"disabled":"")+'>'+(count?"Нанять ещё":"Нанять")+'</button></article>'}).join("")}
function renderMarketing(){$("popularity").textContent=state.rep+" / 100";$("popularityBar").style.width=state.rep+"%";$("campaignGrid").innerHTML=campaigns.map(c=>'<article class="campaign"><span>'+c.icon+'</span><h3>'+c.name+'</h3><p>'+c.desc+'</p><strong>'+money(c.cost)+'</strong><button data-ad="'+c.id+'" '+(state.cash<c.cost?"disabled":"")+'>'+(activeAds()?"Запустить снова":"Запустить рекламу")+'</button></article>').join("")}
function renderFinance(){$("financeCards").innerHTML='<article><small>ДОХОДЫ СЕГОДНЯ</small><b class="positive">'+money(state.revenue)+'</b></article><article><small>РАСХОДЫ СЕГОДНЯ</small><b>'+money(state.expenses)+'</b></article><article><small>ПРИБЫЛЬ СЕГОДНЯ</small><b class="'+(state.revenue-state.expenses>=0?"positive":"")+'">'+money(state.revenue-state.expenses)+'</b></article><article><small>ВСЕГО ОБСЛУЖЕНО</small><b>'+state.served+'</b></article>';$("financeLog").innerHTML=state.history.length?state.history.map(h=>'<div class="finance-row"><time>День '+h.day+' · '+Math.floor(h.time/60)+':'+String(h.time%60).padStart(2,"0")+'</time><span>'+h.text+'</span><b style="color:'+(h.type==="in"?"#9ce6ae":"#ffbd70")+'">'+(h.type==="in"?"+":"−")+money(h.amount)+'</b></div>').join(""):'<p class="muted-note">Пока нет финансовых операций. Начни заправлять автомобили.</p>'}
function renderTasks(){const target=5,profit=Math.max(0,state.totalRevenue-state.totalExpenses);const tasks=[{name:"Первые клиенты",desc:"Обслужи 5 автомобилей на своей станции.",p:Math.min(5,state.served),max:5,reward:"15 000 сум",done:state.served>=5},{name:"Растущий бизнес",desc:"Заработай 100 000 сум общей выручки.",p:Math.min(100000,state.totalRevenue),max:100000,reward:"20 000 сум",done:state.totalRevenue>=100000},{name:"Новая территория",desc:"Построй первую дополнительную постройку.",p:state.buildings.length+(state.pumps>1?1:0),max:1,reward:"10 000 сум",done:state.buildings.length>0||state.pumps>1},{name:"Хорошая репутация",desc:"Достигни репутации 90 пунктов.",p:state.rep,max:90,reward:"12 000 сум",done:state.rep>=90},{name:"Команда мечты",desc:"Найми двух сотрудников.",p:state.staff.length,max:2,reward:"15 000 сум",done:state.staff.length>=2}];$("taskList").innerHTML=tasks.map(t=>'<article class="task"><div class="task-head"><h3>'+t.name+'</h3><b style="color:'+(t.done?"#9ce6ae":"#ffca86")+'">'+(t.done?"ВЫПОЛНЕНО":"В ПРОЦЕССЕ")+'</b></div><p>'+t.desc+'</p><div class="task-progress"><i style="width:'+Math.min(100,t.p/t.max*100)+'%"></i></div><div class="task-bottom"><span>'+Math.floor(t.p).toLocaleString("ru-RU")+' / '+t.max.toLocaleString("ru-RU")+'</span><b>Награда: '+t.reward+'</b></div></article>').join("")}
function startFill(){
 const c=currentCustomer();
 if(!c||c.status!=="waiting"||!state.running||state.filling)return;
 if(c.fuel!==$("fuelTypeSelect").value){toast("Клиент заказал "+fuel(c.fuel).name+". Выбери правильную марку!");return}
 const pump=freePump();
 if(pump<0){toast("Все колонки заняты.");return}
 if(state.stock[c.fuel]<=0){toast("Нет этого топлива на складе.");return}
 state.filling=true;c.status="fueling";c.pump=pump;state.selected=c.id;
 $("holdFuel").classList.add("filling");
 $("holdFuel").textContent="● ИДЁТ ЗАПРАВКА — ОТПУСТИ";
 state.fillFuel=c.fuel;
 log("Началась заправка автомобиля "+c.name+".");
 fillTimer=setInterval(()=>{
  const current=find(c.id);
  if(!current||!state.filling){stopFill();return}
  let step=.25;
  if(state.stock[current.fuel]<step)step=state.stock[current.fuel];
  if(step<=0){stopFill();toast("Топливо закончилось!");return}
  current.filled=Math.min(current.litres,current.filled+step);
  state.stock[current.fuel]-=step;
  if(current.filled>=current.litres){
   current.filled=current.litres;
   stopFill(true);
  }else{
   renderTop();renderOrder();renderStock();drawMap();save();
  }
 },80);
}
function stopFill(completed=false){
 if(fillTimer){clearInterval(fillTimer);fillTimer=null}
 state.filling=false;
 const c=currentCustomer();
 if(c&&c.status==="fueling"){
  if(completed||c.filled>=c.litres){
   c.filled=c.litres;c.status="ready";
   log("Заправка "+c.name+" завершена. Ожидает выдачи чека.");
   toast("Заказ залит точно. Выдай чек клиенту.");
  }else{
   c.status="waiting";c.pump=null;
   if(c.filled>0)toast("Заправка приостановлена. Можно продолжить этот заказ.");
  }
 }
 renderStation();save();
}
function completeFill(c){const litres=c.filled;const price=state.prices[c.fuel];const revenue=Math.round(litres*price);const cost=Math.round(litres*fuel(c.fuel).buy);state.cash+=revenue;finance("Продажа "+fuel(c.fuel).name+" · "+litres.toFixed(1)+" л",revenue,"in");state.served++;state.dayServed++;state.rep=Math.min(100,state.rep+1);state.quests.cars++;log(c.name+" заправлен: "+litres.toFixed(1)+" л · выручка "+money(revenue)+".");if(state.staff.includes("manager"))state.rep=Math.min(100,state.rep+0);state.customers=state.customers.filter(x=>x.id!==c.id);state.selected=state.customers[0]?.id||null;state.filling=false;toast("Заказ выполнен! Выручка "+money(revenue));if(state.dayServed>=5){state.cash+=15000;finance("Бонус за цель дня",15000,"in");state.dayServed=0;log("Цель дня выполнена — бонус 15 000 сум!");toast("Цель выполнена! +15 000 сум.")}renderStation();save()}
function purchaseFuel(id){const f=fuel(id),amount=50,cost=f.buy*amount,discount=state.staff.includes("buyer")?0.97:1;if(totalStock()+amount>state.capacity){toast("На складе недостаточно свободного места.");return}let realCost=Math.round(cost*discount);if(state.cash<realCost){toast("Недостаточно денег для закупки.");return}state.cash-=realCost;state.stock[id]+=amount;finance("Закупка "+f.name+" · "+amount+" л",realCost,"out");log("Поставщик доставил "+amount+" л топлива "+f.name+".");toast("На склад поступило "+amount+" л "+f.name+".");renderStation();renderPrices();save()}
function changePrice(id,delta){state.prices[id]=Math.max(fuel(id).buy+20,Math.min(fuel(id).base*2,state.prices[id]+delta));renderPrices();save()}
function build(id){const item=services.find(x=>x.id===id);if(!item)return;let owned=item.kind==="pump"?state.pumps>1:state.buildings.includes(id);if(owned||state.cash<item.price)return;if(item.kind==="plot"&&state.expanded)return;state.cash-=item.price;finance("Строительство: "+item.name,item.price,"out");if(item.kind==="pump")state.pumps++;else if(item.kind==="plot"){state.expanded=true;state.capacity+=150}else state.buildings.push(id);log("Построено: "+item.name+".");toast(item.name+" построено!");renderStation();renderBuild();save()}
function hire(id){const e=employees.find(x=>x.id===id);if(!e||state.cash<e.price)return;state.cash-=e.price;state.staff.push(id);finance("Найм сотрудника: "+e.name,e.price,"out");log("В штат принят сотрудник: "+e.name+".");toast(e.name+" теперь работает на станции.");renderStaff();renderStation();save()}
function advertise(id){const c=campaigns.find(x=>x.id===id);if(!c||state.cash<c.cost)return;state.cash-=c.cost;finance("Рекламная кампания: "+c.name,c.cost,"out");state.advertisingUntil=state.minute+c.duration;state.advertisingBoost=c.boost;state.rep=Math.min(100,state.rep+1);log("Запущена реклама: "+c.name+".");toast("Реклама запущена! Клиентов станет больше.");renderMarketing();renderStation();save()}
function dayEnd(){if(state.filling)stopFill();let wages=state.staff.reduce((sum,id)=>sum+employees.find(e=>e.id===id).salary,0);let upkeep=state.buildings.length*450;let cost=wages+upkeep;if(cost>0){state.cash-=cost;finance("Зарплаты и содержание за день",cost,"out")}log("День "+state.day+" завершён. Прибыль за день: "+money(state.revenue-state.expenses)+".");state.history.unshift({day:state.day,time:1440,text:"ИТОГ ДНЯ · прибыль "+money(state.revenue-state.expenses),amount:Math.max(0,state.revenue-state.expenses),type:"in"});state.day++;state.minute=0;state.revenue=0;state.expenses=0;state.dayServed=0;state.customers=[];state.selected=null;state.nextArrival=3;state.advertisingUntil=0;toast("Начался новый день. Станция открыта!");renderStation();renderFinance();save()}
function randomEvent(){const options=[()=>{state.rep=Math.min(100,state.rep+2);log("Час пик! Поток водителей временно вырос.")},()=>{let amount=Math.min(12000,Math.max(1000,state.cash));state.cash-=amount;finance("Внеплановый ремонт оборудования",amount,"out");log("Потребовался мелкий ремонт оборудования: "+money(amount)+".")},()=>{state.rep=Math.min(100,state.rep+3);log("Клиенты оставили хорошие отзывы. Репутация выросла!")},()=>{state.cash+=4000;finance("Бонус от поставщика",4000,"in");log("Поставщик начислил бонус за регулярные закупки.")}];options[Math.floor(Math.random()*options.length)]();toast("Случайное событие на станции!")}
function autoStaff(){if(!state.staff.includes("attendant")||!state.running)return;let customer=state.customers.find(c=>c.status==="waiting"&&state.stock[c.fuel]>=c.litres);if(!customer)return;let pump=freePump();if(pump<0)return;customer.status="fueling";customer.pump=pump;customer.filled=customer.litres;state.stock[customer.fuel]-=customer.litres;setTimeout(()=>{if(!state.customers.includes(customer))return;const revenue=Math.round(customer.litres*state.prices[customer.fuel]);state.cash+=revenue;finance("Автозаправка · "+fuel(customer.fuel).name+" · "+customer.litres+" л",revenue,"in");state.served++;state.dayServed++;state.rep=Math.min(100,state.rep+1);log("Заправщик обслужил "+customer.name+". Выручка "+money(revenue)+".");state.customers=state.customers.filter(c=>c.id!==customer.id);if(state.selected===customer.id)state.selected=state.customers[0]?.id||null;if(state.dayServed>=5){state.cash+=15000;finance("Бонус за цель дня",15000,"in");state.dayServed=0;log("Цель дня выполнена! Бонус 15 000 сум.")}renderStation();save()},2200)}
function tick(){if(!state.running)return;state.minute++;if(state.minute%(activeAds()?6:12)===0)addCustomer();if(state.minute%30===0)randomEvent();if(state.minute%5===0){autoStaff();renderStation();save()}if(state.minute>=180)dayEnd()}
function drawMap(){
 const snapshot={pumps:state.pumps,buildings:state.buildings.slice(),customers:state.customers.map(c=>({id:c.id,car:c.car,status:c.status,pump:c.pump,litres:c.litres,filled:c.filled})),selected:state.selected,staff:state.staff.slice(),expanded:state.expanded,rival:state.rival,day:state.day};
 window.station3dData=snapshot;
 if(window.station3dRenderer&&window.station3dRenderer.update)window.station3dRenderer.update(snapshot);
 else{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#c7d8c4";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#263d31";ctx.font="bold 28px sans-serif";ctx.textAlign="center";ctx.fillText("Загрузка 3D-сцены...",canvas.width/2,canvas.height/2)}
}
window.selectStationCustomer=id=>{state.selected=id;renderStation();save()};
$("zoomIn").onclick=()=>window.station3dRenderer&&window.station3dRenderer.zoomBy(.88);
$("zoomOut").onclick=()=>window.station3dRenderer&&window.station3dRenderer.zoomBy(1.14);
$("resetCamera").onclick=()=>window.station3dRenderer&&window.station3dRenderer.resetCamera();
document.querySelectorAll(".nav-btn").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.tab)));document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.goto)));
$("customerList").addEventListener("click",e=>{let b=e.target.closest("[data-customer]");if(b){state.selected=Number(b.dataset.customer);renderStation();save()}});
$("fuelTypeSelect").addEventListener("change",e=>{const c=currentCustomer();if(c&&e.target.value!==c.fuel)toast("Внимание: клиент заказал "+fuel(c.fuel).name+".")});
$("holdFuel").addEventListener("pointerdown",e=>{e.preventDefault();try{$("holdFuel").setPointerCapture(e.pointerId)}catch(_){}startFill()});["pointerup","pointercancel","lostpointercapture"].forEach(ev=>$("holdFuel").addEventListener(ev,()=>{if(state.filling)stopFill()}));
$("issueReceipt").addEventListener("click",()=>{const c=currentCustomer();if(c&&c.status==="ready")completeFill(c)});
$("pauseBtn").onclick=()=>{state.running=!state.running;if(!state.running&&state.filling)stopFill();log(state.running?"Станция продолжает работу.":"Работа станции приостановлена.");renderStation();save()};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!e.repeat){const tag=document.activeElement&&document.activeElement.tagName;if(tag!=="INPUT"&&tag!=="SELECT"&&tag!=="TEXTAREA")$("pauseBtn").click()}});
$("resetGame").onclick=()=>{if(!confirm("Начать новую игру? Текущий прогресс будет удалён."))return;state=fresh();camera.x=0;camera.y=8;camera.zoom=1;renderStation();save();toast("Новая игра началась!")};
$("fuelManagement").addEventListener("click",e=>{let b=e.target.closest("[data-price]");if(b)changePrice(b.dataset.price,Number(b.dataset.delta))});
$("supplierList").addEventListener("click",e=>{let b=e.target.closest("[data-buy]");if(b)purchaseFuel(b.dataset.buy)});
$("buildGrid").addEventListener("click",e=>{let b=e.target.closest("[data-build]");if(b)build(b.dataset.build)});
$("staffGrid").addEventListener("click",e=>{let b=e.target.closest("[data-hire]");if(b)hire(b.dataset.hire)});
$("campaignGrid").addEventListener("click",e=>{let b=e.target.closest("[data-ad]");if(b)advertise(b.dataset.ad)});
$("buyRival").onclick=()=>{if(state.rival||!state.expanded||state.cash<1500000)return;state.cash-=1500000;state.rival=true;state.buildings.push("rival");finance("Выкуп соседней АЗС «Ривал»",1500000,"out");log("Поздравляем! Теперь у тебя две автозаправочные станции.");toast("Ты создал свою сеть АЗС!");renderBuild();renderStation();save()};
$("closeDay").onclick=()=>{if(confirm("Завершить текущий рабочий день и начислить расходы на персонал?"))dayEnd()};
seedInitial();
function seedInitial(){if(!state.customers.length){addCustomer();addCustomer()}renderStation();save()}
renderStation();setTab("station");drawMap();tickTimer=setInterval(tick,1000);
})();