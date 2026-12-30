const books=[
{id:"meditations",title:"Meditations",author:"Marcus Aurelius",category:"Stoicism",tag:"stoicism",year:"c. 180 AD",symbol:"✧",cover:"#34382f",ink:"#e5dfc9",description:"Private reflections from a Roman emperor on self-command, virtue, mortality, and meeting life with a steady mind.",url:"https://raw.githubusercontent.com/GITenberg/Meditations_2680/master/2680.txt"},
{id:"republic",title:"The Republic",author:"Plato",category:"Ancient philosophy",tag:"classics",year:"c. 375 BC",symbol:"◉",cover:"#3a3027",ink:"#e8d7bd",description:"A foundational dialogue exploring justice, the ideal city, education, truth, and what it means to live well.",url:"https://raw.githubusercontent.com/GITenberg/The-Republic_1497/master/1497.txt"},
{id:"problems",title:"The Problems of Philosophy",author:"Bertrand Russell",category:"Epistemology",tag:"classics",year:"1912",symbol:"◇",cover:"#28343a",ink:"#dce4df",description:"A clear introduction to appearance and reality, knowledge, truth, and the limits of certainty.",url:"https://raw.githubusercontent.com/GITenberg/The-Problems-of-Philosophy_5827/master/5827.txt"},
{id:"sophies-world",title:"Sophie's World",author:"Jostein Gaarder",category:"Philosophy & fiction",tag:"classics",year:"1991",symbol:"∞",cover:"#34304a",ink:"#e0d9ee",description:"A novel that introduces the history of philosophy through a mysterious course sent to a teenager.",unavailable:true},
{id:"stranger",title:"The Stranger",author:"Albert Camus",category:"Existentialism",tag:"existentialism",year:"1942",symbol:"☼",cover:"#514034",ink:"#f0dfc8",description:"A spare, unsettling novel about alienation, social expectations, meaning, and the absurd.",unavailable:true}];
const notablePassages={
 meditations:["within is the","springing waters","cannot be forced","mind free from passions","true nature of things","live according to nature","unconquerable","best strength and vigour"],
 republic:["most important part","character is being formed","kings are philosophers","philosophers are kings","eternal order","Divine image"],
 problems:["appearance and reality","goods of the mind","value of philosophy is to be found","enlargement of the Self","desire for knowledge","uncertainty of philosophy","strangeness and wonder"]
};
const $=s=>document.querySelector(s),grid=$("#bookGrid"),search=$("#searchInput"),empty=$("#emptyState"),count=$("#visibleCount"),dialog=$("#bookDialog");
let filter="all",showSaved=false,activeBook=null,saved=[],progress={},recent=[],pagesByBook={},readerBook=null,page=0;
try{saved=JSON.parse(localStorage.getItem("thinking-room-saved")||"[]");if(!Array.isArray(saved))saved=[]}catch{saved=[]}
try{let d=JSON.parse(localStorage.getItem("thinking-room-reading")||"{}");progress=d.progress||{};recent=d.recent||[]}catch{}
function persist(){try{localStorage.setItem("thinking-room-reading",JSON.stringify({progress,recent}))}catch{}}
function cover(b,extra){return '<div class="cover '+(extra||'')+'" style="--cover:'+b.cover+';--cover-ink:'+b.ink+'"><div class="cover-inner"><div class="cover-author">'+b.author+'</div><div class="cover-rule"></div><div class="cover-title">'+b.title+'</div><div class="cover-symbol">'+b.symbol+'</div><div class="cover-rule"></div><div class="cover-author">THE THINKING ROOM</div></div></div>'}
function ago(t){let m=Math.max(0,Math.floor((Date.now()-t)/60000));if(m<1)return"Just now";if(m<60)return m+" min"+(m===1?"":"s")+" ago";let h=Math.floor(m/60);if(h<24)return h+" hr"+(h===1?"":"s")+" ago";return Math.floor(h/24)===1?"Yesterday":Math.floor(h/24)+" days ago"}
function recentShelf(){let ids=recent.filter(id=>books.some(b=>b.id===id)).sort((a,b)=>(progress[b]?.lastOpened||0)-(progress[a]?.lastOpened||0));$("#continueSection").hidden=!ids.length;$("#continueRow").innerHTML=ids.map(id=>{let b=books.find(x=>x.id===id),p=progress[id]||{},pct=p.total?Math.round((p.page+1)/p.total*100):0;return '<button class="continue-card" data-id="'+id+'">'+cover(b,"mini-cover")+'<span class="continue-copy"><strong>'+b.title+'</strong><small>'+ago(p.lastOpened||Date.now())+'</small><span class="mini-progress"><i style="width:'+pct+'%"></i></span><small>'+pct+'% read</small></span></button>'}).join("")}
function render(){let q=search.value.trim().toLowerCase(),list=books.filter(b=>(filter==="all"||b.tag===filter)&&(!showSaved||saved.includes(b.id))&&(!q||[b.title,b.author,b.category,b.description].join(" ").toLowerCase().includes(q)));grid.innerHTML=list.map(b=>'<article class="book-card" tabindex="0" role="button" data-id="'+b.id+'">'+cover(b)+'<div class="card-meta"><div class="card-category">'+b.category+'</div><div class="card-title">'+b.title+'</div><div class="card-author">'+b.author+'</div><div class="card-bottom"><span>'+b.year+'</span><span>'+(saved.includes(b.id)?'★':'OPEN')+' <span class="arrow">↗</span></span></div></div></article>').join("");empty.hidden=list.length>0;count.textContent=String(list.length).padStart(2,"0");$(".library-foot span:first-child").textContent="01 — "+String(books.length).padStart(2,"0");recentShelf()}
function updateSave(){if(activeBook)$("#dialogSave").textContent=saved.includes(activeBook.id)?"✓ Saved to my list":"＋ Save to my list"}
function openBook(id){activeBook=books.find(b=>b.id===id);if(!activeBook)return;$("#dialogCover").outerHTML=cover(activeBook,"dialog-cover").replace('<div class="cover dialog-cover"','<div id="dialogCover" class="cover dialog-cover"');$("#dialogCategory").textContent=activeBook.category;$("#dialogTitle").textContent=activeBook.title;$("#dialogAuthor").textContent=activeBook.author;$("#dialogDescription").textContent=activeBook.description;$("#dialogAvailability").textContent=activeBook.unavailable?"This copyrighted title is not licensed for full in-app reading yet.":"Read the complete book here, inside The Thinking Room.";$("#readButton").hidden=!!activeBook.unavailable;$("#copyrightNote").textContent=activeBook.unavailable?"We’ll add it when an authorised digital edition is available.":"Public-domain text edition.";updateSave();dialog.showModal()}
function openBookCache(){return new Promise((resolve,reject)=>{const req=indexedDB.open("thinking-room-books",1);req.onupgradeneeded=()=>req.result.createObjectStore("texts");req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function getCachedText(id){const db=await openBookCache();return new Promise((resolve,reject)=>{const tx=db.transaction("texts","readonly"),req=tx.objectStore("texts").get(id);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error)})}
async function saveCachedText(id,text){const db=await openBookCache();return new Promise((resolve,reject)=>{const tx=db.transaction("texts","readwrite");tx.objectStore("texts").put(text,id);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)})}
function parseBook(raw){
 raw=String(raw||"").replace(/\r/g,"");
 const start=raw.search(/\*\*\* START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*\*\*\*/i);
 if(start>=0){const lineEnd=raw.indexOf("\n",start);raw=lineEnd>=0?raw.slice(lineEnd+1):raw.slice(start)}
 const end=raw.search(/\*\*\* END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK/i);
 if(end>=0)raw=raw.slice(0,end);
 raw=raw.trim();
 const maxChars=window.innerWidth<=600?38:(window.innerWidth<=900?56:76), linesPerPage=22, lines=[];
 const paragraphs=raw.split(/\n\s*\n/).map(x=>x.replace(/\n/g," ").replace(/\s+/g," ").trim()).filter(Boolean);
 for(const paragraph of paragraphs){
  let line="";
  for(const word of paragraph.split(" ")){
   if(!line){line=word;continue}
   if((line+" "+word).length<=maxChars)line+=" "+word;
   else{lines.push(line);line=word}
  }
  if(line)lines.push(line);
 }
 const pages=[];
 for(let i=0;i<lines.length;i+=linesPerPage)pages.push(lines.slice(i,i+linesPerPage));
 return pages.length?pages:[["Text unavailable."]];
}
function saveReadingPosition(){
 if(!readerBook||!pagesByBook[readerBook.id])return;
 const sc=$("#readerContent"),first=$("#readerText .reader-line");
 const style=first?getComputedStyle(first):null;
 const step=first?(first.getBoundingClientRect().height+parseFloat(style.marginBottom||0)):1;
 const line=step>0?Math.max(0,Math.min(pagesByBook[readerBook.id][page].length-1,Math.floor(sc.scrollTop/step))):0;
 progress[readerBook.id]=Object.assign({},progress[readerBook.id]||{},{page,line,scrollTop:sc.scrollTop,total:pagesByBook[readerBook.id].length,lastOpened:Date.now()});
 persist();recentShelf();
}
let readingSaveTimer=null;
$("#readerContent").addEventListener("scroll",()=>{
 if(!readerBook||!$("#readerDialog").open)return;
 clearTimeout(readingSaveTimer);readingSaveTimer=setTimeout(saveReadingPosition,120);
});
function showPage(restoreLine=0){
 const pgs=pagesByBook[readerBook.id],lines=pgs[page]||[];
 $("#readerText").innerHTML=lines.map(line=>{
  const phrase=(notablePassages[readerBook.id]||[]).find(item=>line.toLowerCase().includes(item.toLowerCase()));
  const escapeText=value=>value.replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]));
  if(!phrase)return '<p class="reader-line">'+escapeText(line)+'</p>';
  const at=line.toLowerCase().indexOf(phrase.toLowerCase());
  const marked=escapeText(line.slice(0,at))+'<span class="thought-underline">'+escapeText(line.slice(at,at+phrase.length))+'</span>'+escapeText(line.slice(at+phrase.length));
  return '<p class="reader-line">'+marked+'</p>';
 }).join("");
 const pct=Math.round((page+1)/pgs.length*100);
 $("#readerProgress").style.width=pct+"%";
 $("#readerPageLabel").textContent=(page+1)+" / "+pgs.length;
 $("#readerStatus").textContent=pct+"% read · "+lines.length+" lines";
 $("#readerPrev").disabled=page===0;
 $("#readerNext").disabled=page===pgs.length-1;
 $("#readerContent").scrollTop=0;
 requestAnimationFrame(()=>{
  const first=$("#readerText .reader-line");
  if(first){
   const step=first.getBoundingClientRect().height+parseFloat(getComputedStyle(first).marginBottom||0);
   $("#readerContent").scrollTop=Math.max(0,restoreLine)*step;
  }
  saveReadingPosition();
 });
}
async function startReading(book){
 if(book.unavailable)return;
 $("#readerTitle").textContent=book.title;$("#readerAuthor").textContent=book.author;
 $("#readerStatus").textContent="Opening…";$("#readerText").innerHTML="";
 $("#readerDialog").showModal();
 const old=progress[book.id]||{};
 recent=[book.id].concat(recent.filter(x=>x!==book.id));
 progress[book.id]=Object.assign({},old,{lastOpened:Date.now()});
 persist();recentShelf();
 try{
  let raw=await getCachedText(book.id);
  if(!raw){
   $("#readerStatus").textContent="Downloading for offline reading…";
   const res=await fetch(book.url);
   if(!res.ok)throw Error("Network unavailable");
   raw=await res.text();await saveCachedText(book.id,raw);
  }
  pagesByBook[book.id]=parseBook(raw);readerBook=book;
  page=Math.max(0,Math.min(Number(old.page)||0,pagesByBook[book.id].length-1));
  showPage(Number(old.line)||0);
  $("#readerStatus").textContent=Math.round((page+1)/pagesByBook[book.id].length*100)+"% read · Saved offline";
 }catch(e){
  $("#readerText").innerHTML="<p>This book couldn't be loaded. Connect to the internet and try again.</p>";
  $("#readerStatus").textContent="Book unavailable";
 }
}
grid.addEventListener("click",e=>{let c=e.target.closest(".book-card");if(c)openBook(c.dataset.id)});grid.addEventListener("keydown",e=>{let c=e.target.closest(".book-card");if(c&&(e.key==="Enter"||e.key===" ")){e.preventDefault();openBook(c.dataset.id)}});
$("#continueRow").addEventListener("click",e=>{let c=e.target.closest(".continue-card");if(c)startReading(books.find(b=>b.id===c.dataset.id))});$("#readButton").addEventListener("click",()=>{if(activeBook){dialog.close();startReading(activeBook)}});
$("#readerPrev").addEventListener("click",()=>{if(page>0){page--;showPage(0)}});$("#readerNext").addEventListener("click",()=>{if(readerBook&&page<pagesByBook[readerBook.id].length-1){page++;showPage(0)}});
$("#readerClose").addEventListener("click",()=>{saveReadingPosition();$("#readerDialog").close();recentShelf()});$("#readerDialog").addEventListener("click",e=>{if(e.target===$("#readerDialog")){saveReadingPosition();$("#readerDialog").close()}});$("#readerDialog").addEventListener("close",saveReadingPosition);
$("#dialogSave").addEventListener("click",()=>{if(!activeBook)return;saved=saved.includes(activeBook.id)?saved.filter(x=>x!==activeBook.id):saved.concat(activeBook.id);try{localStorage.setItem("thinking-room-saved",JSON.stringify(saved))}catch{}updateSave();render()});
$("#dialogClose").addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render()}));search.addEventListener("input",render);
$("#savedToggle").addEventListener("click",()=>{showSaved=!showSaved;$("#savedToggle span:first-child").textContent=showSaved?"Show all":"Saved";render();$("#library").scrollIntoView({behavior:"smooth"})});
document.addEventListener("keydown",e=>{if(e.key==="/"&&document.activeElement!==search&&!dialog.open&&!$("#readerDialog").open){e.preventDefault();search.focus()}if($("#readerDialog").open&&e.key==="ArrowRight"&&!$("#readerNext").disabled)$("#readerNext").click();if($("#readerDialog").open&&e.key==="ArrowLeft"&&!$("#readerPrev").disabled)$("#readerPrev").click()});
$("#savedCount").textContent=saved.length;render();

/* Offline app support: cache the app shell and register its service worker. */
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
