/* Qareeb v2: student residence directory and room-level enquiry workflow.
   Each room stores capacity, available beds, and the monthly price PER BED.
   Demo examples are fictional; no reservation is confirmed by WhatsApp. */
(()=>{
"use strict";
const ROOM_NAMES=["الغرفة الأولى","الغرفة الوسطى","الغرفة الأخيرة"];
const CAMPUS="سكن مصر – مدينة الهضبة";
const sum=(list,field)=>list.reduce((n,r)=>n+Number(r[field]||0),0);
const escape=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const number=n=>Number(n).toLocaleString("ar-EG");
const id=x=>document.getElementById(x);
const toDigits=s=>String(s??"").replace(/[٠-٩]/g,c=>"٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/[۰-۹]/g,c=>"۰۱۲۳۴۵۶۷۸۹".indexOf(c));
function integer(n,min,max){n=Number(n);return Number.isInteger(n)&&n>=min&&n<=max}
function roomData(l){
 if(Array.isArray(l.roomDetails)&&l.roomDetails.length===3) return l.roomDetails.map((r,i)=>({name:ROOM_NAMES[i],capacity:Number(r.capacity),available:Number(r.available),price:Number(r.price),ac:r.ac===true?true:r.ac===false?false:null}));
 if(!String(l.id).startsWith("D-"))return ROOM_NAMES.map(name=>({name,capacity:0,available:0,price:0,ac:null}));
 // The original listings are explicitly fictional. Split their capacities for the demo.
 const beds=Math.max(3,+l.beds||6), avail=Math.max(0,+l.available||0);
 let left=avail;
 return ROOM_NAMES.map((name,i)=>{const capacity=Math.floor(beds/3)+(i<beds%3?1:0),available=Math.min(capacity,left);left-=available;return {name,capacity,available,price:+(l.prices?.[i]?.[1]||l.price||1000),ac:i===0&&l.features?.includes("تكييف")?true:i===2?true:false}});
}
function acLabel(r){return r.ac===true?"مكيفة":r.ac===false?"غير مكيفة":"التكييف غير محدد"}
function validateRooms(rooms){return rooms.length===3&&rooms.every(r=>integer(r.capacity,1,12)&&integer(r.available,0,r.capacity)&&integer(r.price,1,1000000))}
function normalizeListing(l){
 const isDemo=String(l.id).startsWith("D-");
 const roomDetails=roomData(l), active=roomDetails.filter(r=>r.capacity>0),forSale=active.filter(r=>r.available>0);
 const priceList=(forSale.length?forSale:active).map(r=>r.price).filter(p=>p>0);
 return {...l,area:CAMPUS,building:String(l.building||""),roomDetails,rooms:3,beds:sum(roomDetails,"capacity"),available:sum(roomDetails,"available"),price:priceList.length?Math.min(...priceList):0,prices:roomDetails.map(r=>[r.name,r.price]),type:"٣ غرف",title:isDemo?("شقة "+l.gender+" — نموذج "+String(l.id).slice(2)):l.title};
}
function messageFor(l,room,quantity){
 return ["السلام عليكم، أرغب في الاستفسار عن حجز سكن طلابي قرب جامعة بدر بأسيوط.","المنطقة: "+CAMPUS,"كود السكن: "+l.id,"نوع السكن: "+l.gender,"الغرفة: "+room.name,"التكييف: "+acLabel(room),"عدد الأسرّة المطلوبة: "+quantity,"السعر الشهري للسرير: "+room.price+" جنيه","الإجمالي الشهري: "+room.price*quantity+" جنيه","يرجى تأكيد التوفر والسعر وموعد المعاينة قبل الحجز."].join("\n");
}
const style=document.createElement("style");style.textContent=`
.logo .logo-icon{color:#fff}
.room-panel{border:1px solid var(--line,#d7e3e5);background:var(--bg,#f1f6f6);padding:15px;border-radius:13px;margin-top:16px}
.room-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:9px}
.room-choice{background:var(--surface,#fff);color:var(--text,#153b43);border:1px solid var(--line,#d7e3e5);padding:12px;border-radius:11px;text-align:right;font-size:14px;font-weight:400}
.room-choice strong,.room-choice span{display:block}.room-choice strong{font-size:17px}
.room-choice span{color:var(--muted,#607781)}.room-choice[aria-pressed=true]{border:2px solid var(--brand,#0c6967);background:var(--soft,#e2f4ef)}
.room-total{font-size:21px;font-weight:bold;color:var(--brand,#0c6967)}
.room-quantity{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:14px 0}
.room-quantity select{padding:8px;color:var(--text,#153b43);background:var(--surface,#fff);border:1px solid var(--line,#d7e3e5);border-radius:8px}
.booking-message{white-space:pre-wrap;font:inherit;color:var(--muted,#607781);width:100%;border:1px solid var(--line,#d7e3e5);border-radius:10px;padding:10px;background:var(--surface,#fff)}
.room-edit{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}
.room-edit fieldset{border:1px solid #d7e3e5;border-radius:10px;padding:10px;min-width:0;margin:0}
.room-edit label{display:grid;gap:4px;margin:6px 0;font-size:14px}
@media(max-width:600px){.room-grid,.room-edit{grid-template-columns:1fr}.room-choice{display:grid;grid-template-columns:1fr 1fr;gap:2px}.room-choice strong{grid-column:1/-1}}
`;document.head.append(style);
if(id("grid")){
 // Normalize published data before re-rendering, without fabricating real apartment inventory.
 LISTINGS.splice(0,LISTINGS.length,...LISTINGS.map(normalizeListing));
 document.title="سكن قريب | سكن مصر في الهضبة – سكن طلاب جامعة بدر بأسيوط";
 const meta=document.querySelector('meta[name="description"]');if(meta)meta.content="دليل سكن مصر في مدينة الهضبة بمدينة ناصر، للطلاب قرب جامعة بدر بأسيوط. قارن غرف الشباب والبنات والأسعار والتوفر واطلب المعاينة بالواتساب.";
 const eyebrow=document.querySelector(".eyebrow");if(eyebrow)eyebrow.textContent="⌖ سكن مصر · مدينة الهضبة · مدينة ناصر بأسيوط";
 const hero=document.querySelector(".hero p");if(hero)hero.textContent="سكن طلاب جامعة بدر بأسيوط في سكن مصر بالهضبة. اختار الشقة والغرفة، وقارن أسعار الأسرّة واطلب المعاينة بالكود.";
 const area=id("area");area.replaceChildren(new Option("كل المناطق",""),new Option(CAMPUS,CAMPUS));
 id("q").placeholder="ابحث بكود السكن أو الشباب / البنات...";
 const demo=id("demo");demo.innerHTML="<strong>نسخة تجريبية:</strong> الشقق والأسعار والتوفر أمثلة خيالية حتى تُضاف بيانات السكن الحقيقية. يمكنك تجربة اختيار الغرفة والعدد ورسالة الحجز، لكن الإرسال غير مفعّل.";
 const acWrap=document.createElement("label");acWrap.innerHTML="<span>التكييف</span><select id='acFilter'><option value=''>الكل</option><option value='yes'>مكيفة</option><option value='no'>غير مكيفة</option></select>";document.querySelector(".controls").prepend(acWrap);
 id("acFilter").onchange=()=>{limit=6;render()};const baseReset=reset;reset=function(){id("acFilter").value="";baseReset()};id("reset").onclick=reset;
 const baseFiltered=filtered;
 filtered=function(){const raw=id("q").value,normalized=normalize(raw),ac=id("acFilter").value,budget=Number(id("budget").value),availableOnly=id("available").checked;id("q").value="";const matches=baseFiltered().filter(l=>(!normalized||normalize([l.title,l.id,l.area,l.gender,l.type,l.building,...l.features,...l.roomDetails.map(r=>r.name)].join(" ")).includes(normalized))&&(!ac||l.roomDetails.some(r=>r.ac===(ac==="yes")&&(!budget||r.price<=budget)&&(!availableOnly||r.available>0))));id("q").value=raw;return matches};
 const oldDetails=showDetails;
 showDetails=function(l){
  oldDetails(l);
  const body=id("modalBody"), headings=Array.from(body.querySelectorAll("h3"));
  // Existing detail table is superseded by actual room cards; keep features and overall inventory.
  if(headings[0]?.nextElementSibling){headings[0].nextElementSibling.remove();headings[0].remove()}
  const bar=body.querySelector(".bookbar");const panel=document.createElement("section");panel.className="room-panel";
  panel.innerHTML="<h3>اختار الغرفة والسرير</h3><div class='room-grid'></div><div class='room-quantity'><label for='roomQuantity'>عدد الأسرّة المطلوبة</label><select id='roomQuantity' disabled></select><span class='room-total' id='roomTotal'>—</span></div><label for='messagePreview'>رسالة الحجز / المعاينة</label><textarea id='messagePreview' class='booking-message' rows='6' readonly placeholder='اختر غرفة وعدد الأسرّة'></textarea><p style='font-size:13px;margin-top:7px'>الأسعار شهرية. هذا طلب استفسار فقط، وليس حجزاً مؤكداً. التوفر النهائي عند المعاينة.</p><div style='display:flex;gap:8px;flex-wrap:wrap;margin-top:12px'><button class='primary' id='roomBook' disabled>طلب الحجز على واتساب</button><button class='secondary' id='copyBooking' disabled>نسخ تفاصيل الطلب</button></div>";
  bar.before(panel);
  id("modalBook")?.remove();
  const grid=panel.querySelector(".room-grid");let selected=null;
  for(const [i,r] of l.roomDetails.entries()){
   const b=document.createElement("button");b.className="room-choice";b.type="button";b.disabled=r.available<1||r.price<1;b.setAttribute("aria-pressed","false");
   b.innerHTML="<strong>"+escape(r.name)+"</strong><span>"+number(r.capacity)+" سرير · "+number(r.available)+" متاح · "+acLabel(r)+"</span><span>"+(r.price>0?number(r.price)+" جنيه / سرير":"السعر غير محدد")+"</span>";
   b.onclick=()=>{selected=r;for(const x of grid.children)x.setAttribute("aria-pressed",String(x===b));const qty=id("roomQuantity");qty.replaceChildren();for(let n=1;n<=r.available;n++)qty.append(new Option(number(n),String(n)));qty.disabled=false;refresh()};
   grid.append(b);
  }
  function refresh(){if(!selected)return;const qty=Number(id("roomQuantity").value);if(!integer(qty,1,selected.available)){id("roomBook").disabled=true;return}id("roomTotal").textContent=number(selected.price*qty)+" جنيه / شهر";id("messagePreview").value=messageFor(l,selected,qty);id("copyBooking").disabled=false;id("roomBook").disabled=CONFIG.demo||!/^[0-9]{10,15}$/.test(contactNumber(l));id("roomBook").textContent=CONFIG.demo?"تجربة فقط – الإرسال معطّل":id("roomBook").disabled?"رقم التواصل غير مضاف":"طلب الحجز على واتساب"}
  id("roomQuantity").onchange=refresh;
  id("copyBooking").onclick=async()=>{try{await navigator.clipboard.writeText(id("messagePreview").value);showToast("تم نسخ تفاصيل الطلب")}catch{ id("messagePreview").focus();id("messagePreview").select();showToast("حدد الرسالة وانسخها")}};
  id("roomBook").onclick=()=>{if(!selected||CONFIG.demo||id("roomBook").disabled)return;const qty=+id("roomQuantity").value;if(!integer(qty,1,selected.available))return;window.open("https://wa.me/"+contactNumber(l)+"?text="+encodeURIComponent(messageFor(l,selected,qty)),"_blank","noopener,noreferrer")};
 };
 // Card enquiry now always opens the apartment details and room selector; even demos can be previewed.
 book=function(l){if(l&&l.available>0)showDetails(l)};
 function tuneCards(){for(const b of id("grid").querySelectorAll("[data-book]")){const l=find(b.dataset.book);b.disabled=!l||l.available<1;b.textContent=b.disabled?"مكتمل":"اختار الغرفة"}}
 const baseRender=render;render=function(){baseRender();tuneCards()};render();
}
if(id("editor")&&id("form")){
 // The admin only publishes through GitHub. Exact apartment numbers must never be exported.
 data=data.map(normalizeListing);
 const form=id("form"),formgrid=form.querySelector(".formgrid");
 for(const k of ["area","type","price","rooms","beds","available","prices"]){const label=id(k)?.closest("label");if(label){label.classList.add("hidden");id(k).required=false}}
 const section=document.createElement("div");section.className="wide";
 section.innerHTML="<label class='field'><span>رقم / معرف العمارة (اختياري، يُنشر للعامة)</span><input id='building' placeholder='مثلاً B12'></label><p class='muted'>المدينة: سكن مصر – الهضبة، مدينة ناصر بأسيوط (١١٠ عمارات حسب تقسيم المشروع). استخدم كود إعلان مستقل ولا تكتب رقم الشقة الحقيقي في البيانات العامة.</p><h3 style='margin-top:14px'>الثلاث غرف</h3><p class='muted'>السعر الشهري لكل سرير، وعدد الأسرّة الكلي والمتاح لكل غرفة.</p><div class='room-edit'>"+ROOM_NAMES.map((name,i)=>"<fieldset><legend>"+name+"</legend><label>عدد الأسرّة<input type='number' min='1' max='12' id='cap"+i+"' required></label><label>الأسرّة المتاحة<input type='number' min='0' max='12' id='avail"+i+"' required></label><label>السعر / سرير<input type='number' min='1' id='rate"+i+"' required></label><label>التكييف<select id='ac"+i+"' required><option value=''>حدد التكييف</option><option value='yes'>مكيفة</option><option value='no'>غير مكيفة</option></select></label></fieldset>").join("")+"</div>";
 formgrid.prepend(section);
 const oldOpen=open;open=function(l){oldOpen(l);id("building").value=l?.building||"";const r=l?roomData(l):ROOM_NAMES.map(name=>({name,capacity:2,available:2,price:"",ac:null}));r.forEach((x,i)=>{id("cap"+i).value=x.capacity||"";id("avail"+i).value=x.available;id("rate"+i).value=x.price||"";id("ac"+i).value=x.ac===true?"yes":x.ac===false?"no":""});id("area").value=CAMPUS;id("type").value="٣ غرف";id("rooms").value=3};
 id("add").onclick=()=>open();
 // Run before the existing form handler, which validates and stores the common fields.
 form.addEventListener("submit",e=>{const rooms=ROOM_NAMES.map((name,i)=>({name,capacity:Number(id("cap"+i).value),available:Number(id("avail"+i).value),price:Number(id("rate"+i).value),ac:id("ac"+i).value==="yes"?true:id("ac"+i).value==="no"?false:null}));if(!validateRooms(rooms)||rooms.some(r=>r.ac===null)){e.preventDefault();e.stopImmediatePropagation();msg("راجع عدد الأسرّة والسعر في كل غرفة؛ المتاح لا يتجاوز العدد الكلي.",true,"formStatus");return}
 const oldId=editing,newId=id("id").value.trim();id("area").value=CAMPUS;id("type").value="٣ غرف";id("rooms").value=3;id("beds").value=sum(rooms,"capacity");id("available").value=sum(rooms,"available");id("price").value=Math.min(...rooms.map(r=>r.price));id("prices").value=rooms.map(r=>r.name+": "+r.price).join("\n");const building=toDigits(id("building").value.trim());
 // The base handler executes synchronously. Only augment a successfully saved entry.
 queueMicrotask(()=>{if(id("editor").classList.contains("hidden")){const l=data.find(x=>x.id===newId);if(l){Object.assign(l,normalizeListing({...l,roomDetails:rooms,building}));persist();render()}}});
 },true);
 const previousRestore=id("restore").onclick;id("restore").onclick=()=>{previousRestore();data=data.map(normalizeListing);persist();render()};
 const originalExport=id("export").onclick;id("export").onclick=()=>{if(!config.demo&&data.some(l=>(!validateRooms(roomData(l))||roomData(l).some(r=>r.ac===null))))return msg("كل إعلان حقيقي يحتاج بيانات الثلاث غرف والأسعار والتوفر.",true);data=data.map(normalizeListing);originalExport()};
 render();
}
})();
