/* Apple Book — Telegram-style shell: liquid-glass bottom tabs, Chats / Contacts / Calls / Settings,
   sliding settings panels, colour styles, Saved Messages, privacy, storage and power saving. */
(function(){
'use strict';
var $=function(s,r){return(r||document).querySelector(s)};
var E=function(s){return typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var me_=function(){try{return typeof cu==='function'?cu():null}catch(e){return null}};
var hist=[],dir='tab',stack=[],lastPostRouteKey='',lastRenderedChatId='';
var chatScrollPositions=new Map();
function rememberChatScroll(id,el){if(!id||!el)return;var gap=Math.max(0,el.scrollHeight-el.scrollTop-el.clientHeight);chatScrollPositions.set(String(id),{top:el.scrollTop,atBottom:gap<96,gap:gap});if(chatScrollPositions.size>24)chatScrollPositions.delete(chatScrollPositions.keys().next().value);}
var TABS=[['contacts','tgcontacts','People'],['calls','tgcalls','Calls'],['chats','tgchats','Messages'],['chronicle','chronicleHome','Chronicle'],['blogs','tgblogs','Blogs'],['settings','tgset','Me']];

/* ---------- icons ---------- */
var IC=window.ABTG_ICONS||{};
function I(n,s){return '<svg class="tgi" viewBox="0 0 24 24" width="'+(s||22)+'" height="'+(s||22)+'" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+(IC[n]||'')+'</svg>'}

/* ---------- colours ---------- */
var PAL=[['#8f2947'],['#3aa832'],['#d9791e'],['#d0544f'],['#a94b65'],['#c9508f'],
 ['#8f2947','#702039'],['#b6e35c','#2e9a58'],['#f6bb4c','#d4683a'],['#ff9a74','#c8455f'],['#ec8cf4','#7f55d0'],['#d58da5','#8f2947'],['#ff90a6','#bd4585']];
function swBg(c){return c.length>1?'linear-gradient(135deg,'+c[0]+','+c[1]+')':c[0]}
function nameCss(c){if(!c||!c.length)return '';return c.length>1?'background:linear-gradient(90deg,'+c[0]+','+c[1]+');-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent':'color:'+c[0]}
function nameHtml(u){return '<span style="'+nameCss(u&&u.nameColor)+'">'+E(u?u.name:'')+'</span>'}
function ring(u){var c=u&&u.profColor;return c&&c.length?swBg(c):'linear-gradient(135deg,#8f2947,#4b2434)'}

/* ---------- prefs / power saving ---------- */
var ABTG_POWER=window.ABTGPower||{};
var prefs=ABTG_POWER.prefs||{};
var batt=ABTG_POWER.batt||{level:null,charging:true};
var savePrefs=ABTG_POWER.savePrefs||function(){};
var psActive=ABTG_POWER.psActive||function(){return false};
var applyMedia=ABTG_POWER.applyMedia||function(){};
var applyPower=ABTG_POWER.applyPower||function(){};

/* ---------- styles ---------- */
function css(){if(document.getElementById('tg-css-link'))return;var l=document.createElement('link');l.id='tg-css-link';l.rel='stylesheet';l.href='./applebook-tg.css?v=20261226-v41';document.head.appendChild(l)}

/* ---------- helpers ---------- */
function fmtB(iso){if(!iso)return '';var d=new Date(iso+'T00:00:00');return isNaN(d)?'':d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
function fmtSize(b){if(b<1024)return b+' B';if(b<1048576)return (b/1024).toFixed(1)+' KB';if(b<1073741824)return (b/1048576).toFixed(1)+' MB';return (b/1073741824).toFixed(2)+' GB'}
function nameParts(u){var f=u.fname,l=u.lname;if(f==null&&l==null){var p=String(u.name||'').trim().split(/\s+/);f=p.shift()||'';l=p.join(' ')}return [f||'',l||'']}
function handle(u){var h=u.tgUsername||u.username||'';return h?'@'+h.replace(/^@/,''):''}
function avr(u,s){return '<span class="tgava" style="background:'+ring(u)+'">'+(typeof av==='function'?av(u,s):'')+'</span>'}
function toastx(m){if(typeof toast==='function')toast(m)}
function persist(){if(typeof save==='function')save()}
function hm2(t){var d=new Date(t),n=new Date();return d.toDateString()===n.toDateString()?d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})}
function pv(m,u){if(m.del)return 'Message deleted';var t=m.txt||'';var pre=m.from===u.id?'You: ':'';if(/^\[\[ABVOICE:/.test(t))return pre+'🎤 Voice message';if(/^\[\[ABSTICKER:/.test(t))return pre+'Sticker';if(m.image_url||m.image_path)return pre+(/\.(webm|ogg|oga|mp3|m4a|wav)(\?|$)/i.test(m.image_url||'')?'🎤 Voice message':'📷 Photo');return pre+t}
function shrink(file,max,q){return new Promise(function(res,rej){var r=new FileReader();r.onerror=rej;r.onload=function(){var im=new Image();im.onerror=rej;im.onload=function(){var k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',q))};im.src=r.result};r.readAsDataURL(file)})}

P.login=function(){return '<section class="ab-auth"><div class="ab-auth-orbit ab-auth-orbit-a"></div><div class="ab-auth-orbit ab-auth-orbit-b"></div><div class="ab-auth-panel"><div class="ab-auth-brand"><span>APPLE BOOK<small>YOUR SOCIAL SPACE</small></span></div><div class="ab-auth-copy"><span class="ab-auth-kicker">A place to reconnect</span><h1>Good to see you again.</h1><p>Keep up with your people, share what matters, and make this space your own.</p></div><form class="ab-auth-form" onsubmit="event.preventDefault();A(\'login\')"><label for="e">Email address</label><input id="e" type="email" maxlength="254" autocomplete="username" placeholder="you@example.com" required><label for="p">Password</label><input id="p" type="password" maxlength="128" autocomplete="current-password" placeholder="Your password" required><div id="m" class="ab-auth-error" role="status" aria-live="polite"></div><button class="ab-auth-primary" type="submit">Sign in <span>→</span></button></form><div class="ab-auth-switch"><span>New to Apple Book?</span><button type="button" onclick="A(\'go\',\'reg\')">Create an account</button></div><p class="ab-auth-legal">By continuing, you agree to our <a onclick="A(\'go\',\'rules\')">Community Rules</a>.</p></div><div class="ab-auth-aside"><div class="ab-auth-aside-line"></div><span>CONNECTIONS, STORIES & COMMUNITY</span><strong>Make room<br>for real life.</strong><p>A quieter corner of the internet, built around people you know.</p></div></section>'};
/* ---------- page: chats ---------- */
function chatList(q){var u=me_();if(!u)return '';q=(q||'').trim().toLowerCase();var map={};
 (S.msgs||[]).forEach(function(m){if(!(m.from===u.id||m.to===u.id)||(m.dfm||[]).indexOf(u.id)>-1)return;var p=m.from===u.id?m.to:m.from;if(p===u.id)return;var o=map[p]||(map[p]={id:p,last:m,un:0});if(m.t>=o.last.t)o.last=m;if(m.to===u.id&&!m.read&&!m.del)o.un++});
 var rows=Object.keys(map).map(function(k){return map[k]}).filter(function(o){var a=U(o.id);return a&&a.state==='ok'&&(!q||a.name.toLowerCase().indexOf(q)>-1)}).sort(function(a,b){return b.last.t-a.last.t});
 var saved=(!q||'pocket'.indexOf(q)>-1)?'<div class="tgrow" onclick="TG.saved()"><span class="tgsaved">'+I('cloud',26)+'</span><div class="tgmid"><div class="tgl1"><b>Pocket</b></div><div class="tgl2"><span class="tgp2">'+E(lastSaved(u))+'</span></div></div></div>':'';
 var h=saved+rows.map(function(o){var a=U(o.id);return '<div class="tgrow'+(o.un?' unr':'')+'" onclick="A(\'go\',\'msgs\',\''+a.id+'\')">'+avr(a,52)+'<div class="tgmid"><div class="tgl1"><b>'+nameHtml(a)+'</b><span class="tgt">'+hm2(o.last.t)+'</span></div><div class="tgl2"><span class="tgp2">'+E(pv(o.last,u))+'</span>'+(o.un?'<span class="tgun">'+o.un+'</span>':'')+'</div></div></div>'}).join('');
 if(!rows.length&&!q)h+='<div class="tgempty"><div class="big">'+I('chats',38)+'</div><h3>No chats yet</h3><p>Add friends in People and start a conversation.</p><button class="tgpill" onclick="TG.tab(\'contacts\')">'+I('contacts',18)+'Find people</button></div>';
 if(!rows.length&&q)h+='<div class="tgempty"><p>No chats match “'+E(q)+'”.</p></div>';return h}
function lastSaved(u){var s=u.saved||[];if(!s.length)return 'Your private pocket';var l=s[s.length-1];return l.k==='i'?'📷 Photo':l.k==='s'?l.v+' Sticker':l.v}
function greet(){var h=new Date().getHours();return h<5?'Still up?':h<12?'Good morning':h<18?'Good afternoon':'Good evening'}
P.tgchats=function(){var u=cu(),on=(u.friends||[]).map(U).filter(function(a){return a&&a.state==='ok'&&isOnline(a)});
 return '<div class="tgv"><div class="tgtop"><div><small class="tghi">'+greet()+'</small><h1>'+E(u.name.split(' ')[0])+'</h1></div><div style="display:flex;gap:8px"><button class="tgsq" aria-label="Groups" onclick="A(\'go\',\'groups\')">'+I('group',20)+'</button><button class="tgsq" aria-label="New message" onclick="TG.tab(\'contacts\')">'+I('pen',20)+'</button></div></div>'
 +(on.length?'<div class="tgrail">'+on.slice(0,12).map(function(a){return '<a class="tgri" onclick="A(\'go\',\'msgs\',\''+a.id+'\')">'+avr(a,54)+'<i></i><span>'+E(a.name.split(' ')[0])+'</span></a>'}).join('')+'</div>':'')
 +'<label class="tgsearch">'+I('search',18)+'<input placeholder="Search messages" oninput="TG.fc(this.value)" autocomplete="off"></label><div class="tgsection-label">Recent conversations</div><div id="tg-cl">'+chatList('')+'</div></div>'};

/* ---------- page: contacts ---------- */
function contactRow(a){return '<div class="tgrow" onclick="A(\'go\',\'msgs\',\''+a.id+'\')"><span onclick="event.stopPropagation();A(\'go\',\'prof\',\''+a.id+'\')">'+avr(a,48)+'</span><div class="tgmid"><b>'+nameHtml(a)+'</b><div class="tgp2">'+(typeof pres==='function'?pres(a).replace(/<[^>]+>/g,''):'')+'</div></div></div>'}
function contactList(q){var u=me_();if(!u)return '';q=(q||'').trim().toLowerCase();var bl=u.blocked||[];
 var fr=(u.friends||[]).map(U).filter(function(a){return a&&a.state==='ok'&&bl.indexOf(a.id)<0&&(!q||a.name.toLowerCase().indexOf(q)>-1||(a.tgUsername||a.username||'').toLowerCase().indexOf(q)>-1)}).sort(function(a,b){return a.name.localeCompare(b.name)});
 var h='',cur='';fr.forEach(function(a){var l=(a.name[0]||'#').toUpperCase();if(l!==cur){cur=l;h+='<div class="tgletter">'+E(l)+'</div>'}h+=contactRow(a)});
 if(q.length>1){var oth=(S.users||[]).filter(function(a){return a.id!==u.id&&a.state==='ok'&&bl.indexOf(a.id)<0&&(u.friends||[]).indexOf(a.id)<0&&(a.name.toLowerCase().indexOf(q)>-1||(a.tgUsername||a.username||'').toLowerCase().indexOf(q)>-1)}).slice(0,20);if(oth.length)h+='<div class="tgletter">Global search</div>'+oth.map(function(a){return '<div class="tgrow" onclick="A(\'go\',\'prof\',\''+a.id+'\')">'+avr(a,48)+'<div class="tgmid"><b>'+nameHtml(a)+'</b><div class="tgp2">'+E(handle(a))+'</div></div></div>'}).join('')}
 if(!h)h='<div class="tgempty"><div class="big">'+I('contacts',38)+'</div><h3>'+(q?'Nobody found':'No contacts yet')+'</h3><p>'+(q?'Try another name or @username.':'Search for people above and send a friend request.')+'</p></div>';return h}
P.tgcontacts=function(){var u=cu(),rq=(u.reqs||[]).length;kq='';return '<div class="tgv"><div class="tgtop"><h1>People</h1></div><label class="tgsearch">'+I('search',18)+'<input placeholder="Search people and @username" oninput="TG.fk(this.value)" autocomplete="off"></label><div class="lchips" id="tg-km">'+kmodesHtml()+'</div>'+(rq?'<div class="tgrow" onclick="A(\'go\',\'friends\')"><span class="ico" style="width:44px;height:44px;border-radius:50%;background:linear-gradient(145deg,var(--ab-accent),var(--ab-accent-2));display:grid;place-items:center;color:#fff">'+I('plus',22)+'</span><div class="tgmid"><b>Friend requests</b><div class="tgp2">'+rq+' waiting</div></div><span class="tgun">'+rq+'</span></div>':'')+'<div id="tg-kl">'+(kmode==='contacts'?contactList(''):discoverList('',kmode))+'</div></div>'};

/* ---------- page: calls ---------- */
P.tgcalls=function(){return '<div class="tgv"><div class="tgtop"><h1>Calls</h1></div><div class="tgempty"><div class="big">'+I('calls',38)+'</div><h3>No calls yet</h3><p>Voice and video calls are coming soon to Apple Book. Your call history will appear here.</p><button class="tgpill" onclick="TG.tab(\'contacts\')">'+I('contacts',18)+'Find people</button></div></div>'};

/* ---------- page: settings ---------- */
function row(ico,bg,label,val,on){return '<div class="tgrow" onclick="'+on+'"><span class="ico" style="background:'+bg+'">'+I(ico,20)+'</span><span style="flex:1;font-size:16px">'+label+'</span>'+(val?'<span class="tgv2">'+val+'</span>':'')+'<span class="tgc">'+I('chev',18)+'</span></div>'}
function streakOf(u){var days={};(u.blogs||[]).forEach(function(b){days[new Date(b.t).toDateString()]=1});var d=new Date(),n=0;if(!days[d.toDateString()])d.setDate(d.getDate()-1);while(days[d.toDateString()]){n++;d.setDate(d.getDate()-1)}return n}
function headHtml(){var u=cu(),hn=handle(u),ph=u.phone?E(u.phone):'';return '<div class="tgm-hero"><div class="tgm-cover" style="background:'+ring(u)+'"></div><button class="tgpill tgs-edit" onclick="TG.edit()">'+I('pen',16)+'Edit</button><div class="tgm-av">'+avr(u,100)+'</div><div class="tgm-name">'+nameHtml(u)+'</div><div class="tgm-sub">'+(hn?'<span>'+E(hn)+'</span>':'')+(ph?'<span>'+ph+'</span>':'')+(!hn&&!ph?'<span>online</span>':'')+'</div><div class="tgm-stats"><div><b>'+(u.friends||[]).length+'</b><span>friends</span></div><div><b>'+(u.blogs||[]).length+'</b><span>posts</span></div><div><b>'+streakOf(u)+'</b><span>day streak</span></div></div></div>'}
function tile(ico,c,label,on){return '<button type="button" class="tgm-t" onclick="'+on+'"><span class="stk" style="--c1:'+c[0]+';--c2:'+c[1]+'">'+I(ico,24)+'</span><b>'+label+'</b></button>'}
P.tgset=function(){var u=cu();var more=[['feed','#8f2947','Feed','feed'],['group','#3aa832','Groups','groups'],['cal','#d9791e','Events','events'],['bell','#d0544f','Notifications','notes'],['flag','#b59eaa','Rules','rules']];if(typeof mod==='function'&&mod())more.push(['shield','#8a5ad6','Admin panel','admin']);
 return '<div class="tgv"><div class="tgs-head" id="tgs-head">'+headHtml()+'</div>'
 +'<div class="tgm-tiles">'+tile('user',['var(--ab-accent)','var(--ab-accent-2)'],'My profile','TG.my()')+tile('layout',['#ec8cf4','#8a5ad6'],'Layouts','TG.layouts()')+tile('cloud',['var(--ab-accent)','var(--ab-accent-2)'],'Pocket','TG.saved()')+tile('lock',['#ff9db7','#c4395f'],'Passcode','TG.passcode()')+'</div>'
 +'<div class="tgg">'+row('lock','linear-gradient(145deg,#8f94a3,#5b6070)','Privacy & Security','','TG.privacy()')+row('data','linear-gradient(145deg,#5fd37a,#2e9a4c)','Storage & Data','','TG.data()')+row('bolt','linear-gradient(145deg,#f7b955,#e0782a)','Battery Saver',psActive()?'On':'Off','TG.power()')+'</div>'
 +'<div class="tgg">'+more.map(function(m){return row(m[0],m[1],m[2],'',"A('go','"+m[3]+"')")}).join('')+'</div></div>'};

/* ---------- panels ---------- */
function push(title,build,onclose){var el=document.createElement('div');el.className='tgp';el.innerHTML='<div class="tgp-top"><button class="tgp-back" aria-label="Back">'+I('back',22)+'</button><div class="tgp-title">'+E(title)+'</div><div class="tgp-right"></div></div><div class="tgp-body"></div>';document.body.appendChild(el);
 $('.tgp-back',el).onclick=pop;el.__close=onclose;build($('.tgp-body',el),$('.tgp-right',el),el);stack.push(el);void el.offsetWidth;requestAnimationFrame(function(){el.classList.add('in')});return el}
function pop(){var el=stack.pop();if(!el)return;el.classList.remove('in');el.classList.add('out');var a=document.activeElement;if(a&&a.blur)a.blur();setTimeout(function(){el.remove()},480);if(el.__close)try{el.__close()}catch(e){}}
function closeAll(){stack.splice(0).forEach(function(e){e.remove()})}
function seg(labels,idx,cb){var s=document.createElement('div');s.className='tgseg';s.style.setProperty('--n',labels.length);s.innerHTML='<i></i>'+labels.map(function(l,i){return '<button type="button">'+l+'</button>'}).join('');var th=$('i',s),bs=s.querySelectorAll('button');function set(i,silent){th.style.transform='translateX('+(i*100)+'%)';bs.forEach(function(b,j){b.classList.toggle('on',i===j)});if(!silent)cb(i)}bs.forEach(function(b,i){b.onclick=function(){set(i)}});set(idx,true);s.set=set;return s}
function sw(on,cb){var l=document.createElement('label');l.className='tgsw';l.innerHTML='<input type="checkbox"'+(on?' checked':'')+'><i></i>';$('input',l).onchange=function(){cb(this.checked)};return l}

/* edit profile */
function editPanel(){push('Edit Profile',function(b,r,el){var u=cu(),np=nameParts(u),own=u.id==='owner';
 b.innerHTML='<div style="text-align:center;padding-top:8px"><div id="tge-av">'+avr(u,112)+'</div><button class="tgchange" id="tge-ph">Change photo</button><input type="file" accept="image/*" id="tge-f" style="display:none"></div>'
 +'<div class="tgfield stack"><div><input id="tge-fn" placeholder="First name" maxlength="30" value="'+E(np[0])+'"'+(own?' disabled':'')+'></div><div><input id="tge-ln" placeholder="Last name" maxlength="30" value="'+E(np[1])+'"'+(own?' disabled':'')+'></div></div>'
 +'<div class="tgcap">Enter your name and add profile photo</div>'
 +'<div class="tgfield" style="margin-top:22px"><textarea id="tge-bio" rows="2" maxlength="140" placeholder="Bio">'+E(u.bio||'')+'</textarea></div><div class="tgcap">A few words about you</div>'
 +'<div class="tgfield stack" style="margin-top:22px"><div class="tgdr"><span class="ic">'+I('cake',24)+'</span><span class="l">Birthday</span><span class="r" id="tge-bd">'+(fmtB(u.bday)||'8 Apr 2007')+'</span><input type="date" id="tge-bdi" value="'+E(u.bday||'')+'"></div>'
 +'<div class="tgdr"><span class="ic">'+I('phone',22)+'</span><span class="l">Number</span><span class="tgtxtin"><input id="tge-ph2" type="tel" inputmode="tel" maxlength="20" placeholder="+380 99 999 99 99" value="'+E(u.phone||'')+'"></span></div>'
 +'<div class="tgdr"><span class="tgat">@</span><span class="l">Username</span><span class="tgtxtin"><input id="tge-un" maxlength="25" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="@username" value="'+E(handle(u))+'"></span></div>'
 +'<div class="tgdr" id="tge-col" style="cursor:pointer"><span class="ic">'+I('pen',22)+'</span><span class="l">Color</span><span class="r" id="tge-dots" style="display:flex;gap:6px">'+dots(u)+'</span><span class="tgc" style="color:var(--tgm)">'+I('chev',18)+'</span></div>'
 +'<div class="tgdr" id="tge-sec" style="cursor:pointer"><span class="ic">'+I('feed',22)+'</span><span class="l">Profile sections</span><span class="tgc" style="color:var(--tgm);margin-left:auto">'+I('chev',18)+'</span></div>'
 +'<div class="tgdr" id="tge-lay" style="cursor:pointer"><span class="ic">'+I('layout',22)+'</span><span class="l">Layout</span><span class="r">'+E(u.layout?u.layout.title:'None')+'</span><span class="tgc" style="color:var(--tgm)">'+I('chev',18)+'</span></div></div>'
 +'<button class="tgbtn red" id="tge-out" style="margin-top:26px;display:flex;gap:8px;align-items:center;justify-content:center">'+I('logout',20)+'Log out</button>';
 r.innerHTML='<button class="tgpill" id="tge-done">Done</button>';
 var q=function(id){return $('#'+id,b)};
 var reload=function(){q('tge-av').innerHTML=avr(cu(),112)};
 q('tge-ph').onclick=function(){q('tge-f').click()};
 q('tge-f').onchange=function(){var f=this.files[0];if(!f)return;shrink(f,320,.82).then(function(d){u.pic=d;persist();reload();headRefresh();toastx('Photo updated')}).catch(function(){toastx('Could not read this image.')})};
 var nameSave=function(){if(own)return;var f=q('tge-fn').value.trim(),l=q('tge-ln').value.trim();if(!f){toastx('First name is required.');q('tge-fn').value=nameParts(u)[0];return}var full=(f+' '+l).trim();if(typeof res==='function'&&res(full)){toastx('This name is reserved.');return}u.fname=f;u.lname=l;u.name=full;persist();headRefresh()};
 q('tge-fn').onchange=nameSave;q('tge-ln').onchange=nameSave;
 q('tge-bio').onchange=function(){u.bio=this.value.trim().slice(0,140);persist()};
 q('tge-bdi').onchange=function(){u.bday=this.value;q('tge-bd').textContent=fmtB(this.value)||'8 Apr 2007';persist()};
 q('tge-ph2').onchange=function(){this.value=this.value.replace(/[^\d+ ()\-]/g,'').trim();u.phone=this.value;persist();headRefresh()};
 q('tge-un').onchange=function(){var v=this.value.trim().replace(/^@/,'').toLowerCase();if(!v){u.tgUsername='';this.value='';persist();headRefresh();return}
  if(!/^[a-z0-9_]{3,24}$/.test(v)){toastx('Username: 3–24 letters, digits or _');this.value=handle(u);return}
  if((S.users||[]).some(function(z){return z.id!==u.id&&((z.tgUsername||'').toLowerCase()===v||(z.username||'').toLowerCase()===v)})){toastx('This username is taken.');this.value=handle(u);return}
  u.tgUsername=v;this.value='@'+v;persist();headRefresh();toastx('Username saved')};
 q('tge-col').onclick=function(){colorPanel(function(){q('tge-dots').innerHTML=dots(cu())})};
 q('tge-lay').onclick=function(){layoutsPanel()};q('tge-sec').onclick=function(){if(ABTG_PROFILE)ABTG_PROFILE.sectionsPanel()};
 q('tge-out').onclick=function(){closeAll();A('out')};
 $('#tge-done',r).onclick=function(){document.activeElement&&document.activeElement.blur&&document.activeElement.blur();setTimeout(function(){persist();pop()},60)};
 })}
function dots(u){var h='';[u.profColor,u.nameColor].forEach(function(c){h+='<span style="width:18px;height:18px;border-radius:50%;background:'+(c&&c.length?swBg(c):'#5b4a53')+';display:inline-block"></span>'});return h}
function headRefresh(){var h=$('#tgs-head');if(h&&cu())h.innerHTML=headHtml()}

/* colour panel */
function colorPanel(done){push('Color',function(b,r,el){var u=cu(),pend={p:u.profColor||null,n:u.nameColor||null},tab=0;
 b.innerHTML='<div id="cp-seg" style="display:flex;justify-content:center;margin-top:4px"></div><div class="cp-stage" id="cp-stage"></div><div class="cp-grid" id="cp-grid"></div><div class="tgcap" id="cp-cap" style="text-align:center"></div><div class="cp-apply"><button class="tgbtn" id="cp-ok">Apply Style</button></div>';
 var stage=$('#cp-stage',b),grid=$('#cp-grid',b),cap=$('#cp-cap',b);
 function draw(){var c=tab?pend.n:pend.p,sel=JSON.stringify(c||null);
  if(!tab){stage.style.background=c&&c.length?'linear-gradient(160deg,'+c[0]+'33,'+(c[1]||c[0])+'55),#211820':'linear-gradient(160deg,#5a1f33,#211820)';stage.innerHTML='<span class="tgava" style="background:'+(c&&c.length?swBg(c):ring({}))+'">'+av(u,92)+'</span><div style="font-size:24px;font-weight:800;margin-top:10px">'+E(u.name)+'</div><div style="color:#d3c4cb;margin-top:2px">online</div>';cap.textContent='Your profile card and cover use this color.'}
  else{var col=c&&c.length?c:null,bc=col?col[0]:'var(--ab-accent)';stage.style.background='linear-gradient(160deg,#542638,#24151e)';stage.innerHTML='<div class="bub"><div class="nm" style="'+(col?nameCss(col):'color:#e7809a')+'">'+E(u.name)+'</div><div class="rp" style="border-color:'+bc+'"><div class="nm" style="font-size:14px;margin:0;'+(col?nameCss(col):'color:#e7809a')+'">'+E(u.name)+'</div>Reply to your message</div>Your name and replies to your messages will appear in the selected color.</div>';cap.textContent='This color is used for your name and replies to your messages.'}
  grid.innerHTML=PAL.map(function(c,i){return '<button type="button" class="cp-sw'+(JSON.stringify(c)===sel?' on':'')+'" data-i="'+i+'" style="background:'+swBg(c)+'" aria-label="Color '+(i+1)+'"></button>'}).join('');
  grid.querySelectorAll('.cp-sw').forEach(function(bt){bt.onclick=function(){var c=PAL[+bt.dataset.i],cur=tab?pend.n:pend.p,v=JSON.stringify(cur)===JSON.stringify(c)?null:c;if(tab)pend.n=v;else pend.p=v;draw()}})}
 var sg=seg(['Profile','Name'],0,function(i){tab=i;stage.style.opacity=0;setTimeout(function(){draw();stage.style.opacity=1},140)});stage.style.transition='opacity .18s,background .5s';$('#cp-seg',b).appendChild(sg);draw();
 $('#cp-ok',b).onclick=function(){u.profColor=pend.p;u.nameColor=pend.n;persist();headRefresh();toastx('Style applied');pop()}},done)}

/* my profile */
function myPanel(){push('My Profile',function(b){var u=cu();var rw=function(i,l,v){return '<div class="tgdr"><span class="ic">'+i+'</span><span class="l" style="color:inherit">'+l+'</span><span class="r" style="color:inherit;opacity:.75">'+(v?E(v):'Not set')+'</span></div>'};
 b.innerHTML='<div id="lay-my" class="profile general-about"><div class="c profile-info" style="text-align:center"><div class="cv" style="height:70px;margin:-16px -16px 0;border-radius:20px 20px 0 0;background:'+ring(u)+'"></div><div class="profile-pic" style="margin-top:-46px">'+avr(u,104)+'</div><h2 style="font-size:25px;margin:10px 0 2px"><span class="pname">'+E(u.name)+'</span></h2><div style="font-size:14px;opacity:.7">online</div></div>'
 +'<div class="c table-section" style="padding:0">'+rw(I('phone',22),'Mobile',u.phone)+rw('<span class="tgat">@</span>','Username',handle(u))+rw(I('cake',24),'Birthday',fmtB(u.bday))+'</div>'
 +(u.bio?'<div class="c blurbs"><h3 class="heading" style="margin:0 0 6px;font-size:13px">Bio</h3><div class="inner" style="font-size:16px;line-height:1.4">'+E(u.bio)+'</div></div>':'')+'</div>'
 +'<div style="display:flex;gap:10px;margin-top:6px"><button class="tgpill" id="mp-lay" style="flex:1;justify-content:center">'+I('layout',18)+(u.layout?'Layout: '+E(u.layout.title):'Choose layout')+'</button><button class="tgpill" id="mp-open" style="flex:1;justify-content:center">Open full profile</button></div>';
 if(u.layout&&u.layout.css){mountScoped($('#lay-my',b),'lay-my',layCss(u.layout));ensureThemeContrast($('#lay-my',b));}
 $('#mp-lay',b).onclick=layoutsPanel;$('#mp-open',b).onclick=function(){closeAll();A('go','prof',u.id)}})}

/* saved messages */
var STK=['😀','😂','😍','🥳','😎','🤩','🥹','😴','🤯','🔥','❤️','💯','👍','🙏','🎉','✨','🍎','🦆','🐱','🌹','☕','🎧','🚀','🌈'];
function savedPanel(){push('Pocket',function(b,r,el){b.classList.add('flex');var u=cu();u.saved=u.saved||[];
 b.innerHTML='<div class="tgsv-list" id="sv-l"></div><div class="tgsv-comp"><div class="tgsv-pick" id="sv-p">'+STK.map(function(s){return '<button type="button">'+s+'</button>'}).join('')+'</div><button class="tgcircle" id="sv-a" aria-label="Attach photo">'+I('clip',20)+'</button><div class="in"><input id="sv-t" placeholder="Message" autocomplete="off"></div><button class="tgcircle" id="sv-s" aria-label="Stickers">'+I('smile',22)+'</button><button class="tgcircle" id="sv-go" aria-label="Send" style="background:linear-gradient(135deg,var(--ab-accent),var(--ab-accent-2))">'+I('send',20)+'</button></div><input type="file" accept="image/*" id="sv-f" style="display:none">';
 var L=$('#sv-l',b);
 function draw(scroll){var s=u.saved;L.innerHTML=s.length?s.map(function(m,i){var t=new Date(m.t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});var inner=m.k==='i'&&/^data:image\//.test(m.v)?'<img src="'+E(m.v)+'" alt="">':m.k==='s'?'':E(m.v);return '<div class="tgsb'+(m.k==='s'?' st':'')+'">'+(m.k==='s'?E(m.v):inner)+'<small>'+t+'<button data-d="'+i+'" aria-label="Delete">'+I('trash',13)+'</button></small></div>'}).join(''):'<div class="tgsv-empty"><div class="big">'+I('cloud',44)+'</div><h3>Your pocket</h3><p>Tuck away notes, photos and stickers. It is your private space — only you can see it, on every device you sign in on.</p></div>';
  L.querySelectorAll('[data-d]').forEach(function(x){x.onclick=function(){u.saved.splice(+x.dataset.d,1);persist();draw()}});if(scroll!==false)L.scrollTop=L.scrollHeight}
 function add(k,v){u.saved.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:Date.now(),k:k,v:v});if(u.saved.length>300)u.saved.shift();persist();draw()}
 function sendT(){var t=$('#sv-t',b);var v=t.value.trim();if(!v)return;add('t',v.slice(0,2000));t.value=''}
 $('#sv-go',b).onclick=sendT;$('#sv-t',b).onkeydown=function(e){if(e.key==='Enter')sendT()};
 $('#sv-a',b).onclick=function(){$('#sv-f',b).click()};
 $('#sv-f',b).onchange=function(){var f=this.files[0];this.value='';if(!f)return;shrink(f,800,.65).then(function(d){add('i',d)}).catch(function(){toastx('Could not read this image.')})};
 $('#sv-s',b).onclick=function(){$('#sv-p',b).classList.toggle('open')};
 $('#sv-p',b).querySelectorAll('button').forEach(function(x){x.onclick=function(){add('s',x.textContent);$('#sv-p',b).classList.remove('open')}});
 draw()})}

/* privacy */
function privacyPanel(){push('Privacy & Security',function(b){var u=cu(),n=(u.blocked||[]).length,peers=(u.friends||[]).map(U).filter(Boolean);
 var options=peers.map(function(a){return '<option value="'+E(a.id)+'">'+E(a.name)+'</option>'}).join('');
 b.innerHTML='<div class="tgg" style="margin-top:10px">'+row('block','linear-gradient(145deg,#f0716f,#c4393f)','Blocked Users',String(n),'TG.blocked()')+row('key','linear-gradient(145deg,#5fd37a,#2e9a4c)','Two-Step Verification','Off','TG.two()')+row('lock','linear-gradient(145deg,var(--ab-accent),var(--ab-accent-2))','Passcode Lock',LK?'On':'Off','TG.passcode()')+'</div>'+
 '<section class="tgp-card" style="padding:14px;margin-top:16px;border:1px solid var(--tgb);border-radius:16px;background:var(--tgc)"><b style="display:block;margin-bottom:7px">Encrypted conversations</b><p class="tgfoot" style="margin:0 0 10px">Manage end-to-end encryption outside the message composer.</p>'+(peers.length?'<label for="ab-e2ee-peer" class="tgcap">Choose a contact</label><select id="ab-e2ee-peer" style="width:100%;margin:6px 0 10px">'+options+'</select>':'<p class="tgfoot">Add a friend before setting up an encrypted conversation.</p>')+'<button type="button" class="tgbtn" id="ab-e2ee-manage" '+(peers.length?'':'disabled')+'>Manage encryption</button></section>'+
 '<section class="tgp-card" style="padding:14px;margin-top:12px;border:1px solid var(--tgb);border-radius:16px;background:var(--tgc)"><b style="display:block;margin-bottom:7px">Browser notifications</b><p class="tgfoot" style="margin:0 0 10px">Receive new-message alerts when this browser supports push notifications.</p><button type="button" class="tgbtn" id="ab-push-manage">Check notification settings</button></section>'+
 '<div class="tgfoot">Control who can contact you and how your account is protected.</div>';
 var enc=$('#ab-e2ee-manage',b);if(enc)enc.onclick=function(){var peer=$('#ab-e2ee-peer',b)?.value;if(!peer)return toastx('Choose a contact first.');if(!window.ABChatSettings?.configureE2EE)return toastx('Encryption settings are unavailable.');enc.disabled=true;Promise.resolve(window.ABChatSettings.configureE2EE(peer)).catch(function(e){toastx(e.message||'Could not update encryption settings.')}).finally(function(){enc.disabled=false})};
 var pushBtn=$('#ab-push-manage',b);if(pushBtn){var refresh=function(){Promise.resolve(window.ABPush?.isEnabled()).then(function(on){pushBtn.textContent=on?'Disable browser notifications':'Enable browser notifications'}).catch(function(){pushBtn.textContent='Notifications unavailable'})};refresh();pushBtn.onclick=function(){if(!window.ABChatSettings?.toggleBrowserPush)return toastx('Notification settings are unavailable.');pushBtn.disabled=true;Promise.resolve(window.ABChatSettings.toggleBrowserPush()).then(refresh).catch(function(e){toastx(e.message||'Could not update notifications.')}).finally(function(){pushBtn.disabled=false})}}
})}
function blockedPanel(){push('Blocked Users',function(b){var u=cu();function draw(){var l=(u.blocked||[]).map(U).filter(Boolean);b.innerHTML=l.length?'<div class="tgg" style="margin-top:10px">'+l.map(function(a){return '<div class="tgrow" style="cursor:default">'+avr(a,44)+'<div class="tgmid"><b>'+nameHtml(a)+'</b><div class="tgp2">'+E(handle(a))+'</div></div><button class="tgpill" data-u="'+a.id+'">Unblock</button></div>'}).join('')+'</div><div class="tgfoot">Blocked users cannot message you or see your profile.</div>':'<div class="tgempty"><div class="big">'+I('block',38)+'</div><h3>No blocked users</h3><p>People you block will appear here.</p></div>';
  b.querySelectorAll('[data-u]').forEach(function(x){x.onclick=function(){u.blocked=(u.blocked||[]).filter(function(i){return i!==x.dataset.u});persist();toastx('User unblocked');draw()}})}draw()})}
function twoPanel(){push('Two-Step Verification',function(b){var em=typeof OE==='string'?OE:'';b.innerHTML='<div style="text-align:center;padding:28px 6px 8px"><div style="width:96px;height:96px;margin:0 auto 16px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#5fd37a,#2e9a4c);color:#fff">'+I('key',46)+'</div><h2 style="margin:0 0 10px;font-size:22px;color:var(--tgt)">Extra layer of security</h2><p style="color:var(--tgm);line-height:1.5;margin:0 0 18px;font-size:15px">To enable two-step verification, you need to contact the administrator. To get in touch, write to this email:</p></div><a href="mailto:'+E(em)+'" class="tgbtn" style="display:flex;gap:10px;justify-content:center;align-items:center;text-decoration:none;color:#fff">'+I('mail',20)+E(em)+'</a>'})}

/* data & storage */
function dataPanel(){push('Storage & Data',function(b){b.innerHTML='<div class="tgg" style="margin-top:10px">'+row('data','linear-gradient(145deg,var(--ab-accent),var(--ab-accent-2))','Storage Usage','','TG.usage()')+'</div>'
 +'<div class="tgcap" style="margin-top:22px;text-transform:uppercase;letter-spacing:.06em">Profile & theme backup</div><div class="tgg"><div class="tgrow" id="ab-export-profile" role="button" tabindex="0"><span class="ico" style="background:linear-gradient(145deg,var(--ab-accent),var(--ab-accent-2))">'+I('download',20)+'</span><span style="flex:1;font-size:15px;font-weight:650">Export profile & themes</span><span class="tgc">JSON</span></div></div><div class="tgfoot">Saves your profile details, avatar, GIF, profile layout, theme preferences and app settings to one JSON file. Passwords and authentication tokens are never included.</div>'
 +'<div class="tgcap" style="margin-top:22px;text-transform:uppercase;letter-spacing:.06em">Automatic media download</div><div class="tgg" style="margin-top:6px" id="dl"></div><div class="tgfoot">Photos, voice messages and files can be downloaded automatically while you are online.</div>'
 +'<div class="tgg"><div class="tgrow" id="dc" style="color:#ff6b7f"><span class="ico" style="background:linear-gradient(145deg,#f0716f,#c4393f)">'+I('trash',20)+'</span><span style="flex:1;font-size:16px">Clear cache</span></div></div><div class="tgfoot">Removes temporary files stored by this app. Your messages and photos stay safe.</div>';
 var dl=$('#dl',b);[['dlP','Photos'],['dlV','Voice messages'],['dlF','Files']].forEach(function(x){var d=document.createElement('div');d.className='tgtg';d.innerHTML='<span class="l">'+x[1]+'</span>';d.appendChild(sw(prefs[x[0]],function(v){prefs[x[0]]=v;savePrefs()}));dl.appendChild(d)});
 function exportProfile(){
  var user=cu();if(!user)return toastx('Sign in to export your profile.');
  var profile={};Object.keys(user).forEach(function(k){if(!/^(?:pw|salt|pass|password|hash|token|secret|session|credential|auth)/i.test(k))profile[k]=user[k]});
  var themeStorage={};
  try{
   for(var ti=0;ti<localStorage.length;ti++){
    var tk=localStorage.key(ti);
    if(tk==='ab2theme'||tk==='tg-prefs'||/^abx-(accent|language|surface-|layout|theme|profile)/i.test(tk||'')){
     var tv=localStorage.getItem(tk);if(tv!==null)themeStorage[tk]=tv;
    }
   }
  }catch(e){}
  var payload={format:'AppleBook.ProfileThemeBackup',version:1,createdAt:new Date().toISOString(),profile:profile,preferences:prefs,themeStorage:themeStorage,notes:{containsCredentials:false,excludesPasswordHash:true,excludesPasswordSalt:true,includesProfileGif:!!profile.profileGifUrl,includesProfileLayout:!!profile.layout}};
  var blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'});
  var url=URL.createObjectURL(blob),a=document.createElement('a'),stamp=new Date().toISOString().replace(/[:.]/g,'-');
  a.href=url;a.download='applebook-profile-theme-'+stamp+'.json';a.style.display='none';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},1500);
  toastx('Profile and theme backup exported.');
 }
 var ex=$('#ab-export-profile',b);ex.onclick=exportProfile;ex.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();exportProfile()}};
 $('#dc',b).onclick=function(){var p=window.caches?caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x)}))}):Promise.resolve();p.then(function(){toastx('Cache cleared')}).catch(function(){toastx('Could not clear cache')})}
})}
function usagePanel(){push('Storage Usage',function(b){var u=cu();b.innerHTML='<div class="tgtot"><b id="su-t">…</b><span>used by Apple Book on this device</span></div><div class="tgbar" id="su-b"></div><div class="tgg" id="su-l" style="margin-top:18px"></div><div class="tgfoot">Sizes are approximate. Cached files can be removed in Data and Storage.</div>';
 var photos=0,pc=0,voice=0,vc=0,txt=0,tc=0,sv=0,sc=0;
 (S.msgs||[]).forEach(function(m){if(m.from!==u.id&&m.to!==u.id)return;var url=m.image_url||'',t=m.txt||'';if(/^\[\[ABVOICE:/.test(t)){voice+=t.length;vc++;return}if(url){var aud=/\.(webm|ogg|oga|mp3|m4a|wav)(\?|$)/i.test(url)||/^data:audio/.test(url);if(aud){vc++;voice+=/^data:/.test(url)?url.length:0}else{pc++;photos+=/^data:/.test(url)?url.length:0}}else{tc++;txt+=t.length+120}});
 if(u.pic){photos+=u.pic.length;pc++}(u.saved||[]).forEach(function(m){sc++;sv+=String(m.v).length+60});
 var ls=0;try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);ls+=k.length+(localStorage.getItem(k)||'').length}}catch(e){}
 var other=Math.max(0,ls-photos-voice-txt-sv);
 var go=function(cache){var rows=[['Photos',photos,'#f06a8a',pc+' items'],['Voice messages',voice,'#f5a04a',vc+' items'],['Saved Messages',sv,'var(--ab-accent)',sc+' items'],['Messages',txt,'#5fd37a',tc+' messages'],['App data',other,'#a07af0','Profile, settings, drafts'],['Cache',cache,'#8d99a8','Temporary files']];
  var tot=rows.reduce(function(a,r){return a+r[1]},0)||1;$('#su-t',b).textContent=fmtSize(tot===1?0:tot);
  $('#su-l',b).innerHTML=rows.map(function(r){return '<div class="tgst"><span class="d" style="background:'+r[2]+'"></span><span class="tgnm">'+r[0]+'</span><span class="s">'+fmtSize(r[1])+'</span><span class="pc">'+Math.round(r[1]/tot*100)+'%</span><small>'+r[3]+'</small></div>'}).join('');
  $('#su-b',b).innerHTML=rows.map(function(r){return '<span style="background:'+r[2]+'" data-w="'+(r[1]/tot*100)+'"></span>'}).join('');setTimeout(function(){b.querySelectorAll('#su-b span').forEach(function(s){s.style.width=s.dataset.w+'%'})},60)};
 if(navigator.storage&&navigator.storage.estimate)navigator.storage.estimate().then(function(e){go(Math.max(0,(e.usage||0)-ls))}).catch(function(){go(0)});else go(0)})}

/* power saving */
function powerPanel(){push('Battery Saver',function(b,r,el){
 b.innerHTML='<div id="ps-seg" style="margin-top:8px"></div><div class="tgpsb" id="tg-psb">Power saving is active — heavy effects are limited.</div>'
 +'<div class="tgcap" style="margin-top:22px;text-transform:uppercase;letter-spacing:.06em">Power saving mode</div><div class="tgg" style="margin-top:6px"><div class="tgtg" id="ps-auto"><span class="l">Turn on automatically<small>Switches on by itself when the battery is low</small></span></div><div class="tgsl" id="ps-sl"><div class="tgcap" style="padding:0;text-align:center">When below</div><div class="val" id="ps-v"></div><input type="range" id="ps-r" min="5" max="50" step="5"><div class="ticks"><span>5%</span><span>25%</span><span>50%</span></div></div></div><div class="tgfoot" id="ps-bt"></div>'
 +'<div class="tgcap" style="margin-top:22px;text-transform:uppercase;letter-spacing:.06em">Resource-intensive processes</div><div class="tgg" style="margin-top:6px" id="ps-res"></div><div class="tgfoot">Choose what is allowed to keep running while power saving is on.</div>';
 var s=seg(['Off','On'],prefs.ps?1:0,function(i){prefs.ps=!!i;savePrefs();applyPower();upd()});$('#ps-seg',b).appendChild(s);
 $('#ps-auto',b).appendChild(sw(prefs.auto,function(v){prefs.auto=v;savePrefs();applyPower();upd()}));
 var rg=$('#ps-r',b);rg.value=prefs.lvl;function paint(){$('#ps-v',b).textContent=prefs.lvl+'%';rg.style.setProperty('--p',((prefs.lvl-5)/45*100)+'%')}paint();rg.oninput=function(){prefs.lvl=+rg.value;paint();savePrefs();applyPower();upd()};
 function upd(){$('#ps-sl',b).style.opacity=prefs.auto?1:.4;$('#ps-sl',b).style.pointerEvents=prefs.auto?'':'none';$('#tg-psb',b).classList.toggle('on',psActive());$('#ps-bt',b).textContent=batt.level!=null?'Battery: '+Math.round(batt.level*100)+'%'+(batt.charging?' · charging':''):'Battery level is not available in this browser.'}upd();
 var rs=$('#ps-res',b);[['vid','Autoplay video','Play videos automatically'],['fx','Interface effects','Animations and glass blur'],['pre','Preload media','Load media before you open it'],['bg','Background update','Refresh data in the background']].forEach(function(x){var d=document.createElement('div');d.className='tgtg';d.innerHTML='<span class="l">'+x[1]+'<small>'+x[2]+'</small></span>';d.appendChild(sw(prefs[x[0]],function(v){prefs[x[0]]=v;savePrefs();applyPower()}));rs.appendChild(d)});
 },function(){var h=$('#tgs-head');var rw=document.querySelector('.tgv .tgrow .tgv2');})}

/* ---------- layouts (profile themes) ---------- */
var BUILT=Array.isArray(window.ABTG_BUILTIN_LAYOUTS)?window.ABTG_BUILTIN_LAYOUTS.slice():[];
var USERLAY=Array.isArray(window.ABTG_LAYOUTS)?window.ABTG_LAYOUTS:[];
var MORE_LAY=Array.isArray(window.ABTG_MORE_LAYOUTS)?window.ABTG_MORE_LAYOUTS:[];
var layoutCataloguePromise=null;
function ensureLayoutCatalogue(){
 if(Array.isArray(window.ABTG_LAYOUTS)){USERLAY=window.ABTG_LAYOUTS;return Promise.resolve(USERLAY)}
 if(layoutCataloguePromise)return layoutCataloguePromise;
 layoutCataloguePromise=new Promise(function(resolve,reject){var script=document.createElement('script');script.src='./applebook-tg-layouts.js?v=20261226-v41';script.async=true;script.onload=function(){USERLAY=Array.isArray(window.ABTG_LAYOUTS)?window.ABTG_LAYOUTS:[];BUILT=MORE_LAY.concat(USERLAY).concat(BUILT.filter(function(b){return ['b-silver','x-noir','f-term'].indexOf(b.id)<0}));resolve(USERLAY)};script.onerror=function(){layoutCataloguePromise=null;reject(new Error('The layout catalogue could not be loaded. Check your connection and try again.'))};document.head.appendChild(script)});
 return layoutCataloguePromise;
}
BUILT=MORE_LAY.concat(USERLAY).concat(BUILT.filter(function(b){return ['b-silver','x-noir','f-term'].indexOf(b.id)<0}));
function splitTop(s,ch){var o=[],d=0,q='',b='';for(var i=0;i<s.length;i++){var c=s[i];if(q){b+=c;if(c==='\\'){b+=s[++i]||''}else if(c===q)q='';continue}if(c==='"'||c==="'"){q=c;b+=c;continue}if(c==='('||c==='[')d++;if(c===')'||c===']')d--;if(c===ch&&d<=0){o.push(b);b=''}else b+=c}if(b.trim())o.push(b);return o}
var LAYBASE="@S nav{margin:0 0 10px;text-align:center}@S nav .top{display:flex;align-items:center;justify-content:space-between;padding:10px 12px}@S nav .links{padding:6px 10px;text-align:center}@S nav ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:2px 4px}@S nav .links a,@S footer a{cursor:pointer}@S nav .logo{height:30px;width:auto;display:block}@S footer{text-align:center;font-size:12px;padding:10px;margin-top:10px}@S footer ul{list-style:none;margin:0 0 4px;padding:0;display:flex;justify-content:center;gap:4px}@S td,@S th{background:transparent;color:inherit;border-color:rgba(128,128,128,.35)}@S .tg{background:transparent!important;color:inherit!important;border:1px solid currentColor!important}@S .mu,@S small{color:inherit;opacity:.75}@S .pname{display:inline}@S img{max-width:100%}@S{--cd:transparent;--tx:currentColor;--mu:currentColor;--ln:rgba(128,128,128,.32);--bl:#5d6677;--bl2:#444b5a;--sd:rgba(128,128,128,.14)}@S .c{background:transparent;box-shadow:none;border-color:rgba(128,128,128,.32)}@S .inner{margin-top:8px}@S :where(.heading>h4){margin:0;font:inherit;color:inherit;text-align:inherit}html #ct @S tr,html #ct @S table{background:transparent!important;color:inherit!important}@S .cv{background:linear-gradient(120deg,rgba(128,128,128,.28),rgba(128,128,128,.08))!important}@S .c,@S .lay-main,@S h1,@S h2,@S h3,@S h4,@S p,@S li,@S td,@S th,@S small,@S .pname{color:inherit}";
function baseCss(scope){return LAYBASE.replace(/@S/g,scope)}
var LOGO="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='165' height='42'><text x='4' y='30' font-family='Georgia,serif' font-size='26' fill='white'>apple book</text></svg>";
var NAVH='<nav><div class="top"><div class="left"><img class="logo" alt="Apple Book" src="'+LOGO+'"></div><div class="right"><a onclick="TG.tab(\'settings\')">Me</a></div></div><div class="links"><ul><li><a onclick="TG.tab(\'chats\')">Messages</a></li><li><a onclick="TG.tab(\'contacts\')">People</a></li><li><a onclick="TG.tab(\'blogs\')">Blogs</a></li><li><a onclick="TG.layouts()">Layouts</a></li></ul></div></nav>';
var FOOTH='<footer><ul class="links"><li><a onclick="A(\'go\',\'rules\')">Rules</a></li><li><a onclick="A(\'go\',\'about\')">About</a></li></ul><div>© 2026 Apple Book</div></footer>';
function pname(h){Array.prototype.slice.call(h.childNodes).forEach(function(n){if(n.nodeType===3&&n.textContent.trim()){var s=document.createElement('span');s.className='pname';s.textContent=n.textContent;h.replaceChild(s,n)}})}
function decorate(w,mn){Array.prototype.slice.call(mn.children).filter(function(c){return c.classList.contains('c')}).forEach(function(c,i){
  if(!i){c.classList.add('profile-info');var h=c.querySelector('h2');if(h){pname(h)}var im=c.querySelector('img');if(im&&im.parentNode&&im.parentNode!==c)im.parentNode.classList.add('profile-pic');return}
  var h3=c.querySelector(':scope>h3'),t=h3?h3.textContent:'';
  if(h3){h3.classList.add('heading');if(!c.querySelector(':scope>.inner')){var inn=document.createElement('div');inn.className='inner';while(h3.nextSibling)inn.appendChild(h3.nextSibling);c.appendChild(inn)}
   if(/^(Information|Interests)/i.test(t))c.classList.add('table-section');else if(/Friend Space/i.test(t))c.classList.add('friends');else if(/^Blurbs/i.test(t))c.classList.add('blurbs');else if(/Blog/i.test(t))c.classList.add('blog-preview');else if(/^Links/i.test(t))c.classList.add('links')}
  else if(!c.classList.contains('mood')&&!c.classList.contains('d-record-player'))c.classList.add('blog-preview')});
 w.querySelectorAll('h3').forEach(function(h){h.classList.add('heading');if(!h.querySelector('h4'))h.innerHTML='<h4>'+h.innerHTML+'</h4>'});w.querySelectorAll('table').forEach(function(x){x.classList.add('details-table')})}
function aliasSel(s){return s.replace(/(^|[\s>+~(,])(?:h1|span)(?![\w-])(?=[\s>+~,:)\[.]|$)/gi,'$1.pname').replace(/(^|[\s>+~(,])(?:main|\.container)(?![\w-])/gi,'$1.lay-main')}
var ROOTRE=/^((?:(?:html|body|:root)(?![\w-])\s*(?:>\s*)?)+)/i;
function scopeSel(sel,scope){sel=sel.trim();if(!sel)return null;var m=sel.match(ROOTRE);if(m){var rest=sel.slice(m[0].length);if(/^[~+]/.test(rest))return null;if(!rest.trim())return scope;rest=aliasSel(rest);return (/^[.:\[#]/.test(rest)&&!/\s$/.test(m[0]))?scope+rest:scope+' '+rest}if(/^[~+]/.test(sel))return null;for(var k=0;k<2;k++)sel=sel.replace(/^(?:\.profile|\.general-about)(?![\w-])\s*/,'');if(!sel.trim())return scope;return scope+' '+aliasSel(sel)}
function scopeCss(src,scope,bg){bg=bg||scope;var text=String(src||'').slice(0,30000).replace(/<\/?\s*style[^>]*>/gi,'');var sheet;
 try{sheet=new CSSStyleSheet();sheet.replaceSync(text)}catch(e){try{var d=document.implementation.createHTMLDocument(''),s=d.createElement('style');s.textContent=text;d.head.appendChild(s);sheet=s.sheet}catch(e2){return ''}}
 if(!sheet)return '';var pre=scope.replace(/\W/g,'')+'-',kf={},count=0;
 (function find(rs){for(var i=0;i<rs.length;i++){var r=rs[i];if(r.type===7)kf[r.name]=pre+r.name;else if(r.cssRules&&(r.type===4||r.type===12))find(r.cssRules)}})(sheet.cssRules);
 function bad(v){return /expression\s*\(|javascript:|behavior\s*:|-moz-binding|@import/i.test(v)}
 function urlOk(v){var m=v.match(/url\(\s*(?:'[^']*'|"[^"]*"|[^)]*)\)/gi);if(!m)return true;return m.every(function(u){return /^url\(\s*['"]?\s*data:image\/(png|jpe?g|gif|webp|svg\+xml)/i.test(u)})}
 function decl(css){var o=[];splitTop(css,';').forEach(function(x){var i=x.indexOf(':');if(i<1)return;var p=x.slice(0,i).trim().toLowerCase(),v=x.slice(i+1).trim();if(!v||bad(v)||bad(p)||!urlOk(v))return;if(p==='direction'||p==='unicode-bidi')return;if((p==='width'||p==='min-width')&&/px$/.test(v)&&parseFloat(v)>380)return;if(/fill-available/i.test(v))return;if(p==='position'&&/fixed|sticky/i.test(v))v='absolute';if(p==='animation'||p==='animation-name')v=v.replace(/[\w-]+/g,function(w){return kf[w]||w});o.push([p,v])});return o}
 function str(a){return a.map(function(x){return x[0]+':'+x[1]+';'}).join('')}
 function proc(rs,depth){var o='';for(var i=0;i<rs.length&&count<1500;i++){var r=rs[i];count++;
  if(r.type===1){var dc=decl(r.style.cssText);if(/profile-info/.test(r.selectorText))dc=dc.filter(function(x){return !(/^(display|align-items|justify-content|height|min-height|flex)/.test(x[0])||(x[0]==='font-size'&&/^0/.test(x[1])))});if(!dc.length)continue;var norm=[],root=false,pse=[];
   splitTop(r.selectorText,',').forEach(function(s){s=s.trim();var m=s.match(ROOTRE);if(m){var rest=s.slice(m[0].length).trim();if(!rest){root=true;return}if(/^::?(before|after)$/i.test(rest)){pse.push((bg)+rest);return}}var x=scopeSel(s,scope);if(x)norm.push(x)});
   if(norm.length)o+=norm.join(',')+'{'+str(dc)+'}';
   if(root){if(bg===scope)o+=scope+'{'+str(dc)+'}';else{var b=[],rest=[];dc.forEach(function(x){if(/^background/.test(x[0]))b.push(x);else{rest.push(x);if(x[0].indexOf('--')===0)b.push(x)}});if(rest.length)o+=scope+'{'+str(rest)+'}';if(b.length)o+=bg+'{'+str(b)+'}'}}
   if(pse.length)o+=pse.join(',')+'{'+str(dc)+'}'}
  else if((r.type===4||r.type===12)&&depth<2){var inner=proc(r.cssRules,depth+1);if(inner)o+=(r.type===4?'@media ':'@supports ')+r.conditionText+'{'+inner+'}'}
  else if(r.type===7){var fr='';for(var j=0;j<r.cssRules.length;j++)fr+=r.cssRules[j].keyText+'{'+str(decl(r.cssRules[j].style.cssText))+'}';o+='@keyframes '+kf[r.name]+'{'+fr+'}'}}
  return o}
 return baseCss(scope)+proc(sheet.cssRules,0).slice(0,90000)}
function mountScoped(el,id,css){var st=document.createElement('style');st.textContent=scopeCss(css,'#'+id);el.appendChild(st)}
var lpvN=0;
function previewBox(css){var u=cu(),id='lpv'+(++lpvN);var d=document.createElement('div');d.className='lpv';d.innerHTML='<div id="'+id+'" class="lpvin profile general-about">'+NAVH+'<div class="lay-main"><div class="c profile-info"><div class="cv" style="height:46px;margin:-14px -16px 0;border-radius:0"></div><div class="profile-pic" style="display:flex;gap:12px;align-items:center;margin-top:-20px">'+av(u,60)+'<div><h2 style="margin:0;font-size:17px"><span class="pname">'+E(u.name)+'</span></h2><small>online</small></div></div></div><div class="c blurbs"><h3 class="heading">Blurbs</h3><div class="inner"><div class="section"><h4>About me:</h4><p style="margin:0 0 8px">Hello! This is how your profile looks. <a>A link</a></p></div><button class="b" type="button">Message</button></div></div><div class="c friends"><h3 class="heading">Friend Space</h3><div class="inner"><div class="tgfs"><a class="tgfa person">'+av(u,64)+'<p>You</p></a><a class="tgfa person">'+av(u,64)+'<p>Anna</p></a><a class="tgfa person">'+av(u,64)+'<p>Max</p></a><a class="tgfa person">'+av(u,64)+'<p>Eva</p></a></div></div></div></div>'+FOOTH+'</div>';mountScoped(d,id,css);return d}
var LAYBG={};
LAYBG['u-mist']="body{background:url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='900' height='700' viewBox='0 0 900 700'><filter id='s' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.0045 .009' numOctaves='6' seed='11'/><feColorMatrix values='0 0 0 0 .22 0 0 0 0 .25 0 0 0 0 .32 3.4 0 0 0 -1.35'/></filter><rect width='900' height='700' fill='%23fff'/><rect width='900' height='700' filter='url(%23s)' opacity='.85'/></svg>\") center/cover no-repeat,#fff!important}";
function withBg(id,css){return LAYBG[id]?css+'\n'+LAYBG[id]:css}
function layCss(L){var b=L&&L.src&&BUILT.filter(function(x){return x.id===L.src})[0],css=withFriends(b?withBg(b.id,b.css):(L&&L.css)||'');return css+'\ninput,textarea,select{background:rgba(255,255,255,.12)!important;color:inherit!important;border:1px solid currentColor!important;border-radius:9px;padding:9px 11px}input::placeholder,textarea::placeholder{color:inherit!important;opacity:.68}input:focus,textarea:focus,select:focus{outline:2px solid currentColor;outline-offset:2px}'}
function withFriends(css){if(/\.person/.test(css))return css;var m=css.match(/\.profile-pic img\{([^}]*)\}/),r='border-radius:12px!important';if(m){r=m[1].replace(/animation:[^;]*;?/g,'').replace(/transform:[^;]*;?/g,'').replace(/width:[^;]*;?/g,'').replace(/height:[^;]*;?/g,'')}return css+'\n.person img,.person svg{'+r+'}'}
function allLayouts(){var l=BUILT.map(function(b){return {id:b.id,title:b.title,tags:b.tags,css:withFriends(withBg(b.id,b.css)),by:null,t:1}});(S.users||[]).forEach(function(a){(a.layouts||[]).forEach(function(x){l.push({id:x.id,title:x.title,tags:x.tags||[],css:x.css,by:a.id,t:x.t||0})})});
 l.forEach(function(x){x.uses=(S.users||[]).filter(function(a){return a.layout&&a.layout.src===x.id}).length});return l}
function useLayout(L){var u=cu();u.layout={src:L.id||'',title:L.title||'Custom',css:String(L.css).slice(0,30000)};persist();toastx('Layout applied to your profile');closeAll();setTimeout(function(){A('go','prof',u.id)},120)}
function removeLayout(){var u=cu();u.layout=null;persist();toastx('Layout removed')}
function layoutsPanel(){if(!Array.isArray(window.ABTG_LAYOUTS))return ensureLayoutCatalogue().then(function(){layoutsPanel()}).catch(function(e){toastx(e.message||'Could not load layouts')});push('Layouts',function(b,r){var u=cu(),tab=0,tag='';
 r.innerHTML='<button class="tgcircle" id="ly-new" aria-label="Share a layout" style="width:42px;height:42px">'+I('plus',22)+'</button>';
 b.innerHTML='<div id="ly-seg" style="margin-top:6px"></div><div class="tgfoot" id="ly-cur" style="padding-top:12px"></div><div class="lchips" id="ly-tags"></div><div id="ly-list"></div>';
 var list=$('#ly-list',b);
 function draw(){var all=allLayouts(),fav=u.favLayouts||[];
  $('#ly-cur',b).innerHTML=u.layout?'Your profile uses <b style="color:var(--tgt)">'+E(u.layout.title)+'</b>. <a href="#" id="ly-see" style="color:#e7809a">View profile</a> · <a href="#" id="ly-rm" style="color:#e7809a">Remove</a>':'Pick a layout to restyle your profile. Everyone who visits you will see it.';
  var sp=$('#ly-see',b);if(sp)sp.onclick=function(e){e.preventDefault();closeAll();A('go','prof',u.id)};var rm=$('#ly-rm',b);if(rm)rm.onclick=function(e){e.preventDefault();removeLayout();draw()};
  var cnt={};all.forEach(function(x){x.tags.forEach(function(t){cnt[t]=(cnt[t]||0)+1})});
  var tags=Object.keys(cnt).sort(function(a,c){return cnt[c]-cnt[a]}).slice(0,14);
  $('#ly-tags',b).innerHTML=tags.map(function(t){return '<button type="button" class="chip'+(t===tag?' on':'')+'" data-t="'+E(t)+'">'+E(t)+' <i>'+cnt[t]+'</i></button>'}).join('');
  $('#ly-tags',b).querySelectorAll('.chip').forEach(function(c){c.onclick=function(){tag=tag===c.dataset.t?'':c.dataset.t;draw()}});
  var l=all.filter(function(x){return(!tag||x.tags.indexOf(tag)>-1)&&(tab!==2||fav.indexOf(x.id)>-1)});
  l.sort(function(a,c){return tab===1?c.t-a.t:(c.uses-a.uses)||(c.t-a.t)});
  list.innerHTML='';if(!l.length){list.innerHTML='<div class="tgempty"><p>'+(tab===2?'No favorite layouts yet. Open a layout and tap the heart.':'No layouts found.')+'</p></div>';return}
  l.forEach(function(x){var by=x.by?U(x.by):null,c=document.createElement('div');c.className='lcard';c.innerHTML='<div class="lh"><b>'+E(x.title)+'</b><span>'+(x.uses?x.uses+' using':'')+'</span></div><div class="ls">'+(by?'by '+E(by.name):'Apple Book')+' · '+x.tags.map(E).join(' · ')+'</div>';c.appendChild(previewBox(x.css));c.onclick=function(){layoutDetail(x,draw)};list.appendChild(c);ensureThemeContrast(c)})}
 var sg=seg(['Popular','Recent','Favorite'],0,function(i){tab=i;draw()});$('#ly-seg',b).appendChild(sg);$('#ly-new',r).onclick=function(){layoutCreate(draw)};draw()})}
function layoutDetail(x,after){push(x.title,function(b){var u=cu(),fav=function(){return(u.favLayouts||[]).indexOf(x.id)>-1},by=x.by?U(x.by):null;
 b.innerHTML='<div class="ls" style="padding:6px 2px">'+(by?'by '+E(by.name):'Apple Book')+' · '+x.tags.map(E).join(' · ')+'</div><div id="ld-pv"></div><div class="tgcap" style="margin-top:14px">Code</div><textarea id="ld-code" readonly class="lcode"></textarea><div style="display:flex;gap:10px;margin-top:12px"><button class="tgpill" id="ld-copy" style="flex:1;justify-content:center">Copy code</button><button class="tgpill" id="ld-fav" style="flex:1;justify-content:center"></button></div><div style="margin-top:14px"><button class="tgbtn" id="ld-use">Use on my profile</button></div>'+(x.by===u.id?'<button class="tgbtn red" id="ld-del" style="margin-top:10px">Delete my layout</button>':'')+'<div class="tgfoot">You can also paste this code in Share a Layout to make your own version.</div>';
 $('#ld-pv',b).appendChild(previewBox(x.css));ensureThemeContrast($('#ld-pv',b));$('#ld-code',b).value=x.css;
 var fb=$('#ld-fav',b);function fl(){fb.innerHTML=(fav()?'♥ Favorited':'♡ Add to favorites')}fl();
 fb.onclick=function(){u.favLayouts=u.favLayouts||[];var i=u.favLayouts.indexOf(x.id);if(i>-1)u.favLayouts.splice(i,1);else u.favLayouts.push(x.id);persist();fl()};
 $('#ld-copy',b).onclick=function(){var t=$('#ld-code',b);t.select();try{navigator.clipboard.writeText(x.css).then(function(){toastx('Code copied')},function(){document.execCommand('copy');toastx('Code copied')})}catch(e){document.execCommand('copy');toastx('Code copied')}};
 $('#ld-use',b).onclick=function(){useLayout(x)};
 var dl=$('#ld-del',b);if(dl)dl.onclick=function(){u.layouts=(u.layouts||[]).filter(function(z){return z.id!==x.id});persist();toastx('Layout deleted');pop();if(after)after()}},null)}
function layoutCreate(after){push('Share a Layout',function(b){var u=cu();
 b.innerHTML='<div class="tgfield"><input id="lc-t" maxlength="40" placeholder="Layout name"></div><div class="tgfield"><input id="lc-g" maxlength="60" placeholder="Tags: dark, glass, neon"></div><div class="tgcap" style="margin-top:14px">CSS code</div><textarea id="lc-c" class="lcode" placeholder="body{background:#111;color:#fff}\n.section{border-radius:20px}\na{color:hotpink!important}"></textarea><div class="tgfoot" id="lc-n"></div><div style="display:flex;gap:10px;margin-top:8px"><button class="tgpill" id="lc-img" style="flex:1;justify-content:center">Insert image</button><button class="tgpill" id="lc-help" style="flex:1;justify-content:center">Selectors</button></div><input type="file" accept="image/*" id="lc-f" style="display:none"><div class="tgcap" style="margin-top:16px">Preview</div><div id="lc-pv"></div><div style="margin-top:16px"><button class="tgbtn" id="lc-use">Use on my profile</button></div><button class="tgbtn red" id="lc-pub" style="margin-top:10px">Publish to Layouts</button>';
 var q=function(i){return $('#'+i,b)},cur=u.layout&&u.layout.src&&u.layout.src.charAt(0)!=='b'?'':'';
 if(u.layout&&u.layout.css)q('lc-c').value=u.layout.css;var tm=0;
 function prev(){var p=q('lc-pv');p.innerHTML='';p.appendChild(previewBox(q('lc-c').value||'/* empty */'));ensureThemeContrast(p);q('lc-n').textContent=q('lc-c').value.length+' / 30000 characters'}
 q('lc-c').oninput=function(){clearTimeout(tm);tm=setTimeout(prev,300)};prev();
 q('lc-img').onclick=function(){q('lc-f').click()};
 q('lc-f').onchange=function(){var f=this.files[0];this.value='';if(!f)return;shrink(f,520,.55).then(function(d){var t=q('lc-c'),s=t.selectionStart||t.value.length;var ins="url('"+d+"')";t.value=t.value.slice(0,s)+ins+t.value.slice(s);prev();toastx('Image inserted ('+Math.round(d.length/1024)+' KB)')}).catch(function(){toastx('Could not read this image.')})};
 q('lc-help').onclick=function(){alert('Selectors you can style:\nbody — whole profile background and text\n.profile-info — top card (avatar, name)\n.section — every card\n.heading, h2, h3 — card titles\n.profile-pic img — avatar\n.cv — cover banner\na, button, input — links and controls\n:root{--x:..} — CSS variables\n\nImages must be data: URLs (use Insert image). External links are blocked for safety.')};
 function code(){var c=q('lc-c').value.trim();if(!c){toastx('Paste or write some CSS first.');return null}return c}
 q('lc-use').onclick=function(){var c=code();if(!c)return;useLayout({id:'',title:q('lc-t').value.trim()||'My layout',css:c})};
 q('lc-pub').onclick=function(){var c=code(),t=q('lc-t').value.trim();if(!c)return;if(!t){toastx('Give your layout a name.');return}u.layouts=u.layouts||[];if(u.layouts.length>=6){toastx('You can publish up to 6 layouts. Delete one first.');return}
  var L={id:u.id.slice(0,6)+Date.now().toString(36),title:t,tags:q('lc-g').value.split(',').map(function(s){return s.trim().toLowerCase().slice(0,16)}).filter(Boolean).slice(0,6),css:c.slice(0,30000),t:Date.now()};u.layouts.push(L);persist();toastx('Layout published');pop();if(after)after()}},null)}
var PSATTR=['data-profile-style','data-profile-font','data-profile-density'],psSaved=null,lpObserver=null;
function layoutOff(){if(lpObserver){lpObserver.disconnect();lpObserver=null}var st=$('#lay-css'),bg=$('#lay-bg'),h=document.documentElement;if(st)st.remove();if(bg)bg.remove();h.classList.remove('tg-lay');if(psSaved){PSATTR.forEach(function(a){if(psSaved[a]!=null)h.setAttribute(a,psSaved[a])});psSaved=null}}
function cssColorRgb(value){
 var v=String(value||'').trim(),m=v.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+))?\s*\)$/i);
 if(m)return {r:+m[1],g:+m[2],b:+m[3],a:m[4]==null?1:+m[4]};
 var h=v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);if(h){var x=h[1];if(x.length===3)x=x.split('').map(function(c){return c+c}).join('');return {r:parseInt(x.slice(0,2),16),g:parseInt(x.slice(2,4),16),b:parseInt(x.slice(4,6),16),a:1}}
 return null;
}
function colorLum(c){var a=[c.r,c.g,c.b].map(function(v){v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*a[0]+.7152*a[1]+.0722*a[2]}
function applyControlContrast(root){
 if(!root)return;root.querySelectorAll('button,.b,input[type="button"],input[type="submit"]').forEach(function(el){
  var cs=getComputedStyle(el),fg=cssColorRgb(cs.color),bg=cssColorRgb(cs.backgroundColor),image=cs.backgroundImage;
  if(image&&image!=='none'){var match=image.match(/(?:#(?:[0-9a-f]{3}|[0-9a-f]{6})|rgba?\([^)]*\))/i);if(match)bg=cssColorRgb(match[0])||bg}
  if(!bg||bg.a<.2){var par=el.parentElement;while(par&&par!==root){var ps=getComputedStyle(par),pc=cssColorRgb(ps.backgroundColor);if(pc&&pc.a>.5){bg=pc;break}par=par.parentElement}}
  if(!fg||!bg||bg.a<.2)return;
  var L1=colorLum(fg),L2=colorLum(bg),ratio=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
  if(ratio<4.5){var white=(1.05)/(L2+.05),black=(L2+.05)/.05;el.style.setProperty('color',white>=black?'#ffffff':'#111827','important')}
 });
}
function applyTextContrast(root){
 if(!root)return;root.querySelectorAll('h1,h2,h3,h4,p,small,label,span,a,strong,b,td,th,li,summary,footer,figcaption').forEach(function(el){
  if(!el.textContent||!el.textContent.trim())return;
  var cs=getComputedStyle(el),fg=cssColorRgb(cs.color),bg=cssColorRgb(cs.backgroundColor),image=cs.backgroundImage;
  if(image&&image!=='none'){var match=image.match(/(?:#(?:[0-9a-f]{3}|[0-9a-f]{6})|rgba?\([^)]*\))/i);if(match)bg=cssColorRgb(match[0])||bg}
  var par=el.parentElement;
  while((!bg||bg.a<.2)&&par&&par!==root.parentElement){var ps=getComputedStyle(par),pc=cssColorRgb(ps.backgroundColor),pi=ps.backgroundImage;if(pi&&pi!=='none'){var pm=pi.match(/(?:#(?:[0-9a-f]{3}|[0-9a-f]{6})|rgba?\([^)]*\))/i);if(pm)pc=cssColorRgb(pm[0])||pc}if(pc&&pc.a>.2){bg=pc;break}par=par.parentElement}
  if(!fg||!bg||bg.a<.2)return;
  var L1=colorLum(fg),L2=colorLum(bg),ratio=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
  if(ratio<4.5){var white=1.05/(L2+.05),black=(L2+.05)/.05;el.style.setProperty('color',white>=black?'#ffffff':'#111827','important')}
 });
}
function ensureThemeContrast(root){applyControlContrast(root);applyTextContrast(root)}
function applyLayoutPlaceholders(root,layout){
 if(!root||!layout)return;var title=String(layout.title||'your layout').replace(/[<>"']/g,'').slice(0,42);
 root.querySelectorAll('input:not([type=file]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=submit]):not([type=button]),textarea').forEach(function(el){
  var key=(el.name||el.id||'').toLowerCase(),copy='Add a short note inspired by “'+title+'”…';
  if(/wall|body/.test(key))copy='Write a post inspired by “'+title+'”…';
  else if(/css/.test(key))copy='Customize “'+title+'”…';
  else if(/title/.test(key))copy='A title that fits “'+title+'”';
  else if(/artist/.test(key))copy='Artist or performer for “'+title+'”';
  else if(/audio/.test(key))copy='HTTPS audio for “'+title+'”';
  else if(/cover/.test(key))copy='Cover art that matches “'+title+'”';
  else if(/gif/.test(key))copy='Direct GIF URL for “'+title+'”';
  else if(/search|q/.test(key))copy='Search entries in “'+title+'”';
  el.placeholder=copy;
 });
 ensureThemeContrast(root);
}
function layoutOnProfile(){var ct=$('#ct'),t=(window.R&&R.p==='prof')?U(R.a):null;
 if(!t||!t.layout||!t.layout.css||!ct){layoutOff();return}if($('#lay',ct))return;if(!ct.querySelector(':scope>.c'))return;
 var w=document.createElement('div');w.id='lay';w.className='profile general-about';w.dataset.layoutId=t.layout.src||t.layout.id||'custom';w.insertAdjacentHTML('afterbegin',NAVH);var mn=document.createElement('div');mn.className='lay-main';w.appendChild(mn);Array.prototype.slice.call(ct.children).forEach(function(c){if(!c.classList.contains('tg-back'))mn.appendChild(c)});w.insertAdjacentHTML('beforeend',FOOTH);ct.appendChild(w);
 decorate(w,mn);
 var bg=$('#lay-bg');if(!bg){bg=document.createElement('div');bg.id='lay-bg';document.body.appendChild(bg)}
 var st=$('#lay-css');if(!st){st=document.createElement('style');st.id='lay-css';document.head.appendChild(st)}
 st.textContent=scopeCss(layCss(t.layout),'#lay','#lay-bg');applyLayoutPlaceholders(w,t.layout);if(lpObserver)lpObserver.disconnect();lpObserver=new MutationObserver(function(){applyLayoutPlaceholders(w,t.layout)});lpObserver.observe(w,{childList:true,subtree:true});var h=document.documentElement;if(!psSaved){psSaved={};PSATTR.forEach(function(a){psSaved[a]=h.getAttribute(a);h.removeAttribute(a)})}h.classList.add('tg-lay')}

/* ---------- blogs ---------- */
var MOODS=['😌','😊','😍','🥹','😢','😡','😴','🤔','🎉','🔥'];
function ago(t){var s=Math.max(1,Math.round((Date.now()-t)/1000));if(s<60)return 'just now';if(s<3600)return Math.floor(s/60)+' min ago';if(s<86400)return Math.floor(s/3600)+' h ago';if(s<604800)return Math.floor(s/86400)+' d ago';return new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
var ABTG_BLOGS = window.ABTGBlogsFactory ? window.ABTGBlogsFactory({
  $: $, E: E, I: I, avr: avr, nameHtml: nameHtml,
  streakOf: streakOf, getState: function(){return window.S;},
  currentUser: function(){return cu();}, push: push, closeAll: closeAll,
  persist: persist, toast: toastx, segment: seg,
  action: function(){return window.A.apply(window, arguments);},
  route: function(){return window.R||{};}, render: function(){return window.render();},
  getTG: function(){return window.TG||{};}
}) : null;
if (ABTG_BLOGS) P.tgblogs = ABTG_BLOGS.page;
var ABTG_PROFILE = window.ABTGProfileFactory ? window.ABTGProfileFactory({
  $: $, E: E, U: U, av: av, cu: cu, ago: ago, push: push, persist: persist, toast: toastx,
  route: function(){return window.R||{};}, blogs: function(){return ABTG_BLOGS;}
}) : null;
/* ---------- discover ---------- */
var kmode='all',kq='';
function isOnline(a){try{return /online/i.test(String(pres(a)).replace(/<[^>]+>/g,''))&&!/offline|ago/i.test(String(pres(a)).replace(/<[^>]+>/g,''))}catch(e){return false}}
function discoverList(q,mode){
 var u=cu(),bl=u.blocked||[];q=(q||'').trim().toLowerCase();
 var l=(S.users||[]).filter(function(a){var name=String(a.name||'Member').toLowerCase(),username=String(a.tgUsername||a.username||'').toLowerCase();return a.id!==u.id&&a.state==='ok'&&bl.indexOf(a.id)<0&&(!q||name.indexOf(q)>-1||username.indexOf(q)>-1)});
 if(mode==='online')l=l.filter(isOnline);
 l.sort(mode==='new'?function(a,b){return (b.joined||0)-(a.joined||0)}:function(a,b){return String(a.name||'Member').localeCompare(String(b.name||'Member'))});
 if(mode==='new')l=l.slice(0,30);
 if(!l.length)return '<div class="tgempty"><div class="big">'+I('contacts',38)+'</div><h3>'+(mode==='online'?'Nobody online':'No people found')+'</h3><p>'+(mode==='online'?'Check back in a little while.':'Try another name.')+'</p></div>';
 return '<div class="tgdisc">'+l.map(function(a){
   var online=isOnline(a),label=online?'Online':mode==='new'?'Recently joined':(a.status?'Has a status':'Member');
   return '<div class="tgdc" onclick="A(\'go\',\'prof\',\''+a.id+'\')">'+avr(a,64)+'<div class="tgdc-copy"><b>'+nameHtml(a)+'</b><small>'+E(handle(a)||(a.school||''))+'</small><span class="tgdc-status">'+label+'</span></div>'+(online?'<i class="tgon" aria-label="Online"></i>':'')+'</div>';
 }).join('')+'</div>';
}
function kmodesHtml(){return [['all','All members'],['contacts','Friends'],['new','Recently joined'],['online','Online']].map(function(x){return '<button type="button" class="chip'+(kmode===x[0]?' on':'')+'" onclick="TG.km(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')}

/* ---------- passcode lock (local, PBKDF2) ---------- */
var LK=(function(){try{return JSON.parse(localStorage.getItem('tg-lock')||'null')}catch(e){return null}})(),hiddenAt=0,lockEl=null;
function b64(buf){var a=new Uint8Array(buf),s='';for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s)}
function unb64(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function pbk(pin,salt){return crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']).then(function(k){return crypto.subtle.deriveBits({name:'PBKDF2',salt:salt,iterations:200000,hash:'SHA-256'},k,256)}).then(b64)}
function lockSave(){try{if(LK)localStorage.setItem('tg-lock',JSON.stringify(LK));else localStorage.removeItem('tg-lock')}catch(e){}}
function sameHash(a,b){if(a.length!==b.length)return false;var d=0;for(var i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
function pinPad(title,sub,cb,opts){opts=opts||{};var el=document.createElement('div');el.className='tgl';var pin='';
 el.innerHTML='<div class="tgl-in"><div class="tgl-ic">'+I('lock',30)+'</div><h2>'+E(title)+'</h2><p id="tgl-s">'+E(sub||'')+'</p><div class="tgl-dots"><i></i><i></i><i></i><i></i></div><div class="tgl-pad">'+[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(function(k){return k===''?'<span></span>':'<button type="button" data-k="'+k+'">'+k+'</button>'}).join('')+'</div>'+(opts.cancel?'<button type="button" class="tgl-x">Cancel</button>':'')+'</div>';
 document.body.appendChild(el);var ds=el.querySelectorAll('.tgl-dots i');
 function paint(){ds.forEach(function(d,i){d.classList.toggle('on',i<pin.length)})}
 var ctl={shake:function(msg){el.classList.remove('bad');void el.offsetWidth;el.classList.add('bad');pin='';paint();if(msg)$('#tgl-s',el).textContent=msg},close:function(){el.remove()},msg:function(m){$('#tgl-s',el).textContent=m},reset:function(){pin='';paint()}};
 el.querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){var k=b.dataset.k;if(k==='⌫')pin=pin.slice(0,-1);else if(pin.length<4)pin+=k;paint();if(pin.length===4){var p=pin;setTimeout(function(){cb(p,ctl)},120)}}});
 var x=$('.tgl-x',el);if(x)x.onclick=function(){el.remove();if(opts.cancel)opts.cancel()};
 el.tabIndex=-1;return ctl}
function doLock(){if(!LK||lockEl||!me_())return;
 var wait=function(){return Math.max(0,Math.ceil(((LK.until||0)-Date.now())/1000))};
 var ctl=pinPad('Enter Passcode',wait()?'Try again in '+wait()+' s':'Apple Book is locked',function(pin,c){if(wait()){c.shake('Try again in '+wait()+' s');return}
  pbk(pin,unb64(LK.s)).then(function(h){if(sameHash(h,LK.h)){LK.f=0;LK.until=0;lockSave();lockEl=null;c.close()}else{LK.f=(LK.f||0)+1;if(LK.f>=5){LK.until=Date.now()+Math.min(3600,30*Math.pow(2,LK.f-5))*1000}lockSave();c.shake(LK.f>=5?'Too many attempts. Try again in '+wait()+' s':'Wrong passcode')}})});
 lockEl=ctl}
function setPasscode(done){pinPad('New Passcode','Enter a 4-digit passcode',function(p1,c1){c1.close();pinPad('Repeat Passcode','Enter it once more',function(p2,c2){if(p1!==p2){c2.shake('Passcodes do not match');return}var salt=crypto.getRandomValues(new Uint8Array(16));pbk(p1,salt).then(function(h){LK={s:b64(salt),h:h,m:LK&&LK.m!=null?LK.m:1,f:0,until:0};lockSave();c2.close();toastx('Passcode turned on');if(done)done()})},{cancel:done})},{cancel:done})}
function verifyPasscode(ok){pinPad('Enter Passcode','Confirm it is you',function(pin,c){pbk(pin,unb64(LK.s)).then(function(h){if(sameHash(h,LK.h)){c.close();ok()}else c.shake('Wrong passcode')})},{cancel:function(){}})}
function passcodePanel(){push('Passcode Lock',function(b){function draw(){var on=!!LK;
 b.innerHTML='<div style="text-align:center;padding:24px 8px 6px"><div style="width:92px;height:92px;margin:0 auto 14px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,var(--ab-accent),var(--ab-accent-2));color:#fff">'+I('lock',44)+'</div><h2 style="margin:0 0 8px;color:var(--tgt);font-size:22px">'+(on?'Passcode is on':'Protect your chats')+'</h2><p style="color:var(--tgm);line-height:1.5;font-size:14.5px;margin:0">When a passcode is set, Apple Book asks for it every time you open the app, so nobody can read your messages on this device.</p></div>'
 +(on?'<div class="tgcap" style="margin-top:20px;text-transform:uppercase;letter-spacing:.06em">Auto-lock</div><div class="lchips" id="pc-m"></div><div class="tgg"><div class="tgrow" id="pc-now"><span class="ico" style="background:linear-gradient(145deg,#5fd37a,#2e9a4c)">'+I('lock',20)+'</span><span style="flex:1;font-size:16px">Lock now</span></div><div class="tgrow" id="pc-ch"><span class="ico" style="background:linear-gradient(145deg,var(--ab-accent),var(--ab-accent-2))">'+I('key',20)+'</span><span style="flex:1;font-size:16px">Change passcode</span></div></div><button class="tgbtn red" id="pc-off" style="margin-top:16px">Turn passcode off</button>':'<div style="margin-top:22px"><button class="tgbtn" id="pc-on">Turn passcode on</button></div>')
 +'<div class="tgfoot">The passcode is stored only on this device as a salted hash (PBKDF2, 200,000 rounds). If you forget it, sign out and sign in again to reset it.</div>';
 var q=function(i){return $('#'+i,b)};
 if(on){var ms=[[0,'Immediately'],[1,'1 min'],[5,'5 min'],[60,'1 hour']];q('pc-m').innerHTML=ms.map(function(m){return '<button type="button" class="chip'+(LK.m===m[0]?' on':'')+'" data-m="'+m[0]+'">'+m[1]+'</button>'}).join('');q('pc-m').querySelectorAll('.chip').forEach(function(c){c.onclick=function(){LK.m=+c.dataset.m;lockSave();draw()}});
  q('pc-now').onclick=function(){doLock()};q('pc-ch').onclick=function(){verifyPasscode(function(){setPasscode(draw)})};q('pc-off').onclick=function(){verifyPasscode(function(){LK=null;lockSave();toastx('Passcode turned off');draw()})}}else q('pc-on').onclick=function(){setPasscode(draw)}}
 draw()})}
document.addEventListener('visibilitychange',function(){if(document.hidden){hiddenAt=Date.now();return}if(LK&&me_()&&(LK.m===0||Date.now()-hiddenAt>=(LK.m||0)*60000))doLock()});

/* ---------- public API ---------- */
window.TG={tab:function(n){var t=TABS.filter(function(x){return x[0]===n})[0];if(!t)return;if(window.R&&R.p===t[1]&&!stack.length){window.scrollTo({top:0,behavior:'smooth'});return}hist=[];dir='tab';closeAll();window.R={p:t[1]};render()},
 back:function(){var h=hist.pop();dir='back';if(!me_()){window.R={p:'login'};render();return}if(h){window.R={p:h.p,a:h.a};render()}else{window.R={p:'tgchats'};render()}},
 edit:editPanel,layouts:layoutsPanel,my:myPanel,saved:savedPanel,privacy:privacyPanel,blocked:blockedPanel,two:twoPanel,data:dataPanel,usage:usagePanel,power:powerPanel,profileLayoutCss:layCss,scopeLayoutCss:function(css,selector,bg){return scopeCss(css,selector,bg)},layoutPlaceholders:applyLayoutPlaceholders,ensureControlContrast:ensureThemeContrast,
 fc:function(v){var e=$('#tg-cl');if(e)e.innerHTML=chatList(v)},fk:function(v){kq=v;var e=$('#tg-kl');if(e)e.innerHTML=kmode==='contacts'?contactList(v):discoverList(v,kmode)},km:function(m){kmode=m;var c=$('#tg-km');if(c)c.innerHTML=kmodesHtml();var e=$('#tg-kl');if(e)e.innerHTML=m==='contacts'?contactList(kq):discoverList(kq,m)},sections:function(){if(ABTG_PROFILE)ABTG_PROFILE.sectionsPanel()},passcode:passcodePanel,blogNew:function(){if(ABTG_BLOGS)ABTG_BLOGS.blogNew()},blogPrompt:function(){if(ABTG_BLOGS)ABTG_BLOGS.blogPrompt()},bl:function(m){if(ABTG_BLOGS)ABTG_BLOGS.setMode(m)}};

/* ---------- shell ---------- */
function activeTab(){var p=(window.R&&R.p)||'';if(p==='tgcalls')return 1;if(p==='tgcontacts'||p==='friends'||p==='search'||(p==='prof'&&R.a!==me))return 0;if(p==='tgchats'||p==='msgs'||p==='groups'||p==='channels')return 2;if(p==='chronicleHome'||p==='chronicleBulletins')return 3;if(p==='tgblogs')return 4;return 5}
var STK_C={contacts:['var(--ab-accent)','var(--ab-accent-2)'],calls:['var(--ab-accent)','var(--ab-accent-2)'],chats:['var(--ab-accent)','var(--ab-accent-2)'],chronicle:['var(--ab-accent)','var(--ab-accent-2)'],blogs:['var(--ab-accent)','var(--ab-accent-2)'],settings:['var(--ab-accent)','var(--ab-accent-2)']};
function barHtml(){return '<div class="tg-thumb"></div>'+TABS.map(function(t,i){var c=STK_C[t[0]];return '<button class="tg-tab" data-i="'+i+'" onclick="TG.tab(\''+t[0]+'\')" aria-label="'+t[2]+'"><span class="stk" style="--c1:'+c[0]+';--c2:'+c[1]+'">'+I(t[0],23)+'</span><span class="lb">'+t[2]+'</span></button>'}).join('')}
function ensureBar(){var b=$('#tg-bar');if(!b){b=document.createElement('nav');b.id='tg-bar';b.className='tg-bar';b.innerHTML=barHtml();document.body.appendChild(b)}return b}
function post(){var u=me_(),on=!!u,h=document.documentElement.classList;h.toggle('tg-on',on);h.toggle('tg-guest',!on);h.toggle('tg-auth',!on&&(R.p==='login'||R.p==='reg'));var bar=ensureBar();
 if(!on){bar.classList.add('hide');var gc=$('#ct');if(gc&&R.p!=='login'&&!$('.tg-back',gc)){var gb=document.createElement('div');gb.className='tg-back';gb.innerHTML='<button type="button">'+I('back',20)+'Back</button>';$('button',gb).onclick=function(){window.R={p:'login'};render()};gc.insertBefore(gb,gc.firstChild)}return}
 var p=R.p,open=(p==='msgs'&&R.a);bar.classList.toggle('hide',!!open);var idx=activeTab();
 $('.tg-thumb',bar).style.transform='translateX('+(idx*100)+'%)';bar.querySelectorAll('.tg-tab').forEach(function(t,i){t.classList.toggle('on',i===idx);var o=t.querySelector('.tg-badge,.tg-dot');if(o)o.remove()});
 try{var c=unread(),tabs=bar.querySelectorAll('.tg-tab');if(c.m){var bd=document.createElement('span');bd.className='tg-badge';bd.textContent=c.m>99?'99+':c.m;tabs[2].appendChild(bd)}if(c.n||c.r){var dt=document.createElement('span');dt.className='tg-dot';tabs[4].appendChild(dt)}}catch(e){}
 var ct=$('#ct');if(!/^tg/.test(p)&&p!=='chronicleHome'&&p!=='chronicleBulletins'&&ct&&!$('.tg-back',ct)){var bk=document.createElement('div');bk.className='tg-back';bk.innerHTML='<button type="button">'+I('back',20)+'Back</button>';$('button',bk).onclick=TG.back;ct.insertBefore(bk,ct.firstChild)}
 if(p==='prof'){var t=U(R.a);if(t&&t.profColor&&t.profColor.length){var cv=$('.cv');if(cv)cv.style.setProperty('background',swBg(t.profColor),'important')}}
 var chat=(p==='msgs'&&R.a);if(ct)ct.classList.toggle('tg-chat',!!chat);if(chat&&ct){var bkb=$('.tg-back',ct);if(bkb)bkb.remove();var ha=$('.ph a',ct);if(ha)ha.innerHTML=I('back',22);var phd=$('.ph>div',ct);if(phd&&!$('.tgpres',phd)){try{var pa=U(R.a),px=String(pres(pa)).replace(/<[^>]+>/g,'').trim();var ps=document.createElement('span');ps.className='tgpres'+(/online/i.test(px)&&!/offline|ago/i.test(px)?'':' off');ps.textContent=px;phd.insertBefore(ps,phd.children[1]||null)}catch(e){}}
 var mb=$('#mb',ct);if(mb&&!mb.querySelector('.bm')&&!mb.querySelector('.tgchat-empty')){var ea=U(R.a);mb.insertAdjacentHTML('beforeend','<div class="tgchat-empty"><div class="w">👋</div><h3>Say hello'+(ea?' to '+E(ea.name.split(' ')[0]):'')+'</h3><p>Your messages will appear here.</p></div>')}
 if(mb){mb.dataset.abChatId=String(R.a);var dn=$('.tgdown',ct);if(!dn){dn=document.createElement('button');dn.className='tgdown';dn.setAttribute('aria-label','Scroll to latest');dn.innerHTML=I('chev',20);ct.appendChild(dn)}dn.onclick=function(){mb.scrollTo({top:mb.scrollHeight,behavior:'smooth'})};mb.onscroll=function(){var gap=mb.scrollHeight-mb.scrollTop-mb.clientHeight;dn.classList.toggle('on',gap>240);rememberChatScroll(R.a,mb)};var pv=null;Array.prototype.forEach.call(mb.children,function(m){if(!m.classList.contains('bm')){pv=null;return}var side=m.classList.contains('me')?'me':'th';if(pv&&pv.side===side){m.classList.add('cont');pv.el.classList.add('nxt')}pv={el:m,side:side}})}}
 if(p==='tgblogs'){var bl=$('#tg-bl');if(bl&&ABTG_BLOGS)ABTG_BLOGS.bindBlogCards(bl,ABTG_BLOGS.getMode())}
 if(ABTG_PROFILE)ABTG_PROFILE.profileExtras();layoutOnProfile();var ab=$('#abx-personalization');if(ab)ab.remove();
 var routeKey=String(p)+'|'+(p==='msgs'?String(R.a||''):'');if(ct&&routeKey!==lastPostRouteKey){ct.classList.remove('tg-a-tab','tg-a-push','tg-a-back');void ct.offsetWidth;ct.classList.add(dir==='push'?'tg-a-push':dir==='back'?'tg-a-back':'tg-a-tab');lastPostRouteKey=routeKey}else if(ct){ct.classList.remove('tg-a-tab','tg-a-push','tg-a-back')}
 dir='tab';applyMedia(ct)}

function install(){css();applyPower();
 var nm0=window.nm;if(typeof nm0==='function')window.nm=function(u){var h=nm0.apply(this,arguments);if(u&&u.nameColor&&u.nameColor.length&&h.indexOf('<a ')===0)h=h.replace('<a ','<a style="'+nameCss(u.nameColor)+'" ');return h};
 var A0=window.A;window.A=function(a,x,y){if(a==='login'){var now=Date.now(),la=[];try{la=JSON.parse(sessionStorage.getItem('tg-la')||'[]').filter(function(z){return now-z<60000})}catch(e){}if(la.length>=6){var em=$('#m');if(em)em.textContent='Too many attempts. Please wait a minute.';return}la.push(now);try{sessionStorage.setItem('tg-la',JSON.stringify(la))}catch(e){}}if(a==='go'){var m=x;if(x==='home'||x==='chats'||(x==='msgs'&&!y))m='tgchats';else if(x==='set')m='tgset';else if(x==='calls')m='tgcalls';x=m;if(window.R&&R.p&&R.p!==x){hist.push({p:R.p,a:R.a});if(hist.length>20)hist.shift()}dir='push';closeAll()}return A0.call(this,a,x,y)};
 var r0=window.render;window.render=function(){
  var oldMb=$('#mb'),oldId=oldMb&&(oldMb.dataset.abChatId||lastRenderedChatId);if(oldMb&&oldId)rememberChatScroll(oldId,oldMb);
  var u=me_();if(u&&window.R){var p=R.p;if(p==='home'||p==='chats'||(p==='msgs'&&!R.a))window.R={p:'tgchats'};else if(p==='set')window.R={p:'tgset'};else if(p==='calls')window.R={p:'tgcalls'}}
  var nextChatId=(window.R&&R.p==='msgs'&&R.a)?String(R.a):'';
  var savedPosition=nextChatId?chatScrollPositions.get(nextChatId):null;
  var out=r0.apply(this,arguments);try{post()}catch(e){console.error('tg post',e)}
  if(nextChatId){lastRenderedChatId=nextChatId;requestAnimationFrame(function(){requestAnimationFrame(function(){var live=$('#mb');if(!live||!window.R||R.p!=='msgs'||String(R.a||'')!==nextChatId)return;live.dataset.abChatId=nextChatId;var state=savedPosition;if(state){if(state.atBottom)live.scrollTop=live.scrollHeight;else live.scrollTop=Math.max(0,Math.min(state.top,live.scrollHeight-live.clientHeight))}else{live.scrollTop=live.scrollHeight}rememberChatScroll(nextChatId,live);});});}
  else lastRenderedChatId='';
  return out};
 try{if(me_()){var p=R.p;if(p==='home'||p==='chats'||p==='msgs'&&!R.a)window.R={p:'tgchats'}}render()}catch(e){console.error(e)}
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&stack.length)pop()});if(LK&&me_())doLock()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(install,0)});else setTimeout(install,0);
})();
