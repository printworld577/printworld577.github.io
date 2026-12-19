const navigation=document.querySelector("nav");
const menuButton=document.querySelector(".toggle");
function showMenu(open){
  menuButton.setAttribute("aria-expanded",String(open));
  menuButton.setAttribute("aria-label",open?"Hide menu":"Show menu");
  menuButton.querySelector("use").setAttribute("href",open?"#close":"#menu");
  navigation.classList.toggle("open",open);
}
menuButton.addEventListener("click",()=>showMenu(!navigation.classList.contains("open")));
document.addEventListener("click",e=>{
  if (!menuButton.contains(e.target)) showMenu(false);
});
document.addEventListener("keydown",e=>{
  if (e.key==="Escape" && navigation.classList.contains("open")){
    showMenu(false);menuButton.focus();
  }
});

const one=selector=>document.querySelector(selector);
const panel=one('#request'), launcher=one('#whatsapp'), product=one('#product');
const widthField=one('#panel-width'), typeField=one('#panel-type');
const quantity=one('#quantity'), notes=one('#specs'), flag=one('#flag-size');
const flagKind=one('#flag-kind'), deskSize=one('#desk-size');
const isTable=()=>['single-table-flag','dual-desk-flags'].includes(flagKind?.value);
const isBunting=()=>flagKind?.value==='triangular-bunting';
function updateFlagFields(){
  const row=one('#desk-row'), size=one('#measure-row');
  if(!row||!size||!deskSize)return;
  const strip=product.value==='flags' && isBunting();
  one('#quantity-label').textContent=strip?'Strips':'Quantity';
  one('#measure-label').textContent=strip?'Length per strip':'Flag size';
  flag.placeholder=strip?'e.g. 10 ft or 3 m':'Width × height, including units';
  notes.placeholder=strip?'Triangle size, colours or deadline':'Colours, artwork or deadline';
  row.hidden=!isTable();
  size.hidden=isTable() && Boolean(deskSize.value);
}
flagKind?.addEventListener('change',()=>{ flag.value='';updateFlagFields(); });
deskSize?.addEventListener('change', updateFlagFields);
const catalogue=one('#catalogue');
if(catalogue){
  const filters=[...catalogue.querySelectorAll('[data-filter]')];
  const cards=[...catalogue.querySelectorAll('[data-group]')];
  function showGroup(group){
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===group)));
    cards.forEach(c=>c.hidden=group!=='all' && c.dataset.group!==group);
    one('#result-count').textContent=cards.filter(c=>!c.hidden).length+' '+(catalogue.dataset.item||'flag styles')+' shown';
  }
  catalogue.querySelector('.flag-filters').hidden=false;
  filters.forEach(b=>b.addEventListener('click',()=>showGroup(b.dataset.filter)));
  function revealTarget(){
    const target=cards.find(c=>'#'+c.id===location.hash);
    if(target?.hidden){
      showGroup('all');
      target.scrollIntoView({block:'start'});
    }
  }
  window.addEventListener('hashchange',revealTarget);
}


const isLanyard=id=>id==='lanyards'||id==='lanyard-set';
const useField=one('#lanyard-use');
const lanyard={width:'16 mm',pack:'lanyards'};
const keychain={width:'16 mm',kind:'Satin'};
const quoteParams=new URLSearchParams(location.search);
const priority=quoteParams.get('utm_content')==='website_quote';
const orderLink=one('#send-ribbon');
function lanyardMessage(){
  const item=lanyard.pack==='lanyard-set'?'ID cards with matching 36-inch lanyards':'36-inch custom printed lanyards';
  const rows=['Hello Print World, I would like to order '+item+'.','Ribbon width: '+lanyard.width];
  if(useField.value)rows.push('For: '+useField.selectedOptions[0].textContent);
  if(quantity.value && quantity.validity.valid)rows.push('Quantity: '+quantity.valueAsNumber);
  if(notes.value.trim())rows.push('Details: '+notes.value.trim());
  rows.push('Please confirm the price and collection date.',priority?'Priority quote request via website':'Print World website enquiry');
  return rows;
}
function updateOrderLink(){
  if(orderLink)orderLink.href='https://wa.me/923363454702?text='+encodeURIComponent(lanyardMessage().join('\n'));
}
function mirrorLanyard(){
  document.querySelectorAll('input[name="width"],input[name="pack"]').forEach(input=>{
    input.checked=input.value===lanyard[input.name];
  });
  const summary=one('[data-order-note]');
  if(summary)summary.textContent=lanyard.width+' · '+(lanyard.pack==='lanyard-set'?'ID card + lanyard':'Lanyard only');
  updateOrderLink();
}
const currency=new Intl.NumberFormat('en-PK',{maximumFractionDigits:2});
const money=n=>'Rs. '+currency.format(n);
const sheet=window.printRates||{};
function rates(id,eachVariant=false) {
  let rows=sheet[id]||[];
  if(id==='keychains'){
    rows=eachVariant ? Object.values(rows).flatMap(widths=>Object.values(widths).flat()) : rows[keychain.width]?.[keychain.kind]||[];
  }
  // Lanyard rates are width-only. Never assume a rate for a hidden finish.
  if(isLanyard(id)) rows=Array.isArray(rows[lanyard.width]) ? rows[lanyard.width] : [];
  return rows.filter(t=>t&&Number.isInteger(t.min)&&t.min>0&&Number.isFinite(t.price)&&t.price>0).sort((a,b)=>b.min-a.min);
}
function priceLabel(place,text){
  place.hidden=!text;
  place.textContent=text;
}
function fromRate(tiers){
  if(!tiers.length)return '';
  const lowest=tiers.reduce((a,b)=>a.price<b.price?a:b);
  return 'From '+money(lowest.price)+' each'+(lowest.min>1?' for '+lowest.min+'+':'');
}
function refresh(){
  document.querySelectorAll('[data-price]').forEach(el=>{
    const id=el.dataset.price;
    priceLabel(el,fromRate(rates(id,id==='keychains')));
  });
  const units=quantity.valueAsNumber, tiers=rates(product.value);
  const tier=tiers.find(t=>units>=t.min);
  let text=fromRate(tiers);
  if(tier&&quantity.validity.valid){
    text='Estimate: '+money(tier.price*units)+' at '+money(tier.price)+' each';
  }else if(tiers.length&&Number.isFinite(units)){
    text='Ask us about pricing for this quantity.';
  }
  priceLabel(one('#estimate'),text);
}
function showChoices(){
  const id=product.value;
  const ribbon=isLanyard(id);
  one('#rib-fields').hidden=!ribbon && id!=='keychains';
  one('#type-label').hidden=id!=='keychains';
  one('#use-label').hidden=!ribbon;
  one('#flag-field').hidden=id!=='flags';
  one('#send-text').textContent=ribbon?'Order Now':'Continue to WhatsApp';
  if(ribbon){
    lanyard.pack=id;
    widthField.value=lanyard.width;
    mirrorLanyard();
  }else if(id==='keychains'){
    widthField.value=keychain.width;
    typeField.value=keychain.kind;
  }
  updateFlagFields();
  refresh();
}
function syncChoice(){
  if(isLanyard(product.value)){
    lanyard.width=widthField.value;
    mirrorLanyard();
  }else if(product.value==='keychains'){
    keychain.width=widthField.value;
    keychain.kind=typeField.value;
  }
  refresh();
}
document.querySelectorAll('input[name="width"],input[name="pack"]').forEach(input=>input.addEventListener('change',()=>{
  lanyard[input.name]=input.value;
  product.value=lanyard.pack;
  showChoices();
}));
useField.addEventListener('change',updateOrderLink);
quantity.addEventListener('input',updateOrderLink);
notes.addEventListener('input',updateOrderLink);
document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>{
  const preview=one('#ribbon-picture');
  preview.className='picture '+button.dataset.view;
  preview.setAttribute('aria-label',button.dataset.view==='whole'?'Two full-length printed neck lanyards with silver clips':'Close-up of custom printed ribbons with silver fastenings');
  document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
}));
product.addEventListener('change',showChoices);
widthField.addEventListener('change',syncChoice);
typeField.addEventListener('change',syncChoice);
quantity.addEventListener('input',refresh);
let lastButton=launcher;
function setPanel(open,source){
  if(open){
    lastButton=source||launcher;
    if(source?.hasAttribute('data-current-order'))product.value=lanyard.pack;
    else if(source?.dataset.ask)product.value=source.dataset.ask;
    if(source?.dataset.use)useField.value=source.dataset.use;
    if (source?.dataset.flag) {
      const requested=source.dataset.flag;
      if(requested!==flagKind.value) flag.value='';
      flagKind.value=requested;
      if(source.dataset.size) deskSize.value=source.dataset.size;
    }
    showChoices();
    showMenu(false);
  }
  panel.hidden=!open;
  launcher.setAttribute('aria-expanded',String(open));
  launcher.setAttribute('aria-label',open?'Close WhatsApp quote panel':'Open WhatsApp quote panel');
  launcher.title=open?'Close quote panel':'WhatsApp Print World';
  launcher.querySelector('use').setAttribute('href',open?'#close':'#wa');
  if(open){
    panel.scrollTop=0;
    one('#dismiss').focus({preventScroll:true});
  }else if(panel.contains(document.activeElement)||document.activeElement===document.body){
    lastButton.focus({preventScroll:true});
  }
}
launcher.addEventListener('click',()=>setPanel(panel.hidden,launcher));
one('#dismiss').addEventListener('click',()=>setPanel(false));
document.querySelectorAll('[data-ask]').forEach(button=>{
  button.setAttribute('aria-controls','request');
  button.addEventListener('click',()=>setPanel(true,button));
});
document.addEventListener('keydown',event=>{
  if(!panel.hidden&&event.key==='Escape')setPanel(false);
});
document.addEventListener('click',event=>{
  if(!panel.hidden&&!event.target.closest('.contact-dock,[data-ask],.choose,.order-band'))setPanel(false);
});
one('#form').addEventListener('submit',event=>{
  event.preventDefault();
  const id=product.value;
  const name=product.selectedOptions[0].textContent;
  const rows=isLanyard(id)?lanyardMessage():['Hello Print World, could I get a quote for '+name+'?'];
  if(id==='keychains') rows.push('Ribbon: '+keychain.width+' / '+keychain.kind);
  if(id==='flags'){
    if(flagKind?.value) rows.push('Style: '+flagKind.selectedOptions[0].textContent);
    const dimensions=isTable() && deskSize.value ? deskSize.value : flag.value.trim();
    if(dimensions) rows.push((isBunting()?'Length per strip: ':'Flag size: ')+dimensions);
  }
  if(!isLanyard(id)){
    if(quantity.value) rows.push((id==='flags' && isBunting()?'Number of strips: ':'Quantity: ')+quantity.valueAsNumber);
    if(notes.value.trim()) rows.push('Details: '+notes.value.trim());
    rows.push('Please confirm the price and collection date.');
  }
  const body=encodeURIComponent(rows.join('\n'));
  if(event.submitter?.value==='email'){
    location.href='mailto:printworld577@gmail.com?subject='+encodeURIComponent('Quote for '+name)+'&body='+body;
  }else{
    window.open('https://wa.me/923363454702?text='+body,'_blank','noopener,noreferrer');
  }
});
if(orderLink){
  const campaign=quoteParams.get('utm_campaign');
  if(campaign==='karachi_schools')useField.value='schools';
  if(campaign==='karachi_travel')useField.value='travel';
}
showChoices();
if(orderLink && priority)setPanel(true,one('.ribbon-intro [data-ask]'));
