(() => {
 const byId=id=>document.getElementById(id);
 const menu=byId('menuDialog'), open=byId('menuOpen'), track=byId('track');
 const pages=[...track.querySelectorAll('.page')], menuEntries=[...menu.querySelectorAll('[data-target]')];
 const prev=byId('prevPage'), next=byId('nextPage'), progress=byId('pageProgress');
 const planned=progress.children.length;
 let current=0;
 const labelFor=page=>page.getAttribute('aria-label')||document.getElementById(page.getAttribute('aria-labelledby'))?.textContent||page.dataset.page.toUpperCase();
 function showPage(i){
  if(!Number.isInteger(i)||i<0||i>=pages.length)return;
  if(pages[current].contains(document.activeElement))document.activeElement.blur();
  current=i;
  track.style.transform='translateX(-'+(100*i)+'%)';
  pages.forEach((p,j)=>{p.inert=j!==i;if(j===i)p.removeAttribute('aria-hidden');else p.setAttribute('aria-hidden','true')});
  menuEntries.forEach(btn=>{const active=Number(btn.dataset.target)===i;btn.classList.toggle('active',active);if(active)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current')});
  byId('pageName').textContent=labelFor(pages[i]);
  byId('pageCount').textContent=String(i+1).padStart(2,'0')+' / '+String(planned).padStart(2,'0');
  [...progress.children].forEach((el,j)=>el.classList.toggle('current',j===i));
  progress.setAttribute('aria-label',planned+'페이지 중 '+(i+1)+'페이지');
  prev.disabled=i===0;next.disabled=i===pages.length-1;
  next.setAttribute('aria-label',next.disabled?'다음 페이지 (마지막 페이지)':'다음 페이지');
 }
 prev.addEventListener('click',()=>showPage(current-1));
 next.addEventListener('click',()=>showPage(current+1));
 byId('backHome').addEventListener('click',()=>showPage(0));
 open.addEventListener('click',()=>{menu.showModal();open.setAttribute('aria-expanded','true')});
 byId('menuClose').addEventListener('click',()=>menu.close());
 menuEntries.forEach(btn=>btn.addEventListener('click',()=>{showPage(Number(btn.dataset.target));menu.close()}));
 menu.addEventListener('close',()=>{open.setAttribute('aria-expanded','false');open.focus()});
 menu.addEventListener('click',e=>{if(e.target===menu){const r=menu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close()}});
 document.addEventListener('keydown',e=>{if(menu.open||byId('promptDialog')?.open||e.altKey||e.ctrlKey||e.metaKey||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;if(e.key==='ArrowLeft'){e.preventDefault();showPage(current-1)}else if(e.key==='ArrowRight'){e.preventDefault();showPage(current+1)}});
 let touchStart=null;
 byId('viewport').addEventListener('touchstart',e=>{if(e.touches.length===1)touchStart={x:e.touches[0].clientX,y:e.touches[0].clientY};else touchStart=null},{passive:true});
 byId('viewport').addEventListener('touchend',e=>{if(!touchStart)return;const t=e.changedTouches[0],dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;touchStart=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4)showPage(current+(dx<0?1:-1))},{passive:true});
 byId('viewport').addEventListener('touchcancel',()=>touchStart=null,{passive:true});
 const stars=byId('sparkles');
 for(let i=0;i<43;i++){const s=document.createElement('i');s.className='sparkle'+(i%3===0?' star':'');s.style.cssText='--x:'+((i*37.91+8)%98)+'%;--y:'+((i*23.71+9)%97)+'%;--s:'+(i%3===0?8+i%10:2+i%3)+'px;--t:'+(3+i%5)+'s;--d:-'+(i%7)+'s';stars.append(s)}
 const root=new URL('./',location.href);
 function assetPath(v){return new URL(v.replace(/^\/+/,''),root).href}
 function setText(id,value){if(typeof value==='string'&&byId(id))byId(id).textContent=value}
 function setList(id,value){if(typeof value!=='string')return;const el=byId(id);if(!el)return;el.replaceChildren(...value.split(/\r?\n/).filter(s=>s.trim()).map(t=>{const li=document.createElement('li');li.textContent=t.trim();return li}))}
 function setImg(id,url,alt){const el=byId(id);if(!el)return;if(typeof url==='string'&&url)el.src=assetPath(url);if(typeof alt==='string')el.alt=alt}
 function loadData(file,apply){if(location.protocol==='file:'||document.body.dataset.preview==='true')return;fetch(new URL('data/'+file+'.json',root),{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(apply).catch(()=>{})}
 loadData('home',d=>{
  if(d.site_name){document.title=d.site_name;document.querySelector('main').setAttribute('aria-label',d.site_name)}
  if(d.title_first){const title=byId('coverTitle');title.replaceChildren(document.createTextNode(d.title_first+' '));const em=document.createElement('em');em.textContent=d.title_second||'';title.append(em)}
  setText('greeting',d.greeting);setImg('coverImage',d.cover_image,d.cover_alt);setImg('coverGem',d.gem_image);
  if(d.gem_image)document.querySelectorAll('.floating-gem').forEach(g=>g.src=assetPath(d.gem_image));
 });
 loadData('about',d=>{
  const fields={aboutTitle:'page_title',aboutSubtitle:'page_subtitle',aboutNameEn:'name_en',aboutNameKo:'name_ko',aboutAge:'age',aboutBirthday:'birthday',aboutHeight:'height',aboutColor:'signature_color',introHeading:'intro_heading',aboutIntro:'intro',personalityHeading:'personality_heading',aboutPersonality:'personality',loveHeading:'love_heading',hateHeading:'hate_heading',hobbyHeading:'hobby_heading',scentHeading:'scent_heading',aboutScent:'scent',aboutQuote:'quote',aboutQuoteKo:'quote_ko'};
  Object.entries(fields).forEach(([id,key])=>setText(id,d[key]));
  setList('aboutLove',d.love);setList('aboutHate',d.hate);setList('aboutHobby',d.hobby);
  setImg('profileImage',d.profile_image,d.profile_alt);setImg('aboutGem',d.gem_image);
  byId('pageName').textContent=labelFor(pages[current])
 });

 const promptDialog=byId('promptDialog'), promptBody=byId('promptBody'), copyStatus=byId('copyStatus'), copyCombined=byId('copyCombined');
 let wardrobe=JSON.parse(byId('wardrobeData').textContent), promptTrigger=null, combinedText='';
 const grid=byId('outfitGrid');
 function createEl(tag,cls,text){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text!==undefined)el.textContent=text;
  return el;
 }
 function buildOutfitCard(outfit,i){
  const button=createEl('button','outfit-card');
  button.type='button';button.dataset.outfitIndex=String(i);button.setAttribute('aria-haspopup','dialog');
  const image=createEl('img');image.width=832;image.height=1216;image.loading='lazy';
  if(outfit.image)image.src=assetPath(outfit.image);image.alt=outfit.alt||outfit.name||'체리의 의상';
  const info=createEl('span','outfit-info'), number=createEl('span','outfit-number','No. '+(outfit.number||String(i+1).padStart(2,'0')));
  const name=createEl('strong','',outfit.name||'Outfit');
  const action=createEl('span','prompt-open','프롬프트 보기 ');
  const arrow=createEl('span','','›');arrow.setAttribute('aria-hidden','true');action.append(arrow);
  info.append(number,name,action);button.append(image,info);return button;
 }
 async function copyText(value){
  try{
   if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(value)}
   else throw Error('clipboard unavailable');
   copyStatus.textContent='복사했어요!';
  }catch(e){
   const input=createEl('textarea');
   input.value=value;input.setAttribute('readonly','');input.style.cssText='position:fixed;left:-9999px;top:0';
   promptDialog.append(input);input.select();
   let ok=false;try{ok=document.execCommand('copy')}catch(e){}finally{input.remove()}
   copyStatus.textContent=ok?'복사했어요!':'자동 복사가 제한되어 있어요. 프롬프트를 직접 선택해 복사해 주세요.';
  }
 }
 function promptBlock(label,value){
  if(typeof value!=='string'||!value.trim())return;
  const card=createEl('section','prompt-section'),head=createEl('div','prompt-section-head'),title=createEl('h3','',label),copy=createEl('button','','복사');
  copy.type='button';copy.setAttribute('aria-label',label+' 복사');copy.addEventListener('click',()=>copyText(value));
  head.append(title,copy);card.append(head,createEl('pre','',value));promptBody.append(card);
 }
 function openPrompt(i,trigger){
  promptTrigger=trigger;
  promptBody.replaceChildren();copyStatus.textContent='';combinedText='';
  if(i===null){
   byId('promptTitle').textContent=wardrobe.appearance_heading||'Cherry Blair';
   promptBlock('기본 외형 프롬프트',wardrobe.appearance_prompt);
   promptBlock('공통 네거티브 프롬프트',wardrobe.common_negative);
  }else{
   const outfit=wardrobe.outfits[i];if(!outfit)return;
   byId('promptTitle').textContent=(outfit.number?'No. '+outfit.number+' · ':'')+outfit.name;
   promptBlock('의상 프롬프트',outfit.prompt);
   promptBlock('의상 전용 네거티브',outfit.negative);
   promptBlock('공통 네거티브 프롬프트',wardrobe.common_negative);
   combinedText=[wardrobe.appearance_prompt,outfit.prompt].filter(s=>typeof s==='string'&&s.trim()).join(', ');
  }
  copyCombined.hidden=!combinedText;
  promptDialog.showModal();promptBody.scrollTop=0;
 }
 byId('appearanceCard').addEventListener('click',e=>openPrompt(null,e.currentTarget));
 grid.addEventListener('click',e=>{const btn=e.target.closest('[data-outfit-index]');if(btn&&grid.contains(btn))openPrompt(Number(btn.dataset.outfitIndex),btn)});
 byId('promptClose').addEventListener('click',()=>promptDialog.close());
 byId('promptDone').addEventListener('click',()=>promptDialog.close());
 copyCombined.addEventListener('click',()=>{if(combinedText)copyText(combinedText)});
 promptDialog.addEventListener('close',()=>{if(promptTrigger?.isConnected)promptTrigger.focus()});
 promptDialog.addEventListener('click',e=>{if(e.target===promptDialog){const r=promptDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)promptDialog.close()}});
 loadData('wardrobe',d=>{
  wardrobe={...wardrobe,...d,outfits:Array.isArray(d.outfits)?d.outfits:wardrobe.outfits};
  setText('wardrobeTitle',wardrobe.page_title);setText('wardrobeSubtitle',wardrobe.page_subtitle);
  setText('appearanceHeading',wardrobe.appearance_heading);setText('collectionHeading',wardrobe.collection_heading);
  setImg('wardrobeGem',wardrobe.gem_image);setImg('appearanceImage',wardrobe.appearance_image,wardrobe.appearance_alt);
  grid.replaceChildren(...wardrobe.outfits.map(buildOutfitCard));
  byId('pageName').textContent=labelFor(pages[current]);
 });

 loadData('talks',d=>{
  setText('talksTitle',d.page_title);setText('talksSubtitle',d.page_subtitle);setImg('talksGem',d.gem_image);
  if(Array.isArray(d.scenes)){
   const scenes=d.scenes.map(o=>{
    const article=createEl('article','talk-scene'),picture=createEl('figure','talk-picture'),image=createEl('img');
    image.width=1216;image.height=832;image.loading='lazy';
    if(o.image)image.src=assetPath(o.image);image.alt=o.alt||'체리의 이야기';
    picture.append(image);
    const bubble=createEl('div','talk-bubble'),speaker=createEl('h3','talk-speaker',(o.speaker||'Cherry Blair')+' ');
    const heart=createEl('span','','♡');heart.setAttribute('aria-hidden','true');speaker.append(heart);
    bubble.append(speaker,createEl('p','talk-dialogue',o.dialogue||''));article.append(picture,bubble);return article;
   });
   byId('talkScenes').replaceChildren(...scenes);
  }
  byId('pageName').textContent=labelFor(pages[current]);
 });

 function validFriendUrl(value){
  try{const url=new URL(value);return ['http:','https:'].includes(url.protocol)?url.href:null}catch(e){return null}
 }
 function friendCard(entry){
  const url=validFriendUrl(entry.url),name=entry.name||'Friend';
  const card=createEl(url?'a':'span','friend-card');
  if(url){card.href=url;card.target='_blank';card.rel='noopener noreferrer';card.setAttribute('aria-label',name+'의 홈페이지 (새 탭)')}
  else card.setAttribute('aria-disabled','true');
  const heart=createEl('span','friend-heart'),photo=createEl('img','friend-photo'),frame=createEl('img','friend-frame');
  if(entry.image)photo.src=assetPath(entry.image);photo.alt=entry.alt||name+'의 대표 일러스트';photo.loading='lazy';
  frame.src=assetPath('uploads/heart-frame.png');frame.alt='';frame.setAttribute('aria-hidden','true');
  heart.append(photo,frame);card.append(heart,createEl('span','friend-name',name));return card;
 }
 loadData('friends',d=>{
  setText('friendsTitle',d.page_title);setText('friendsSubtitle',d.page_subtitle);setImg('friendsGem',d.gem_image);
  if(Array.isArray(d.friends))byId('friendsGrid').replaceChildren(...d.friends.map(friendCard));
  byId('pageName').textContent=labelFor(pages[current]);
 });
 loadData('epilogue',d=>{
  const epilogue=pages.find(p=>p.dataset.page==='epilogue');
  if(typeof d.page_title==='string'&&d.page_title.trim())epilogue.setAttribute('aria-label',d.page_title);
  setText('epilogueTitle',d.title);setText('epilogueMessage',d.message);setText('backHome',d.back_home_label);
  setImg('epilogueImage',d.cover_image,d.cover_alt);setImg('epilogueGem',d.gem_image);
  byId('pageName').textContent=labelFor(pages[current]);
 });
 showPage(Number(document.body.dataset.initialPage)||0);
})();
