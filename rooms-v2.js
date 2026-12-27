/* Alwa — apartment-level AC and room type, up to six students per apartment.
   Public data contains only approved listings. Demo examples are fictional. */
(()=>{
"use strict";
const BRAND="علوة لسكنات الهضبة", CAMPUS="سكن مصر – مدينة الهضبة", ROOM_NAMES=["الأوضة الأولى","الأوضة اللي في النص","الأوضة الأخيرة"];
const $el=x=>document.getElementById(x),num=n=>Number(n).toLocaleString("ar-EG");
const html=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const int=(n,a,b)=>Number.isInteger(Number(n))&&+n>=a&&+n<=b;
const sum=(rs,key)=>rs.reduce((n,r)=>n+Number(r[key]||0),0);
const typeLabel=t=>t==="single"?"سنجل":"دابل",acLabel=a=>a===true?"مكيفة":a===false?"مش مكيفة":"التكييف مش محدد";
const toDigits=s=>String(s??"").replace(/[٠-٩]/g,c=>"٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/[۰-۹]/g,c=>"۰۱۲۳۴۵۶۷۸۹".indexOf(c));
function apartment(l){
 const demo=String(l.id).startsWith("D-");
 let rs;
 if(Array.isArray(l.roomDetails)&&l.roomDetails.length===3&&l.roomDetails.every(r=>r.type==="single"||r.type==="double")){
  rs=l.roomDetails.map((r,i)=>({name:ROOM_NAMES[i],type:r.type,capacity:r.type==="single"?1:2,available:+r.available,price:+r.price}));
 }else if(demo){
  // Illustrative data only, not actual housing: all apartments have three rooms and a maximum of six students.
  let left=Math.min(6,Math.max(0,+l.available||0));
  rs=ROOM_NAMES.map((name,i)=>{
   const type=(l.id==="D-102"||l.id==="D-106")&&i===0?"single":"double",capacity=type==="single"?1:2,available=Math.min(capacity,left);left-=available;
   return {name,type,capacity,available,price:Number(l.prices?.[i]?.[1]||l.price||1100)};
  });
 }else{
  rs=ROOM_NAMES.map(name=>({name,type:"double",capacity:2,available:0,price:0}));
 }
 // One monthly per-student rate for each room type within an apartment.
 const rateFor=t=>{const explicit=Number(t==="double"?l.doublePrice:l.singlePrice);if(explicit>0)return explicit;return Number(rs.find(r=>r.type===t&&r.price>0)?.price||0)};
 const doublePrice=rateFor("double"),singlePrice=rateFor("single");
 rs=rs.map(r=>({...r,price:r.type==="double"?doublePrice:singlePrice}));
 const ac=l.ac===true||l.ac===false?l.ac:demo?["D-102","D-103","D-106"].includes(l.id):null;
 const prices=rs.filter(r=>r.price>0), active=prices.filter(r=>r.available>0);
 return {...l,area:CAMPUS,ac,doublePrice,singlePrice,building:String(l.building||""),roomDetails:rs,rooms:3,beds:sum(rs,"capacity"),available:sum(rs,"available"),price:Math.min(...(active.length?active:prices).map(r=>r.price),Infinity)===Infinity?0:Math.min(...(active.length?active:prices).map(r=>r.price)),prices:rs.map(r=>[typeLabel(r.type)+" – "+r.name,r.price]),type:[...new Set(rs.map(r=>typeLabel(r.type)))].join(" / "),title:demo?"شقة "+l.gender+" — نموذج "+String(l.id).slice(2):l.title};
}
function valid(l){return typeof l.ac==="boolean"&&l.roomDetails.length===3&&l.roomDetails.every(r=>["single","double"].includes(r.type)&&int(r.available,0,r.type==="single"?1:2)&&int(r.price,1,1000000))}
function groups(l){
 const map=new Map();for(const r of l.roomDetails){if(r.available<1||!(r.price>0))continue;const key=r.type+"-"+r.price;let g=map.get(key);if(!g){g={type:r.type,price:r.price,available:0,rooms:[]};map.set(key,g)}g.available+=r.available;g.rooms.push(r)}return [...map.values()]
}
function bookingMessage(l,type,price,quantity,room){
 return ["السلام عليكم، عايز أطلب حجز في "+BRAND+".","المكان: "+CAMPUS,"كود الشقة: "+l.id,"نوع السكن: "+l.gender,"التكييف: "+acLabel(l.ac),"نوع الأوضة: "+typeLabel(type),"الأوضة: "+(room||"أي أوضة مناسبة"),"عدد الطلبة: "+quantity,"سعر الطالب في الشهر: "+price+" جنيه","الإجمالي في الشهر: "+price*quantity+" جنيه","ممكن تأكدلي الأماكن الفاضية والسعر ومعاد المعاينة؟"].join("\n")
}
const css=document.createElement("style");css.textContent=`
.logo .logo-icon{color:#fff}.logo{font-size:22px}.logo small{letter-spacing:.5px}.room-panel{border:1px solid var(--line,#d7e3e5);background:var(--bg,#f1f6f6);padding:17px;border-radius:15px;margin-top:15px}
.room-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0}
.room-choice{background:var(--surface,#fff);color:var(--text,#153b43);border:1px solid var(--line,#d7e3e5);padding:12px;border-radius:11px;text-align:right;font-size:14px;font-weight:400;cursor:pointer}
.room-choice strong,.room-choice span{display:block}.room-choice strong{font-size:17px}.room-choice span{color:var(--muted,#607781)}
.room-choice[aria-pressed=true]{border:2px solid var(--brand,#0c6967);background:var(--soft,#e2f4ef)}
.room-total{font-size:21px;font-weight:bold;color:var(--brand,#0c6967)}
.room-field{display:grid;gap:5px;flex:1;min-width:120px}.room-field label{font-size:14px;font-weight:bold;color:var(--muted,#607781)}
.room-quantity{display:flex;align-items:end;gap:12px;flex-wrap:wrap;margin:14px 0}
.room-quantity select{padding:10px;color:var(--text,#153b43);background:var(--surface,#fff);border:1px solid var(--line,#d7e3e5);border-radius:8px;width:100%}
.booking-message{white-space:pre-wrap;font:inherit;color:var(--muted,#607781);width:100%;border:1px solid var(--line,#d7e3e5);border-radius:10px;padding:10px;background:var(--surface,#fff)}
.room-edit{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}.room-edit fieldset{border:1px solid #d7e3e5;border-radius:12px;padding:13px;min-width:0;margin:0;background:#f7fbfb}.room-edit label{display:grid;gap:4px;margin:6px 0;font-size:14px}
.admin-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 18px}.admin-stat{background:#fff;border:1px solid #d7e3e5;border-radius:13px;padding:16px;box-shadow:0 6px 15px #0c69670b}.admin-stat strong{display:block;font-size:27px;line-height:1.2;color:#0c6967}.admin-stat span{color:#607781;font-size:14px}
.admin-filter{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}.admin-filter input{flex:2;min-width:130px}.admin-filter select{flex:1;min-width:130px}.entry{transition:box-shadow .2s}.entry:hover{box-shadow:0 5px 20px #0c696710}.state-pill{display:inline-block;padding:3px 8px;border-radius:999px;background:#e2f4ef;color:#095d55;font-size:13px;margin:6px 0 0}.state-pill.full{background:#f5e9e6;color:#9a5047}.panel h2{font-size:22px}.panel{box-shadow:0 6px 24px #0d454406}
@media(max-width:620px){.logo{font-size:17px}.room-grid,.room-edit{grid-template-columns:1fr}.room-choice{display:grid;grid-template-columns:1fr 1fr;gap:2px}.room-choice strong{grid-column:1/-1}.admin-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.room-quantity{display:grid;grid-template-columns:1fr 1fr}.room-field:first-child{grid-column:1/-1}}
`;document.head.append(css);
if($el("grid")){
 LISTINGS.splice(0,LISTINGS.length,...LISTINGS.map(apartment));CONFIG.brand=BRAND;
 document.title=BRAND+" | سكن مصر – سكن طلبة جامعة بدر بأسيوط";
 const logo=document.querySelector(".logo");logo.querySelector("div").innerHTML="علوة <span>لسكنات الهضبة</span><small>ALWA STUDENT HOUSING</small>";logo.setAttribute("aria-label",BRAND+"، الصفحة الرئيسية");
 document.querySelector("footer h3").textContent=BRAND;document.querySelector(".copyright").textContent="© 2026 "+BRAND+" · دليل طلبةي مستقل.";
 document.querySelector(".eyebrow").textContent="⌖ سكن مصر · مدينة الهضبة · مدينة ناصر بأسيوط";
 document.querySelector(".hero p").textContent="دوّر على سكن طلبة جامعة بدر في سكن مصر بالهضبة، وقارن الشقق والأوض، واختار اللي يناسبك واطلب المعاينة بالكود.";
 const area=$el("area");area.replaceChildren(new Option(CAMPUS,CAMPUS));area.closest(".field").style.display="none";$el("budget").closest(".field").style.display="none";
 const filters=document.querySelector(".filters");filters.style.gridTemplateColumns="repeat(auto-fit,minmax(135px,1fr))";
 function createFilter(name,label,opts){const div=document.createElement("div");div.className="field";div.innerHTML="<label for='"+name+"'>"+label+"</label><select id='"+name+"'>"+opts.map(o=>"<option value='"+o[0]+"'>"+o[1]+"</option>").join("")+"</select>";filters.insertBefore(div,$el("reset"));return $el(name)}
 createFilter("acFilter","الشقة مكيفة؟",[["","الكل"],["yes","مكيفة"],["no","مش مكيفة"]]);
 createFilter("typeFilter","نوع الأوضة",[["","الكل"],["single","سنجل"],["double","دابل"]]);
 $el("sort").options[0].textContent="الترتيب العادي";
 $el("demo").innerHTML="<strong>نسخة للتجربة:</strong> الشقق والأسعار والأماكن دي أمثلة للتجربة مش سكن حقيقي. جرّب اختيارات الحجز والرسالة؛ الإرسال مقفول لحد ما نضيف الشقق الحقيقية ورقم التواصل.";
 const baseFiltered=filtered;
 filtered=function(){const raw=$el("q").value,q=normalize(raw),ac=$el("acFilter").value,type=$el("typeFilter").value,only=$el("available").checked;$el("q").value="";const list=baseFiltered().filter(l=>(!q||normalize([l.title,l.id,l.area,l.gender,l.type,l.building,...l.features].join(" ")).includes(q))&&(!ac||l.ac===(ac==="yes"))&&(!type||l.roomDetails.some(r=>r.type===type&&(!only||r.available>0))));$el("q").value=raw;
  if(type&&$el("sort").value!=="default"){const p=l=>Math.min(...l.roomDetails.filter(r=>r.type===type&&r.price>0&&(!only||r.available>0)).map(r=>r.price));list.sort((a,b)=>$el("sort").value==="low"?p(a)-p(b):p(b)-p(a))}
  return list
 };
 const baseReset=reset;reset=function(){$el("acFilter").value="";$el("typeFilter").value="";baseReset()};$el("reset").onclick=reset;
 for(const k of ["acFilter","typeFilter"])$el(k).onchange=()=>{limit=6;render()};
 const baseRender=render;render=function(){baseRender();for(const card of $el("grid").querySelectorAll(".card")){
  const b=card.querySelector("[data-book]"),l=find(b.dataset.book),spec=card.querySelector(".specs"),stock=card.querySelector(".stock"),price=card.querySelector(".price strong");
  spec.innerHTML="<span>٣ أوض</span><span>حتى "+num(l.beds)+" طلبة</span><span>"+html(l.type)+"</span><span>"+acLabel(l.ac)+"</span>";
  stock.textContent=l.available?"● فاضي "+num(l.available)+" مكان":"● كاملة";b.disabled=!l.available;b.textContent=l.available?"اختار واطلب الحجز":"كاملة";
  const type=$el("typeFilter").value;if(type){const rr=l.roomDetails.filter(r=>r.type===type&&r.price>0&&(!$el("available").checked||r.available>0));if(rr.length)price.textContent=num(Math.min(...rr.map(r=>r.price)))}
 }};
 const baseDetails=showDetails;
 showDetails=function(l){
  baseDetails(l);const body=$el("modalBody"),heads=Array.from(body.querySelectorAll("h3"));
  if(heads[0]?.nextElementSibling){heads[0].nextElementSibling.remove();heads[0].remove()}
  const lastHead=Array.from(body.querySelectorAll("h3")).find(h=>h.textContent.includes("الأماكن الفاضية"));if(lastHead?.nextElementSibling)lastHead.nextElementSibling.textContent= num(l.available)+" مكان فاضي من "+num(l.beds)+" طلبة · ٣ أوض · شقة "+acLabel(l.ac);
  const panel=document.createElement("section");panel.className="room-panel";
  panel.innerHTML="<h3>اطلب حجز أو معاينة</h3><p>"+acLabel(l.ac)+" · "+html(l.gender)+" · كود الشقة: "+html(l.id)+"</p><div class='room-grid'></div><div class='room-quantity'><div class='room-field'><label for='bookingType'>نوع الأوضة والسعر</label><select id='bookingType'><option value=''>اختار النوع</option></select></div><div class='room-field'><label for='bookingRoom'>الأوضة (اختياري)</label><select id='bookingRoom' disabled><option value=''>أي أوضة مناسبة</option></select></div><div class='room-field'><label for='bookingQty'>عدد الطلبة</label><select id='bookingQty' disabled></select></div><div class='room-total' id='bookingTotal'>—</div></div><label for='bookingText'>الرسالة اللي هتتبعت</label><textarea id='bookingText' class='booking-message' rows='6' readonly placeholder='اختار النوع والعدد'></textarea><p style='font-size:13px;margin-top:7px'>طلب الحجز مش تأكيد. اتأكد من السعر والأماكن الفاضية مع المسؤول بعد المعاينة.</p><div style='display:flex;flex-wrap:wrap;gap:8px;margin-top:12px'><button class='primary' id='roomBook' disabled>اطلب الحجز على واتساب</button><button class='secondary' id='copyBooking' disabled>انسخ الرسالة</button></div>";
  body.querySelector(".bookbar").before(panel);$el("modalBook")?.remove();
  const gs=groups(l),select=$el("bookingType"),rs=$el("bookingRoom"),qty=$el("bookingQty"),grid=panel.querySelector(".room-grid");
  gs.forEach((g,i)=>select.append(new Option(typeLabel(g.type)+" · "+num(g.price)+" جنيه / طالب",String(i))));
  function refresh(){const g=select.value===""?null:gs[+select.value],n=+qty.value,r=rs.value,cap=r?g?.rooms.find(x=>x.name===r)?.available:g?.available;const ok=!!g&&int(n,1,cap);
    $el("bookingText").value=ok?bookingMessage(l,g.type,g.price,n,r):"";$el("bookingTotal").textContent=ok?num(g.price*n)+" جنيه / شهر":"—";$el("copyBooking").disabled=!ok;$el("roomBook").disabled=!ok||CONFIG.demo||!/^\d{10,15}$/.test(contactNumber(l));$el("roomBook").textContent=CONFIG.demo?"تجربة بس – الإرسال مقفول":$el("roomBook").disabled?"رقم التواصل مش متاح":"اطلب الحجز على واتساب"}
  function quantities(){const g=select.value===""?null:gs[+select.value],r=rs.value,cap=r?g?.rooms.find(x=>x.name===r)?.available:g?.available;qty.replaceChildren();if(g)for(let n=1;n<=cap;n++)qty.append(new Option(num(n),String(n)));qty.disabled=!g||!cap;refresh()}
  function choose(room=""){const g=select.value===""?null:gs[+select.value];rs.replaceChildren(new Option("أي أوضة مناسبة",""));if(g)for(const r of g.rooms)rs.append(new Option(r.name+" · "+num(r.available)+" متاح",r.name));rs.disabled=!g;rs.value=room;quantities()}
  for(const r of l.roomDetails){const b=document.createElement("button");b.type="button";b.className="room-choice";b.disabled=!r.available||!r.price;b.innerHTML="<strong>"+html(r.name)+"</strong><span>"+typeLabel(r.type)+" · "+num(r.available)+" متاح</span><span>"+num(r.price)+" جنيه / طالب</span>";b.onclick=()=>{select.value=String(gs.findIndex(g=>g.type===r.type&&g.price===r.price));choose(r.name)};grid.append(b)}
  select.onchange=()=>choose();rs.onchange=quantities;qty.onchange=refresh;$el("copyBooking").onclick=async()=>{try{await navigator.clipboard.writeText($el("bookingText").value);showToast("تم انسخ الرسالة")}catch{$el("bookingText").focus();$el("bookingText").select()}};
  $el("roomBook").onclick=()=>{if(!$el("roomBook").disabled)window.open("https://wa.me/"+contactNumber(l)+"?text="+encodeURIComponent($el("bookingText").value),"_blank","noopener,noreferrer")};
  if($el("typeFilter").value){const i=gs.findIndex(g=>g.type===$el("typeFilter").value);if(i>=0){select.value=String(i);choose()}}refresh()
 };
 book=l=>{if(l?.available)showDetails(l)};render()
}
if($el("editor")&&$el("form")){
 document.title="لوحة إدارة "+BRAND;document.querySelector("header h1").textContent="لوحة إدارة "+BRAND;document.querySelector("header p").textContent="إدارة الشقق والطلبة والأسعار والتوفر";
 config.brand=BRAND;data=data.map(apartment);
 const defaults=document.createElement("div");defaults.className="formgrid";defaults.innerHTML="<div class='wide'><h3>أسعار الشقق الجديدة تلقائيًا</h3><p class='muted'>غيّر الأسعار دي مرة واحدة، وكل شقة جديدة هتبدأ بيها. الشقق اللي ضفتها قبل كده مش هتتغير.</p></div><label class='field'><span>سعر الدابل الافتراضي للطالب</span><input id='defaultDouble' type='number' min='1' placeholder='مثلاً 1200'></label><label class='field'><span>سعر السنجل الافتراضي للطالب</span><input id='defaultSingle' type='number' min='1' placeholder='مثلاً 1800'></label>";
 $el("whatsapp").closest(".panel").append(defaults);
 function getDefaultRates(){const d=Number($el("defaultDouble").value),s=Number($el("defaultSingle").value);config.defaultDoublePrice=int(d,1,1000000)?d:null;config.defaultSinglePrice=int(s,1,1000000)?s:null;persist()}
 $el("defaultDouble").value=config.defaultDoublePrice||"";$el("defaultSingle").value=config.defaultSinglePrice||"";
 $el("defaultDouble").oninput=getDefaultRates;$el("defaultSingle").oninput=getDefaultRates;
 const list=$el("list"),form=$el("form"),formgrid=form.querySelector(".formgrid");
 const stats=document.createElement("div");stats.className="admin-stats";$el("list").closest("section").before(stats);
 const search=document.createElement("div");search.className="admin-filter";search.innerHTML="<input id='adminQuery' placeholder='دوّر بالكود أو اسم الشقة أو العمارة'><select id='adminFilter'><option value=''>كل الشقق</option><option value='open'>متاح</option><option value='full'>كاملة</option><option value='yes'>مكيفة</option><option value='no'>مش مكيفة</option></select>";list.before(search);
 const originalRender=render;render=function(){originalRender();const q=$el("adminQuery").value.toLowerCase().trim(),f=$el("adminFilter").value;const total=sum(data,"available"),capacity=sum(data,"beds");
  stats.innerHTML=[["الشقق",data.length],["إجمالي أماكن الطلبة",capacity],["أماكن فاضية",total],["شقق كاملةة",data.filter(l=>!l.available).length]].map(([label,value])=>"<div class='admin-stat'><strong>"+num(value)+"</strong><span>"+label+"</span></div>").join("");
  const children=[...list.querySelectorAll(".entry")];children.forEach((row,i)=>{const l=data[i];if(!l)return;const text=[l.title,l.id,l.building,l.gender].join(" ").toLowerCase();row.hidden=!!(q&&!text.includes(q))||f==="open"&&!l.available||f==="full"&&l.available>0||f==="yes"&&l.ac!==true||f==="no"&&l.ac!==false;const pill=document.createElement("span");pill.className="state-pill"+(!l.available?" full":"");pill.textContent=acLabel(l.ac)+" · "+l.type+" · "+num(l.available)+" مكان";row.firstElementChild.append(pill)});
 };
 $el("adminQuery").oninput=render;$el("adminFilter").onchange=render;
 for(const k of ["area","type","price","rooms","beds","available","prices"]){const label=$el(k)?.closest("label");if(label){label.classList.add("hidden");$el(k).required=false}}
 const section=document.createElement("div");section.className="wide";section.innerHTML="<div class='formgrid'><label class='field'><span>رقم العمارة (اختياري)</span><input id='building' placeholder='مثلاً B12'></label><label class='field'><span>الشقة مكيفة؟</span><select id='apartmentAC' required><option value=''>اختار الحالة</option><option value='yes'>مكيفة</option><option value='no'>مش مكيفة</option></select></label></div><p class='muted'>سكن مصر – الهضبة، ١١٠ عمارات حسب تقسيم المشروع. ٣ أوض، حتى ٦ طلبة. متنشرش رقم الشقة الحقيقي.</p><h3 style='margin-top:14px'>سعر واحد لكل نوع أوضة</h3><p class='muted'>كل الأوض الدابل بنفس سعر الطالب، والسنجل بسعر مختلف.</p><div class='formgrid'><label class='field'><span>سعر الطالب في الدابل في الشهر</span><input type='number' id='doublePrice' min='1' placeholder='سعر الدابل'></label><label class='field'><span>سعر الطالب في السنجل في الشهر</span><input type='number' id='singlePrice' min='1' placeholder='سعر السنجل'></label></div><h3>توزيع الطلبة على الغرف</h3><div class='room-edit'>"+ROOM_NAMES.map((name,i)=>"<fieldset><legend>"+name+"</legend><label>نوع الأوضة<select id='rtype"+i+"'><option value='double'>دابل (طالبين)</option><option value='single'>سنجل (طالب واحد)</option></select></label><label>الأماكن الفاضية<select id='avail"+i+"'></select></label></fieldset>").join("")+"</div>";formgrid.prepend(section);
 function choices(i,wanted){const type=$el("rtype"+i).value,select=$el("avail"+i);select.replaceChildren();const cap=type==="single"?1:2;for(let x=0;x<=cap;x++)select.append(new Option(num(x),String(x)));select.value=String(Math.min(cap,Number(wanted)||0))}
 const baseOpen=open;open=function(l){baseOpen(l);const normalized=l?apartment(l):null;$el("building").value=l?.building||"";$el("apartmentAC").value=l?.ac===true?"yes":l?.ac===false?"no":"";
 $el("doublePrice").value=normalized?.doublePrice||config.defaultDoublePrice||"";$el("singlePrice").value=normalized?.singlePrice||config.defaultSinglePrice||"";
 const rooms=normalized?normalized.roomDetails:ROOM_NAMES.map(name=>({name,type:"double",available:2}));
 rooms.forEach((r,i)=>{$el("rtype"+i).value=r.type;choices(i,r.available);$el("rtype"+i).onchange=()=>choices(i,$el("avail"+i).value)})};$el("add").onclick=()=>open();
 const baseSubmit=form.onsubmit;form.onsubmit=function(e){
  e.preventDefault();const ac=$el("apartmentAC").value==="yes"?true:$el("apartmentAC").value==="no"?false:null;
  const doublePrice=Number($el("doublePrice").value),singlePrice=Number($el("singlePrice").value);
  const rs=ROOM_NAMES.map((name,i)=>{const type=$el("rtype"+i).value;return {name,type,capacity:type==="single"?1:2,available:+$el("avail"+i).value,price:type==="single"?singlePrice:doublePrice}});
  if(!valid({ac,roomDetails:rs}))return msg("راجع التكييف والأسعار والأماكن الفاضية لكل غرفة.",true,"formStatus");
  const newId=$el("id").value.trim(),building=toDigits($el("building").value.trim());
  $el("area").value=CAMPUS;$el("type").value=[...new Set(rs.map(r=>typeLabel(r.type)))].join(" / ");$el("rooms").value=3;$el("beds").value=sum(rs,"capacity");$el("available").value=sum(rs,"available");$el("price").value=Math.min(...rs.map(r=>r.price));$el("prices").value=rs.map(r=>r.name+": "+r.price).join("\n");
  baseSubmit.call(form,e);if($el("editor").classList.contains("hidden")){const l=data.find(x=>x.id===newId);if(l){Object.assign(l,apartment({...l,ac,doublePrice,singlePrice,roomDetails:rs,building}));persist();render()}}
 };
 const restore=$el("restore").onclick;$el("restore").onclick=()=>{restore();config.brand=BRAND;data=data.map(apartment);$el("defaultDouble").value=config.defaultDoublePrice||"";$el("defaultSingle").value=config.defaultSinglePrice||"";persist();render()};
 const exportData=$el("export").onclick;$el("export").onclick=()=>{settings();getDefaultRates();data=data.map(apartment);config.brand=BRAND;if(!config.demo&&data.some(l=>!valid(l)))return msg("راجع التكييف والسعر والأماكن الفاضية في كل شقة حقيقية.",true);exportData()};
 render();
}
})();
