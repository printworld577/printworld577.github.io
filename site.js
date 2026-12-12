const modal=document.querySelector("#request");
const field=document.querySelector("#product");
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
document.querySelectorAll("[data-ask]").forEach(button=>{
  button.addEventListener("click",()=>{
    if(button.dataset.ask) field.selectedIndex=Number(button.dataset.ask);
    modal.showModal();
    document.body.classList.add("locked");
  });
});
document.querySelector("#dismiss").addEventListener("click",()=>modal.close());
modal.addEventListener("close",()=>document.body.classList.remove("locked"));
modal.addEventListener("click",e=>{if(e.target===modal)modal.close()});
document.querySelector("#form").addEventListener("submit",event=>{
  event.preventDefault();
  const qty=document.querySelector("#quantity").valueAsNumber;
  const extra=document.querySelector("#specs").value.trim();
  const body=encodeURIComponent(["Hello Print World, could you please quote for this order?","Product: "+field.value,"Quantity: "+qty,extra,"Please let me know the price and collection date."].filter(Boolean).join("\n"));
  if (event.submitter?.value==="email"){
    location.href="mailto:printworld577@gmail.com?subject="+encodeURIComponent("Printing quote | "+field.value)+"&body="+body;
  }else{
    window.open("https://wa.me/923363454702?text="+body,"_blank","noopener,noreferrer");
  }
});

