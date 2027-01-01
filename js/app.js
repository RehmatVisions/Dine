/* Dine connected front-end demo. All roles share one local state on this browser. */
(()=> {
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const money=n=>'Rs. '+Number(n||0).toLocaleString('en-PK');
const now=()=>Date.now();
const menu=[
{id:1,name:'House smash burger',desc:'Double patty, cheddar, lettuce & house sauce',price:1250,cat:'Mains',img:'photo-1568901346375-23c9450c58cd',options:['Extra cheese','No onions','Sauce on side']},
{id:2,name:'Garden pizza',desc:'Roasted vegetables, mozzarella & basil',price:1650,cat:'Mains',img:'photo-1571407970349-bc81e7e96d47',options:['Extra cheese','No olives']},
{id:3,name:'Creamy Alfredo pasta',desc:'Cream sauce, parmesan & fresh herbs',price:1450,cat:'Mains',img:'photo-1473093295043-cdd812d0e601',options:['Extra parmesan','No mushrooms']},
{id:4,name:'Crispy loaded fries',desc:'Golden fries, parmesan & garlic aioli',price:780,cat:'Sides',img:'photo-1573080496219-bb080dd4f877',options:['Extra spicy','Sauce on side']},
{id:5,name:'Garden salad',desc:'Crisp greens, cucumber & citrus dressing',price:690,cat:'Sides',img:'photo-1512621776951-a57141f2eefd',options:['No onion','Dressing separate']},
{id:6,name:'Iced peach tea',desc:'Fresh brewed tea, peach & mint',price:450,cat:'Drinks',img:'photo-1556679343-c7306c1976bc',options:['Less ice','No sugar']},
{id:7,name:'Citrus cooler',desc:'Orange, lemon & sparkling water',price:520,cat:'Drinks',img:'photo-1513558161293-cdaf765edfd4',options:['No ice','Less sweet']},
{id:8,name:'Chocolate brownie',desc:'Warm brownie with vanilla cream',price:650,cat:'Desserts',img:'photo-1606313564200-e75d5e30476c',options:['Warm it up','No cream']}
];
const KEY='dine-demo-v3';
const fresh=()=>({orders:[],requests:[],tableNotes:{},cart:[],table:8,filter:'All',search:'',activeView:'kitchen',nextOrder:101,etaDefaults:{kitchen:18,waiter:5}});
let state;try{const stored=JSON.parse(localStorage.getItem(KEY));state=stored&&typeof stored==='object'?{...fresh(),...stored}:fresh();if(!Array.isArray(state.orders))state.orders=[];if(!Array.isArray(state.requests))state.requests=[];if(!Array.isArray(state.cart))state.cart=[];state.cart=state.cart.filter(x=>x&&menu.some(d=>d.id===+x.id)&&Number.isInteger(+x.qty)&&+x.qty>0).map((x,i)=>({...x,id:+x.id,qty:Math.min(99,+x.qty),options:Array.isArray(x.options)?x.options.filter(v=>typeof v==='string').slice(0,8):[],lineId:x.lineId||('legacy-'+i)}));if(!['kitchen','floor','service','owner'].includes(state.activeView))state.activeView='kitchen';if(!Number.isFinite(+state.table)||state.table<1||state.table>12)state.table=8}catch{state=fresh()}
let lineSequence=0;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}};
const toast=msg=>{const el=$('#toast');if(!el)return;el.textContent=msg;el.classList.add('show');clearTimeout(window.dineToastTimer);window.dineToastTimer=setTimeout(()=>el.classList.remove('show'),2800)};
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const photo=id=>'https://images.unsplash.com/'+id+'?auto=format&fit=crop&w=640&q=82';
const table=()=>Number($('#table-select')?.value||state.table||8);
const subtotal=items=>items.reduce((n,x)=>n+x.price*x.qty,0);
const activeOrders=()=>state.orders.filter(o=>o.status!=='Served'&&o.status!=='Cancelled');
const statusClass=s=>s.toLowerCase().replace(/[^a-z]+/g,'-');
function renderMenu(){
 const grid=$('#product-grid');if(!grid)return;
 const term=(state.search||'').toLowerCase();
 const items=menu.filter(d=>(state.filter==='All'||d.cat===state.filter)&&(!term||(d.name+' '+d.desc).toLowerCase().includes(term)));
 grid.innerHTML=items.map(d=>'<article class="menu-item"><img src="'+photo(d.img)+'" alt="'+safe(d.name)+'" loading="lazy"><div class="menu-item-copy"><span class="menu-category">'+d.cat+'</span><h4>'+safe(d.name)+'</h4><p>'+safe(d.desc)+'</p><div class="menu-item-bottom"><b>'+money(d.price)+'</b><button data-customize="'+d.id+'" aria-label="Customize '+safe(d.name)+'">+</button></div></div></article>').join('')||'<p class="empty-state">No dishes match your search.</p>';
 grid.querySelectorAll('[data-customize]').forEach(b=>b.onclick=()=>openCustomizer(+b.dataset.customize));grid.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{img.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=640&q=75';img.onerror=null},{once:true}));
}
let customItem=null,customQty=1;
function ensureCustomizer(){if($('#custom-modal'))return;const modal=document.createElement('div');modal.id='custom-modal';modal.className='custom-modal';modal.innerHTML='<div class="custom-panel" role="dialog" aria-modal="true" aria-label="Customize your dish"><img id="custom-photo" alt=""><div class="custom-head"><h3 id="custom-name"></h3><button id="custom-close" aria-label="Close">×</button></div><p id="custom-desc"></p><b id="custom-price"></b><div id="custom-options" class="custom-options"></div><div class="custom-bottom"><div class="custom-qty"><button id="custom-minus">−</button><span id="custom-qty">1</span><button id="custom-plus">+</button></div><button class="button button-dark" id="custom-add">Add to order</button></div></div>';document.body.appendChild(modal);modal.addEventListener('click',e=>{if(e.target===modal)closeCustomizer()});$('#custom-close').onclick=closeCustomizer;$('#custom-minus').onclick=()=>{customQty=Math.max(1,customQty-1);$('#custom-qty').textContent=customQty};$('#custom-plus').onclick=()=>{customQty=Math.min(20,customQty+1);$('#custom-qty').textContent=customQty};$('#custom-add').onclick=()=>{if(!customItem)return;const options=Array.from(document.querySelectorAll('#custom-options input:checked')).map(x=>x.value);const existing=state.cart.find(x=>x.id===customItem.id&&JSON.stringify(x.options||[])===JSON.stringify(options));if(existing)existing.qty=Math.min(99,existing.qty+customQty);else state.cart.push({lineId:'line-'+now()+'-'+(++lineSequence),id:customItem.id,qty:customQty,options});save();renderCart();closeCustomizer();$('#cart-drawer')?.classList.add('open');toast('Your customized dish is in the basket')};}
function openCustomizer(id){customItem=menu.find(x=>x.id===id);if(!customItem)return;customQty=1;ensureCustomizer();$('#custom-photo').src=photo(customItem.img);$('#custom-name').textContent=customItem.name;$('#custom-desc').textContent=customItem.desc;$('#custom-price').textContent=money(customItem.price);$('#custom-qty').textContent='1';$('#custom-options').innerHTML=customItem.options.map((x,i)=>'<label class="custom-option"><input type="checkbox" value="'+safe(x)+'"><span>'+safe(x)+'</span></label>').join('');$('#custom-modal').classList.add('open');document.body.style.overflow='hidden';}
function closeCustomizer(){ $('#custom-modal')?.classList.remove('open');document.body.style.overflow='';}
function renderCart(){
 const count=state.cart.reduce((n,x)=>n+x.qty,0);if($('#cart-count'))$('#cart-count').textContent=count;
 const lines=$('#cart-items');if(!lines)return;
 lines.innerHTML=state.cart.length?state.cart.map((x,index)=>{const d=menu.find(m=>m.id===x.id);if(!d)return '';return '<div class="cart-line"><div><b>'+safe(d.name)+'</b>'+(x.options?.length?'<small class="cart-options">'+safe(x.options.join(' · '))+'</small>':'')+'<small>'+money(d.price)+' each</small><div class="qty-control"><button data-dec="'+index+'">−</button><span>'+x.qty+'</span><button data-inc="'+index+'">+</button><button class="remove-line" data-del="'+index+'">Remove</button></div></div><strong>'+money(d.price*x.qty)+'</strong></div>'}).join(''):'<div class="empty-cart">Your basket is empty.<br><small>Choose something delicious from the menu.</small></div>';
 const sub=subtotal(state.cart.map(x=>({...x,price:menu.find(d=>d.id===x.id).price}))),fee=Math.round(sub*.05),total=sub+fee;
 if($('#subtotal'))$('#subtotal').textContent=money(sub);if($('#service-charge'))$('#service-charge').textContent=money(fee);if($('#grand-total'))$('#grand-total').textContent=money(total);if($('#place-order'))$('#place-order').textContent='Place order · '+money(total);
 lines.querySelectorAll('[data-inc]').forEach(b=>b.onclick=()=>changeQty(+b.dataset.inc,1));lines.querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>changeQty(+b.dataset.dec,-1));lines.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{state.cart.splice(+b.dataset.del,1);save();renderCart()});
}
function changeQty(index,delta){const x=state.cart[index];if(!x)return;x.qty=Math.min(99,x.qty+delta);if(x.qty<1)state.cart.splice(index,1);save();renderCart()}
function orderTotal(o){return o.items.reduce((n,x)=>n+x.price*x.qty,0); }
function placeOrder(){
 if(!state.cart.length){toast('Add at least one dish first');return}if(state.cart.some(x=>!menu.some(d=>d.id===x.id)||!Number.isInteger(+x.qty)||x.qty<1)){toast('Your basket needs refreshing. Please add the dishes again.');state.cart=[];save();renderCart();return}
 const items=state.cart.map(x=>({...x,name:menu.find(d=>d.id===x.id).name,price:menu.find(d=>d.id===x.id).price,options:x.options||[]}));
 const o={id:state.nextOrder++,table:table(),items,note:$('#special-note')?.value.trim()||'',status:'New',created:now(),eta:18,etaBy:'Kitchen',updates:[{status:'Order placed',at:now(),note:'Your order has been sent to the kitchen.'}]};
 state.orders.unshift(o);state.cart=[];if($('#special-note'))$('#special-note').value='';save();renderCart();renderHistory();renderWorkspace();$('#cart-drawer')?.classList.remove('open');toast('Order #'+o.id+' sent to kitchen!');
}
function addUpdate(o,status,note){o.status=status;o.updates.push({status,at:now(),note});o.updated=now();save();renderWorkspace();renderHistory()}
function elapsed(o){return Math.max(0,Math.floor((now()-o.created)/60000))}
function etaText(o){if(o.status==='Ready')return 'Ready for collection';if(o.status==='Served')return 'Served';const remaining=Math.max(0,(o.eta||0)-elapsed(o));return remaining===0?'Due any moment':remaining+' min · '+(o.etaBy||'Kitchen')+' estimate'}
function renderHistory(){
 const el=$('#order-history');if(!el)return;
 const mine=state.orders.filter(o=>o.table===table());
 el.innerHTML=mine.length?'<h4 class="history-title">Your order tracking</h4>'+mine.map(o=>'<article class="tracking-card"><div class="tracking-top"><div><small>TABLE '+String(o.table).padStart(2,'0')+'</small><b>Order #'+o.id+'</b></div><span class="status-pill '+statusClass(o.status)+'">'+o.status+'</span></div><div class="tracking-eta"><span>Estimated time</span><b>'+etaText(o)+'</b></div><div class="progress-track"><i style="width:'+({New:15,Accepted:30,Preparing:55,Ready:85,Served:100,Cancelled:0}[o.status]||10)+'%"></i></div><div class="tracking-updates">'+o.updates.slice(-3).reverse().map(u=>'<p><b>'+safe(u.status)+'</b><small>'+safe(u.note)+' · '+new Date(u.at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})+'</small></p>').join('')+'</div><div class="guest-order-actions"><button data-call="waiter" data-order="'+o.id+'">♧ Call waiter</button><button data-call="bell" data-order="'+o.id+'">🔔 Service bell</button><button data-call="message" data-order="'+o.id+'">✉ Message</button><button data-call="bill" data-order="'+o.id+'">Request bill</button></div></article>').join(''):'<p class="empty-state">Your placed orders and live preparation updates will appear here.</p>';
 el.querySelectorAll('[data-call]').forEach(b=>b.onclick=()=>createRequest(b.dataset.call,+b.dataset.order));
}
function createRequest(type,orderId){
 const labels={waiter:'Waiter requested',bell:'Service bell pressed',message:'Guest message sent',bill:'Bill requested'};
 const message=type==='message'?(prompt('Write a short message for the waiter:')||''):'';if(type==='message'&&!message.trim())return;const req={id:'R'+(now().toString().slice(-6)),table:table(),orderId,type,label:labels[type]||'Guest request',message,status:'Pending',created:now()};
 state.requests.unshift(req);save();renderWorkspace();renderHistory();toast('Request sent to the floor team');
}
function renderWorkspace(){
 const view=$('#workspace-view');if(!view)return;
 const active=state.activeView||'kitchen';
 $$('.workspace-tab').forEach(b=>b.classList.toggle('active',b.dataset.view===active));
 if($('#workspace-title'))$('#workspace-title').textContent=({kitchen:'Kitchen display',floor:'Floor plan',service:'Waiter & guest requests',owner:'Owner overview'})[active];
 if($('#new-order-count'))$('#new-order-count').textContent=state.orders.filter(o=>['New','Accepted'].includes(o.status)).length;
 if($('#service-count'))$('#service-count').textContent=state.requests.filter(r=>r.status==='Pending').length;
 if(active==='kitchen')view.innerHTML=renderKitchen();
 if(active==='floor')view.innerHTML=renderFloor();
 if(active==='service')view.innerHTML=renderService();
 if(active==='owner')view.innerHTML=renderOwner();
}
function renderKitchen(){
 const orders=state.orders.filter(o=>o.status!=='Served'&&o.status!=='Cancelled');
 if(!orders.length)return '<div class="workspace-empty"><span>✳</span><h4>No orders yet</h4><p>Place an order in the customer demo above. It will appear here automatically.</p><a href="#guest-demo">Go to customer demo ↗</a></div>';
 return '<div class="workspace-toolbar"><span>'+orders.length+' active order(s)</span><small>Set a preparation estimate for each ticket.</small></div><div class="kitchen-grid">'+orders.map(o=>'<article class="kitchen-ticket '+statusClass(o.status)+'"><div class="ticket-head"><div><small>TABLE '+String(o.table).padStart(2,'0')+' · ORDER #'+o.id+'</small><h4>'+o.status+'</h4></div><span>'+elapsed(o)+' min ago</span></div><div class="ticket-items">'+o.items.map(i=>'<p><b>'+i.qty+' ×</b> '+safe(i.name)+(i.options?.length?'<small class="ticket-custom-options"> · '+safe(i.options.join(', '))+'</small>':'')+'</p>').join('')+'</div>'+(o.note?'<div class="ticket-note">Note: '+safe(o.note)+'</div>':'')+'<div class="eta-editor"><label>Prep estimate (minutes)</label><div><input type="number" min="1" max="180" value="'+(o.eta||18)+'" data-eta="'+o.id+'"><button data-seteta="'+o.id+'">Update ETA</button></div></div><div class="ticket-actions">'+(o.status==='New'?'<button class="primary-action" data-status="Accepted" data-id="'+o.id+'">Accept order</button>':'')+(o.status==='Accepted'?'<button class="primary-action" data-status="Preparing" data-id="'+o.id+'">Start preparing</button>':'')+(o.status==='Preparing'?'<button class="primary-action" data-status="Ready" data-id="'+o.id+'">Mark ready</button>':'')+(o.status==='Ready'?'<button class="primary-action" data-status="Served" data-id="'+o.id+'">Mark served</button>':'')+'<button class="quiet-action" data-status="Cancelled" data-id="'+o.id+'">Cancel</button></div></article>').join('')+'</div>';
}
function renderFloor(){
 const tables=Array.from({length:12},(_,i)=>i+1);
 return '<div class="floor-legend"><span>● Available</span><span>● Active order</span><span>● Needs attention</span></div><div class="floor-board">'+tables.map(n=>{const os=activeOrders().filter(o=>o.table===n);const req=state.requests.some(r=>r.table===n&&r.status==='Pending');const cls=req?'needs-help':os.length?'occupied':'';return '<button class="floor-table '+cls+'" data-table-focus="'+n+'"><strong>'+String(n).padStart(2,'0')+'</strong><small>'+(req?'Waiter needed':os.length?os.length+' active order(s)':'Available')+'</small>'+(os.length?'<em>#'+os.map(o=>o.id).join(', #')+'</em>':'')+'</button>'}).join('')+'</div><p class="workspace-hint">Table status is derived from current orders and open service requests. Select a table to filter its orders in the customer tracker.</p>';
}
function renderService(){
 const reqs=state.requests;
 return '<div class="service-intro"><h4>Waiter call centre</h4><p>Guests can call a waiter, press the service bell, send a message or request their bill from their order tracker.</p></div><div class="request-list">'+(reqs.length?reqs.map(r=>'<article class="request-card '+(r.status==='Pending'?'pending':'')+'"><div><small>TABLE '+String(r.table).padStart(2,'0')+' · '+new Date(r.created).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})+'</small><h4>'+safe(r.label)+'</h4><p>'+(r.orderId?'Linked to order #'+r.orderId:'Guest needs assistance')+(r.message?'<br>Message: '+safe(r.message):'')+'</p><span class="status-pill '+statusClass(r.status)+'">'+r.status+'</span></div><div class="request-actions">'+(r.status==='Pending'?'<button data-req="'+r.id+'" data-reqstatus="Acknowledged">Acknowledge</button><button data-req="'+r.id+'" data-reqstatus="Resolved">Resolve</button>':'<button data-req="'+r.id+'" data-reqstatus="Resolved">Mark resolved</button>')+(r.orderId?'<div class="waiter-eta"><label>Waiter ETA (minutes)</label><input type="number" min="1" max="180" value="'+(state.orders.find(o=>o.id===r.orderId)?.eta||5)+'" data-waitereta="'+r.orderId+'"><button data-setwaitereta="'+r.orderId+'">Update guest time</button></div>':'')+'</div></article>').join(''):'<div class="workspace-empty"><span>♧</span><h4>No guest requests</h4><p>Call a waiter or press the service bell in the customer demo to see requests here.</p><a href="#guest-demo">Try customer demo ↗</a></div>')+'</div>';
}
function renderOwner(){
 const served=state.orders.filter(o=>o.status==='Served'),sales=served.reduce((n,o)=>n+orderTotal(o),0),count=state.orders.length,avg=count?Math.round(state.orders.reduce((n,o)=>n+orderTotal(o),0)/count):0;
 const dishCounts={};state.orders.forEach(o=>o.items.forEach(i=>dishCounts[i.name]=(dishCounts[i.name]||0)+i.qty));const popular=Object.entries(dishCounts).sort((a,b)=>b[1]-a[1]).slice(0,4);
 return '<div class="owner-metrics"><article><small>COMPLETED SALES</small><strong>'+money(sales)+'</strong></article><article><small>TOTAL ORDERS</small><strong>'+count+'</strong></article><article><small>AVERAGE ORDER</small><strong>'+money(avg)+'</strong></article><article><small>ACTIVE ORDERS</small><strong>'+activeOrders().length+'</strong></article></div><div class="owner-lower"><div><h4>Popular menu items</h4>'+(popular.length?popular.map(([name,n])=>'<p class="popular-row"><span>'+safe(name)+'</span><b>'+n+' sold</b></p>').join(''):'<p class="workspace-hint">Popular dishes will appear after guests order.</p>')+'</div><div><h4>Order status</h4>'+['New','Accepted','Preparing','Ready','Served','Cancelled'].map(s=>'<p class="popular-row"><span>'+s+'</span><b>'+state.orders.filter(o=>o.status===s).length+'</b></p>').join('')+'</div></div><p class="workspace-hint">Metrics are calculated from the demo orders saved in this browser. Completed sales count orders marked Served.</p>';
}
function bindWorkspace(){
 const v=$('#workspace-view');if(!v)return;
 v.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.status){const o=state.orders.find(x=>x.id===+b.dataset.id);if(!o)return;const s=b.dataset.status;addUpdate(o,s,s==='Ready'?'Your food is ready. Please wait for service.':s==='Served'?'Your order has been served.':s==='Cancelled'?'The restaurant cancelled this order.':s==='Preparing'?'The kitchen has started preparing your order.':'The kitchen accepted your order.');toast('Order #'+o.id+' updated: '+s);return}
 if(b.dataset.seteta){const id=+b.dataset.seteta,o=state.orders.find(x=>x.id===id),inp=v.querySelector('[data-eta="'+id+'"]');if(o&&inp){o.eta=Math.max(1,Math.min(180,+inp.value||18));o.etaBy='Kitchen';o.updates.push({status:'ETA updated',at:now(),note:'Kitchen updated estimated time to '+o.eta+' minutes.'});save();renderWorkspace();renderHistory();toast('Customer tracking time updated')}return}
 if(b.dataset.req){const r=state.requests.find(x=>x.id===b.dataset.req);if(r){r.status=b.dataset.reqstatus;save();renderWorkspace();renderHistory();toast('Guest request '+r.status.toLowerCase())}return}
 if(b.dataset.setwaitereta){const id=+b.dataset.setwaitereta,o=state.orders.find(x=>x.id===id),inp=v.querySelector('[data-waitereta="'+id+'"]');if(o&&inp){o.eta=Math.max(1,Math.min(180,+inp.value||5));o.etaBy='Waiter';o.updates.push({status:'Service time updated',at:now(),note:'Waiter updated estimated time to '+o.eta+' minutes.'});save();renderWorkspace();renderHistory();toast('Waiter updated customer tracking time')}return}
 if(b.dataset.tableFocus){state.table=+b.dataset.tableFocus;if($('#table-select'))$('#table-select').value=state.table;renderHistory();document.querySelector('#guest-demo')?.scrollIntoView({behavior:'smooth'});toast('Showing Table '+state.table)}
 };
}
function render(){
 renderMenu();renderCart();renderHistory();renderWorkspace();
}
function seedDemo(){if(state.orders.length||state.requests.length){toast('Demo already has activity — reset it first to replay');return}const t=8;const sample=[{id:state.nextOrder++,table:t,items:[{id:1,name:menu[0].name,price:1250,qty:1,options:['Extra cheese']},{id:6,name:menu[5].name,price:450,qty:2,options:['Less ice']}],note:'Please make the burger medium spicy.',status:'Preparing',created:now()-8*60000,eta:14,etaBy:'Kitchen',updates:[{status:'Order placed',at:now()-8*60000,note:'Order received.'},{status:'Accepted',at:now()-7*60000,note:'Kitchen accepted the order.'},{status:'Preparing',at:now()-5*60000,note:'Kitchen started preparing.'}]},{id:state.nextOrder++,table:3,items:[{id:2,name:menu[1].name,price:1650,qty:1,options:[]}],note:'',status:'New',created:now()-2*60000,eta:18,etaBy:'Kitchen',updates:[{status:'Order placed',at:now()-2*60000,note:'Order received.'}]}];state.orders=sample;state.requests=[{id:'R'+now().toString().slice(-6),table:8,orderId:sample[0].id,type:'bell',label:'Service bell pressed',message:'',status:'Pending',created:now()-60000}];state.activeView='kitchen';save();render();toast('Sample restaurant activity loaded — explore every role!')}
function init(){
 if(!$('#product-grid'))return;
 const qrTable=Number(new URLSearchParams(location.search).get('table'));if(Number.isInteger(qrTable)&&qrTable>=1&&qrTable<=12)state.table=qrTable;
 if($('#table-select')){$('#table-select').value=state.table;$('#table-select').onchange=e=>{state.table=+e.target.value;save();renderHistory()}}
 $$('.category').forEach(b=>{b.classList.toggle('active',b.dataset.category===state.filter);b.onclick=()=>{state.filter=b.dataset.category;$$('.category').forEach(x=>x.classList.toggle('active',x===b));renderMenu()}});
 $('#menu-search')?.addEventListener('input',e=>{state.search=e.target.value;renderMenu()});
 $('#open-cart')?.addEventListener('click',()=>$('#cart-drawer').classList.add('open'));$('#close-cart')?.addEventListener('click',()=>$('#cart-drawer').classList.remove('open'));
 $('#place-order')?.addEventListener('click',placeOrder);$('#view-orders')?.addEventListener('click',()=>$('#order-history').scrollIntoView({behavior:'smooth',block:'start'}));
 $$('.workspace-tab').forEach(b=>b.onclick=()=>{state.activeView=b.dataset.view;save();renderWorkspace()});
 $('#run-sample-demo')?.addEventListener('click',seedDemo);
 $('#reset-demo')?.addEventListener('click',()=>{if(!confirm('Reset all demo orders, waiter requests and cart data on this browser?'))return;state=fresh();save();$('#table-select').value=8;render();toast('Demo reset successfully')});
 bindWorkspace();render();
 const revealTargets=$$('.section-heading,.feature-card,.journey-grid>div,.steps-grid article,.pricing-card,.guest-app,.workspace,.contact .container');revealTargets.forEach((el,i)=>{el.classList.add('reveal-ready');el.dataset.delay=String(i%4)});if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{threshold:.12});revealTargets.forEach(el=>observer.observe(el))}else revealTargets.forEach(el=>el.classList.add('is-visible'));
 window.addEventListener('scroll',()=>$('.site-header')?.classList.toggle('scrolled',window.scrollY>20),{passive:true});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeCustomizer();$('#cart-drawer')?.classList.remove('open')}});window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){try{const incoming=JSON.parse(e.newValue);if(incoming&&Array.isArray(incoming.orders)){state={...fresh(),...incoming};render()}}catch{}}});
 setInterval(()=>{renderHistory();if(state.activeView==='kitchen')renderWorkspace()},30000);
 $$('.menu-toggle').forEach(b=>b.onclick=()=>$('.nav-links')?.classList.toggle('open'));
 $$('.nav-links a').forEach(a=>a.onclick=()=>$('.nav-links')?.classList.remove('open'));
}
document.addEventListener('DOMContentLoaded',init);
})();