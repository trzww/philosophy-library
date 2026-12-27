const books = [
  {id:"meditations",title:"Meditations",author:"Marcus Aurelius",category:"Stoicism",tag:"stoicism",year:"c. 180 AD",symbol:"✧",cover:"#34382f",ink:"#e5dfc9",description:"Private reflections from a Roman emperor on self-command, virtue, mortality, and meeting life with a steady mind.",url:"https://www.gutenberg.org/ebooks/2680",availability:"Free public-domain edition · Read online at Project Gutenberg.",note:"This classic is in the public domain. The reading link opens the free Project Gutenberg edition."},
  {id:"republic",title:"The Republic",author:"Plato",category:"Ancient philosophy",tag:"classics",year:"c. 375 BC",symbol:"◉",cover:"#3a3027",ink:"#e8d7bd",description:"A foundational dialogue exploring justice, the ideal city, education, truth, and what it means to live well.",url:"https://www.gutenberg.org/ebooks/1497",availability:"Free public-domain edition · Read online at Project Gutenberg.",note:"This classic is in the public domain. The reading link opens a free public-domain translation."},
  {id:"problems",title:"The Problems of Philosophy",author:"Bertrand Russell",category:"Epistemology",tag:"classics",year:"1912",symbol:"◇",cover:"#28343a",ink:"#dce4df",description:"A clear introduction to philosophical questions about appearance and reality, knowledge, truth, and the limits of certainty.",url:"https://www.gutenberg.org/ebooks/5827",availability:"Free public-domain edition · Read online at Project Gutenberg.",note:"This work is available in a free public-domain edition."},
  {id:"sophies-world",title:"Sophie's World",author:"Jostein Gaarder",category:"Philosophy & fiction",tag:"classics",year:"1991",symbol:"∞",cover:"#34304a",ink:"#e0d9ee",description:"A novel that introduces the history of philosophy through a mysterious course sent to a teenager.",url:"https://openlibrary.org/search?q=Sophie%27s+World+Jostein+Gaarder",availability:"Copyrighted book · Find a library copy or legal lending edition.",note:"This book is copyrighted, so this library links to catalogue and lending options rather than hosting a free full text."},
  {id:"stranger",title:"The Stranger",author:"Albert Camus",category:"Existentialism",tag:"existentialism",year:"1942",symbol:"☼",cover:"#514034",ink:"#f0dfc8",description:"A spare, unsettling novel about alienation, social expectations, meaning, and the absurd.",url:"https://openlibrary.org/search?q=The+Stranger+Albert+Camus",availability:"Copyrighted book · Find a library copy or legal lending edition.",note:"This book is copyrighted, so this library links to catalogue and lending options rather than hosting a free full text."}
];
const $ = selector => document.querySelector(selector);
const grid=$("#bookGrid"), search=$("#searchInput"), empty=$("#emptyState"), count=$("#visibleCount"), dialog=$("#bookDialog");
let filter="all", showSaved=false, activeBook=null;
let saved=[];
try { saved=JSON.parse(localStorage.getItem("thinking-room-saved")||"[]"); if(!Array.isArray(saved)) saved=[]; } catch { saved=[]; }
function updateSaved(){
  try { localStorage.setItem("thinking-room-saved",JSON.stringify(saved)); } catch {}
  $("#savedCount").textContent=saved.length;
  $("#savedToggle").setAttribute("aria-pressed",String(showSaved));
}
function coverMarkup(book, extraClass=""){
  return `<div class="cover ${extraClass}" style="--cover:${book.cover};--cover-ink:${book.ink}"><div class="cover-inner"><div class="cover-author">${book.author}</div><div class="cover-rule"></div><div class="cover-title">${book.title}</div><div class="cover-symbol">${book.symbol}</div><div class="cover-rule"></div><div class="cover-author">THE THINKING ROOM</div></div></div>`;
}
function render(){
  const query=search.value.trim().toLowerCase();
  const visible=books.filter(book=>
    (filter==="all"||book.tag===filter) &&
    (!showSaved||saved.includes(book.id)) &&
    (!query||[book.title,book.author,book.category,book.description].join(" ").toLowerCase().includes(query))
  );
  grid.innerHTML=visible.map(book=>`<article class="book-card" tabindex="0" role="button" aria-label="View ${book.title}" data-id="${book.id}">
    ${coverMarkup(book)}
    <div class="card-meta"><div class="card-category">${book.category}</div><div class="card-title">${book.title}</div><div class="card-author">${book.author}</div>
    <div class="card-bottom"><span>${book.year}</span><span>${saved.includes(book.id)?'<span class="saved-star">★</span>':'DETAILS'} <span class="arrow">↗</span></span></div></div></article>`).join("");
  empty.hidden=visible.length>0;
  count.textContent=String(visible.length).padStart(2,"0");
  $(".library-foot span:first-child").textContent=`01 — ${String(books.length).padStart(2,"0")}`;
}
function openBook(id){
  activeBook=books.find(book=>book.id===id);
  if(!activeBook)return;
  $("#dialogCover").outerHTML=coverMarkup(activeBook,"dialog-cover").replace("<div class=\"cover dialog-cover\"","<div id=\"dialogCover\" class=\"cover dialog-cover\"");
  $("#dialogCategory").textContent=activeBook.category;
  $("#dialogTitle").textContent=activeBook.title;
  $("#dialogAuthor").textContent=activeBook.author;
  $("#dialogDescription").textContent=activeBook.description;
  $("#dialogAvailability").textContent=activeBook.availability;
  $("#readButton").href=activeBook.url;
  $("#copyrightNote").textContent=activeBook.note;
  updateSaveButton();
  dialog.showModal();
}
function updateSaveButton(){
  $("#dialogSave").textContent=saved.includes(activeBook.id)?"✓ Saved to my list":"＋ Save to my list";
}
grid.addEventListener("click",event=>{
  const card=event.target.closest(".book-card");
  if(card)openBook(card.dataset.id);
});
grid.addEventListener("keydown",event=>{
  const card=event.target.closest(".book-card");
  if(card&&(event.key==="Enter"||event.key===" ")){event.preventDefault();openBook(card.dataset.id);}
});
$("#dialogSave").addEventListener("click",()=>{
  if(!activeBook)return;
  saved=saved.includes(activeBook.id)?saved.filter(id=>id!==activeBook.id):[...saved,activeBook.id];
  updateSaved();updateSaveButton();render();
});
$("#dialogClose").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close();});
document.querySelectorAll(".filter").forEach(button=>button.addEventListener("click",()=>{
  filter=button.dataset.filter;
  document.querySelectorAll(".filter").forEach(item=>item.classList.toggle("active",item===button));
  render();
}));
search.addEventListener("input",render);
$("#savedToggle").addEventListener("click",()=>{
  showSaved=!showSaved;
  $("#savedToggle span:first-child").textContent=showSaved?"Show all":"Saved";
  document.querySelectorAll(".filter").forEach(item=>item.classList.toggle("active",item.dataset.filter==="all"&&!showSaved));
  render();$("#library").scrollIntoView({behavior:"smooth"});
});
document.addEventListener("keydown",event=>{
  if(event.key==="/"&&document.activeElement!==search&&!dialog.open){event.preventDefault();search.focus();}
});
updateSaved();render();
