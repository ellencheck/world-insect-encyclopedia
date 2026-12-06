const grid=document.querySelector("#insect-grid"),loadMoreButton=document.querySelector("#load-more"),databaseStatus=document.querySelector("#database-status"),searchInput=document.querySelector("#search"),activityFilter=document.querySelector("#activity-filter"),groupFilter=document.querySelector("#group-filter"),sortFilter=document.querySelector("#sort-filter"),count=document.querySelector("#result-count"),emptyState=document.querySelector("#empty-state");
const activityNames={day:"Дневная активность",night:"Ночная активность",twilight:"Сумеречная активность",variable:"Активность зависит от условий"};
const groupNames={insect:"НАСЕКОМОЕ",arachnid:"ПАУКООБРАЗНОЕ",myriapod:"МНОГОНОЖКА",crustacean:"РАКООБРАЗНОЕ"};
let species=[];let gbifOffset=0;let gbifTotal=0;let gbifLoading=false;const gbifSeen=new Set();
function esc(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function searchText(s){return [s.scientific,s.order,...Object.values(s.common||{}),...Object.values(s.habitat||{}),...Object.values(s.diet||{}),s.related,s.population?.ru].join(" ").toLocaleLowerCase();}
function card(s,i){return `<article class="insect-card"><div class="card-image" id="image-${esc(s.id)}">${s.photoPending?`<span class="image-fallback">ФОТО НЕ ДОБАВЛЕНО</span>`:`<span class="image-fallback">${s.emoji||"🪲"}</span>`}<span class="activity-tag">${activityNames[s.activity]}</span><span class="group-tag">${groupNames[s.group]||"ЧЛЕНИСТОНОГОЕ"}</span></div><div class="card-body"><div class="card-order">${esc(s.order)}</div><h3>${esc(s.common?.ru||s.scientific)}</h3><div class="latin">${esc(s.scientific)}</div><div class="names"><div class="name-item"><small>ITALIANO</small><span>${esc(s.common?.it||"—")}</span></div><div class="name-item"><small>ENGLISH</small><span>${esc(s.common?.en||"—")}</span></div></div><p class="article-lead">${esc(s.article?.ru||"Научное название и систематическое положение получены из таксономической базы GBIF. Подробная видовая статья ещё не подготовлена редакцией.")}</p><div class="detail-list"><p><b>Где обитает</b>${esc(s.habitat?.ru||"Данные о местообитаниях для этой записи ещё не добавлены.")}</p><p><b>Чем питается</b>${esc(s.diet?.ru||"Сведения о питании требуют отдельной проверки по научным источникам.")}</p><p><b>Численность и распространение</b>${esc(s.population?.ru||"Глобальная численность не указана: для большинства видов насекомых такой мировой подсчёт не проводится.")}</p><p><b>Интересный факт</b>${esc(s.article.ru)}</p><p><b>Похожие и родственные виды</b>${esc(s.related||"Родственные таксоны можно посмотреть в таксономической иерархии GBIF.")}</p><p><b>Размер</b>${esc(s.size?.ru||"Размер тела в этой записи пока не указан.")}</p></div><div class="image-credit" id="credit-${esc(s.id)}">Ищем фотографию…</div></div></article>`;}
function render(){const term=searchInput.value.trim().toLocaleLowerCase(),activity=activityFilter.value,group=groupFilter.value,sort=sortFilter.value;const found=species.filter(s=>(activity==="all"||s.activity===activity)&&(group==="all"||s.group===group)&&(!term||searchText(s).includes(term)));found.sort((a,b)=>{const av=sort==="latin"?a.scientific:a.common[sort],bv=sort==="latin"?b.scientific:b.common[sort];return av.localeCompare(bv,sort==="ru"?"ru":sort==="it"?"it":"en");});grid.innerHTML=found.map(card).join("");count.textContent=`${found.length} ИЗ ${species.length} ЗАПИСЕЙ В КАТАЛОГЕ`;emptyState.hidden=found.length>0;found.filter(s=>!s.photoPending).forEach(loadPhoto);}
const imageCache=new Map();
const allowedLicense=license=>{const x=String(license||"").toLowerCase();return x.includes("creativecommons.org/publicdomain/zero")||x.includes("creativecommons.org/licenses/by/")||x.includes("creativecommons.org/licenses/by-sa/")||x==="cc0"||x==="cc_by"||x==="cc_by_sa"||x==="cc-by"||x==="cc-by-sa";};
async function findGBIFPhoto(scientific){
 const params=new URLSearchParams({scientificName:scientific,mediaType:"StillImage",hasCoordinate:"true",limit:"100"});
 const response=await fetch("https://api.gbif.org/v1/occurrence/search?"+params);
 if(!response.ok)throw Error("GBIF request failed");
 const data=await response.json();
 const records=(data.results||[]).filter(record=>{
   const accepted=String(record.species||record.acceptedScientificName||"").trim().toLowerCase();
   return accepted===scientific.trim().toLowerCase()&&Array.isArray(record.media)&&record.media.length;
 });
 const candidates=[];
 for(const record of records)for(const media of record.media){
   if(media.type!=="StillImage"||!media.identifier||!allowedLicense(media.license))continue;
   candidates.push({url:media.identifier,creator:media.creator||media.rightsHolder||"Автор не указан",license:media.license||"Лицензия не указана",reference:media.references||("https://www.gbif.org/occurrence/"+record.key)});
 }
 return candidates[0]||null;
}
async function loadPhoto(s){
 const target=document.getElementById("image-"+s.id),credit=document.getElementById("credit-"+s.id);
 if(!target||target.dataset.loaded)return;target.dataset.loaded="1";
 try{
   let result=imageCache.get(s.scientific);
   if(result===undefined){result=await findGBIFPhoto(s.scientific);imageCache.set(s.scientific,result);}
   if(!result)throw Error("No matching licensed photo");
   const img=new Image();img.src=result.url;img.alt=s.common.ru+" ("+s.scientific+")";img.loading="lazy";
   img.onload=()=>{target.querySelector(".image-fallback")?.remove();target.prepend(img);};
   img.onerror=()=>{if(credit)credit.textContent="Фотография из источника временно недоступна.";};
   if(credit){credit.innerHTML="";const a=document.createElement("a");a.href=result.reference;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Фото: "+result.creator+" · "+result.license+" · GBIF";credit.append(a);}
 }catch(e){if(credit)credit.textContent="Проверенная фотография с подходящей лицензией пока не найдена.";}
}
async function loadHeroPhoto(){
 const target=document.getElementById("hero-photo");if(!target)return;
 try{const result=await findGBIFPhoto("Apis mellifera");if(!result)return;
 const img=new Image();img.src=result.url;img.alt="Медоносная пчела Apis mellifera";img.onload=()=>target.replaceChildren(img);
 }catch(e){}
}
loadHeroPhoto();

function gbifToEntry(t){
 const latin=t.scientificName||t.canonicalName||"";
 const id="gbif-"+t.key;
 return {id,common:{ru:latin,it:"—",en:"—"},scientific:latin,order:t.order||"Отряд не указан",activity:"variable",group:"insect",population:{ru:"Глобальная численность не оценена в этой записи. Наличие вида в таксономическом каталоге не означает, что известна численность его популяции."},article:{ru:"Это таксономическая запись из GBIF Backbone Taxonomy. Здесь указано принятое научное название; русское, итальянское и английское бытовые названия и подробная биологическая статья будут добавлены после редакционной проверки."},habitat:{ru:"В этой таксономической записи местообитание не указано."},diet:{ru:"В этой таксономической записи рацион не указан."},related:"Для поиска близких видов используйте род и семейство в классификации GBIF.",size:{ru:"Размер в этой записи не указан."},photoPending:true,gbifKey:t.key};
}
async function loadGBIFSpecies(){
 if(gbifLoading||!loadMoreButton)return;
 gbifLoading=true;loadMoreButton.disabled=true;loadMoreButton.textContent="Загружаем…";
 try{
  const params=new URLSearchParams({highertaxon_key:"216",rank:"SPECIES",status:"ACCEPTED",limit:"100",offset:String(gbifOffset)});
  const response=await fetch("https://api.gbif.org/v1/species/search?"+params);
  if(!response.ok)throw new Error("GBIF HTTP "+response.status);
  const data=await response.json();gbifTotal=data.count||0;
  const additions=(data.results||[]).filter(t=>t.key&&t.scientificName&&t.rank==="SPECIES"&&!gbifSeen.has(t.key));
  additions.forEach(t=>{gbifSeen.add(t.key);species.push(gbifToEntry(t));});
  gbifOffset+=data.results?.length||0;
  render();
  databaseStatus.textContent="GBIF Backbone Taxonomy: найдено "+gbifTotal.toLocaleString("ru-RU")+" принятых записей ранга «вид» в выбранной группе. Загружено в каталог из этой базы: "+gbifSeen.size.toLocaleString("ru-RU")+". Таксономические записи без редакционной статьи явно отмечены; названия и биологические сведения не выдумываются.";
  loadMoreButton.textContent=gbifOffset<gbifTotal?"Загрузить следующие 100 видов":"Загружены все доступные результаты";
  loadMoreButton.disabled=gbifOffset>=gbifTotal;
 }catch(error){
  databaseStatus.textContent="Не удалось получить данные GBIF. Проверьте подключение и попробуйте ещё раз.";
  loadMoreButton.textContent="Повторить загрузку";
 }finally{gbifLoading=false;loadMoreButton.disabled=gbifOffset>=gbifTotal&&gbifTotal>0;}
}
loadMoreButton?.addEventListener("click",loadGBIFSpecies);
[searchInput,activityFilter,groupFilter,sortFilter].forEach(el=>el.addEventListener(el===searchInput?"input":"change",render));
fetch("insects.json").then(r=>{if(!r.ok)throw Error("data");return r.json();}).then(d=>{species=d;render();}).catch(()=>{count.textContent="Не удалось загрузить каталог.";emptyState.hidden=false;});