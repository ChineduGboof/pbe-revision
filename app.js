(function(){
'use strict';
var KEY='pbe27-mark1-3-1pet3-5-progress-v1';
var Q=[], BYID={}, S=null, revealed=false, canSave=true, advTimer=null;
var $=function(id){return document.getElementById(id)};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

function defaults(){return {v:1,marks:{},book:'all',chapter:'all',mode:'all',shuffle:false,order:[],pos:0,seen:false}}
function load(){
  try{var raw=localStorage.getItem(KEY); if(!raw) return null; var o=JSON.parse(raw); if(!o||o.v!==1||typeof o.marks!=='object') return null; return Object.assign(defaults(),o);}catch(e){return null}
}
function save(){
  try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){canSave=false;$('saveWarn').hidden=false}
}
function chKey(q){return q.book+' '+q.chapter}

/* ---------- session building ---------- */
function matches(q){
  if(S.book!=='all'&&q.book!==S.book) return false;
  if(S.chapter!=='all'&&chKey(q)!==S.chapter) return false;
  var m=S.marks[q.id];
  if(S.mode==='failed'&&m!=='f') return false;
  if(S.mode==='omitted'&&m) return false;
  if(S.mode==='review'&&m==='p') return false;
  return true;
}
function shuffled(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function buildSession(){
  var ids=Q.filter(matches).map(function(q){return q.id});
  S.order=S.shuffle?shuffled(ids):ids; S.pos=0; revealed=false; save(); render();
}
function validOrder(){
  if(!Array.isArray(S.order)) return false;
  for(var i=0;i<S.order.length;i++) if(!BYID[S.order[i]]) return false;
  return true;
}

/* ---------- filters UI ---------- */
function fillSelect(sel,opts,val){
  sel.innerHTML=''; opts.forEach(function(o){var e=document.createElement('option');e.value=o[0];e.textContent=o[1];sel.appendChild(e)}); sel.value=val;
}
function chapterList(){
  var seen={},out=[];
  Q.forEach(function(q){ if(S.book!=='all'&&q.book!==S.book) return; var k=chKey(q); if(!seen[k]){seen[k]=1;out.push([k,k])} });
  return out;
}
var MODEHELP={all:'Every question in your chosen chapters.',failed:'Only questions you marked Failed.',omitted:'Questions you skipped or have not marked yet.',review:'Failed and omitted questions together. Everything not yet Passed.'};
function modeCounts(){
  var c={all:0,failed:0,omitted:0,review:0};
  Q.forEach(function(q){
    if(S.book!=='all'&&q.book!==S.book) return; if(S.chapter!=='all'&&chKey(q)!==S.chapter) return;
    var m=S.marks[q.id]; c.all++; if(m==='f')c.failed++; if(!m)c.omitted++; if(m!=='p')c.review++;
  });
  return c;
}
function renderFilters(){
  var books=[]; Q.forEach(function(q){if(books.indexOf(q.book)<0)books.push(q.book)});
  fillSelect($('selBook'),[['all','All books']].concat(books.map(function(b){return [b,b]})),S.book);
  fillSelect($('selChapter'),[['all','All chapters']].concat(chapterList()),S.chapter);
  var mc=modeCounts(), sm=$('selMode');
  [['all','All questions'],['failed','Failed questions'],['omitted','Omitted questions'],['review','All to review']].forEach(function(o,i){sm.options[i].textContent=o[1]+' ('+mc[o[0]]+')'});
  sm.value=S.mode; $('modeHelp').textContent=MODEHELP[S.mode];
  $('btnShuffle').setAttribute('aria-pressed',String(S.shuffle));
  $('btnShuffle').textContent=S.shuffle?'🔀 Shuffled':'🔀 Shuffle';
  $('btnReshuffle').hidden=!S.shuffle;
}

/* ---------- card ---------- */
function render(){
  if(advTimer){clearTimeout(advTimer);advTimer=null}
  renderFilters();
  var n=S.order.length, empty=$('empty');
  if(!n){
    $('cardWrap').hidden=true; empty.hidden=false; $('counter').textContent='No questions'; $('refChip').textContent=''; $('barFill').style.width='0';
    var msg='There are no questions for this choice.';
    if(S.mode==='failed') msg='🎉 You have no failed questions here. Nothing to practise!';
    if(S.mode==='omitted') msg='You have no omitted questions here. Every question has been marked!';
    if(S.mode==='review') msg='🎉 Nothing left to review here: every question is marked Passed.';
    empty.innerHTML='<p>'+msg+'</p><button class="btn primary" id="btnAll">Show all questions</button>';
    $('btnAll').onclick=function(){S.mode='all';buildSession()};
    return;
  }
  empty.hidden=true; $('cardWrap').hidden=false;
  if(S.pos<0)S.pos=0; if(S.pos>=n)S.pos=n-1;
  var q=BYID[S.order[S.pos]], m=S.marks[q.id];
  $('counter').textContent='Question '+(S.pos+1)+' of '+n;
  $('refChip').textContent=q.ref;
  var done=0; S.order.forEach(function(id){if(S.marks[id])done++});
  $('barFill').style.width=(done/n*100)+'%';
  $('qText').textContent=q.question;
  $('aText').textContent=q.answer;
  $('qSmall').textContent=q.question;
  $('srcText').textContent='Source: PBE 2027 practice test, set '+q.source.setNumber+' of '+q.source.setOf+', question '+q.source.questionNumber;
  var b=$('markBadge');
  if(m){b.hidden=false;b.className='badge '+m;b.textContent='You marked this: '+(m==='p'?'Passed ✓':'Failed ✗')}else b.hidden=true;
  setFlip(revealed);
  document.querySelectorAll('.mark').forEach(function(btn){
    var k=btn.dataset.mark; btn.classList.toggle('on',(k==='p'&&m==='p')||(k==='f'&&m==='f')||(k==='n'&&!m&&S.seenMark===q.id));
  });
  $('btnPrev').disabled=S.pos===0;
  $('btnNext').textContent=(S.pos===n-1)?'Finish ✓':'Next →';
}
function setFlip(on){
  revealed=on;
  $('card').classList.toggle('flipped',on);
  $('faceFront').setAttribute('aria-hidden',on?'true':'false');
  $('faceBack').setAttribute('aria-hidden',on?'false':'true');
  $('marks').hidden=!on;
  $('card').setAttribute('aria-label',on?'Answer shown. Press to see the question.':'Question shown. Press to see the answer.');
}
function flip(){ if(!S.order.length) return; setFlip(!revealed); }
function go(d){
  var n=S.order.length; if(!n) return;
  if(advTimer){clearTimeout(advTimer);advTimer=null}
  if(d>0&&S.pos===n-1){ showReport(); return }
  S.pos=Math.max(0,Math.min(n-1,S.pos+d)); S.seenMark=null; revealed=false; save(); render();
}
function mark(k){
  var q=BYID[S.order[S.pos]]; if(!q) return;
  if(k==='n') delete S.marks[q.id]; else S.marks[q.id]=k;
  S.seenMark=(k==='n')?q.id:null;
  save(); render();
  var last=S.pos===S.order.length-1;
  if(!last){ advTimer=setTimeout(function(){go(1)},450); }
}

/* ---------- report ---------- */
function pct(p,f){var a=p+f; return a?Math.round(p/a*100):null}
function pillFor(p){ if(p===null) return '<span class="pill none">–</span>'; var c=p>=80?'good':p>=60?'mid':'weak'; return '<span class="pill '+c+'">'+p+'%</span>'}
function showReport(){
  var ids=S.order, P=0,F=0, by={}, order=[];
  ids.forEach(function(id){
    var q=BYID[id], k=chKey(q); if(!by[k]){by[k]={p:0,f:0,n:0,t:0,blocks:{}};order.push(k)}
    var c=by[k]; c.t++; var m=S.marks[id];
    var bk=q.book+' '+q.chapter+':'+(Math.floor((q.verse-1)/5)*5+1)+'–'+(Math.floor((q.verse-1)/5)*5+5);
    var b=c.blocks[bk]||(c.blocks[bk]={p:0,f:0}); 
    if(m==='p'){P++;c.p++;b.p++} else if(m==='f'){F++;c.f++;b.f++} else c.n++;
  });
  var total=ids.length, N=total-P-F, overall=pct(P,F);
  var h='<div class="rep">';
  if(!total){h+='<p>No questions in this session yet.</p></div>';$('reportBody').innerHTML=h;openDlg('dlgReport');return}
  var gp=0,gf=0; Q.forEach(function(q){var m=S.marks[q.id]; if(m==='p')gp++; else if(m==='f')gf++});
  h+='<p class="small">Based on the '+total+' question'+(total===1?'':'s')+' in your current session.</p>';
  h+='<div class="note">Whole collection (all '+Q.length+' questions): '+gp+' passed, '+gf+' failed, '+(Q.length-gp-gf)+' omitted.</div>';
  h+='<h3>Overall performance</h3><div class="stats">'
   +'<div class="stat"><b>'+(P+F)+'</b><span>Attempted</span></div>'
   +'<div class="stat p"><b>'+P+'</b><span>Passed</span></div>'
   +'<div class="stat f"><b>'+F+'</b><span>Failed</span></div>'
   +'<div class="stat"><b>'+N+'</b><span>Not attempted</span></div>'
   +'<div class="stat"><b>'+(overall===null?'–':overall+'%')+'</b><span>Passed of attempted</span></div></div>';
  h+='<h3>Performance by chapter</h3><table><thead><tr><th>Chapter</th><th>Passed</th><th>Failed</th><th>Not attempted</th><th>Performance</th></tr></thead><tbody>';
  order.forEach(function(k){var c=by[k];h+='<tr><td>'+esc(k)+'</td><td>'+c.p+'</td><td>'+c.f+'</td><td>'+c.n+'</td><td>'+pillFor(pct(c.p,c.f))+'</td></tr>'});
  h+='</tbody></table><p class="small">Performance = passed ÷ (passed + failed). Questions you have not attempted are not counted against you.</p>';
  // weak areas
  var weakCh=[],fewCh=[],weakBl=[];
  order.forEach(function(k){var c=by[k],a=c.p+c.f,p=pct(c.p,c.f);
    if(a>=5&&p<70) weakCh.push({k:k,p:p,f:c.f,a:a}); else if(a<5&&c.t>0&&c.n>0) fewCh.push({k:k,a:a,t:c.t});
    Object.keys(c.blocks).forEach(function(bk){var b=c.blocks[bk],ba=b.p+b.f; if(b.f>=2&&b.f/ba>=0.5) weakBl.push({k:bk,f:b.f,a:ba})});
  });
  weakCh.sort(function(a,b){return a.p-b.p}); weakBl.sort(function(a,b){return b.f-a.f});
  h+='<h3>Weak areas</h3>';
  if(P+F<5) h+='<div class="note">Try at least 5 questions to see where you need more practice.</div>';
  else if(!weakCh.length&&!weakBl.length) h+='<div class="note">🎉 No weak areas so far. Keep it up!</div>';
  if(weakCh.length){h+='<div class="note"><b>Chapters to practise:</b><ul>'+weakCh.map(function(w){return '<li>'+esc(w.k)+' – '+w.p+'% passed ('+w.f+' failed out of '+w.a+' attempted)</li>'}).join('')+'</ul></div>'}
  if(weakBl.length){h+='<div class="note"><b>Passages with several failed questions:</b><ul>'+weakBl.slice(0,6).map(function(w){return '<li>'+esc(w.k)+' – failed '+w.f+' of '+w.a+'</li>'}).join('')+'</ul></div>'}
  if(fewCh.length){h+='<div class="note"><b>Not enough attempts yet to judge</b> (not counted as weak): '+fewCh.map(function(w){return esc(w.k)+' ('+w.a+' of '+w.t+' attempted)'}).join('; ')+'.</div>'}
  // failed list
  var failed=ids.filter(function(id){return S.marks[id]==='f'});
  var allF=0,allO=0; Q.forEach(function(q){var m=S.marks[q.id]; if(m==='f')allF++; if(!m)allO++});
  h+='<h3>Questions to review ('+failed.length+')</h3>';
  if(!failed.length) h+='<p>No failed questions. 👏</p>';
  else{h+='<p class="small">Tap a question to go back to it and see the answer.</p><ul class="review">'+failed.map(function(id){var q=BYID[id];return '<li><button data-open="'+esc(id)+'"><span class="r">'+esc(q.ref)+'</span>'+esc(q.question)+'</button></li>'}).join('')+'</ul>'}
  h+='<div class="rep-actions">';
  h+='<h3 style="width:100%;margin:0">Keep revising</h3>';
  h+='<button class="btn primary" data-mode="failed"'+(allF?'':' disabled')+'>Failed questions ('+allF+')</button>';
  h+='<button class="btn primary" data-mode="omitted"'+(allO?'':' disabled')+'>Omitted questions ('+allO+')</button>';
  h+='<button class="btn primary" data-mode="review"'+((allF+allO)?'':' disabled')+'>All to review ('+(allF+allO)+')</button>';
  h+='<button class="btn" data-mode="all">All questions ('+Q.length+')</button>';
  h+='<button class="btn" id="repBack">Back to questions</button></div></div>';
  $('reportBody').innerHTML=h;
  openDlg('dlgReport');
  $('reportBody').querySelectorAll('[data-open]').forEach(function(b){b.onclick=function(){openQuestion(b.dataset.open)}});
  document.querySelectorAll('[data-mode]').forEach(function(b){b.onclick=function(){closeDlg('dlgReport');S.mode=b.dataset.mode;S.book='all';S.chapter='all';buildSession()}});
  $('repBack').onclick=function(){closeDlg('dlgReport')};
}
function openQuestion(id){
  var i=S.order.indexOf(id);
  if(i<0){S.book='all';S.chapter='all';S.mode='all';S.order=Q.map(function(q){return q.id});i=S.order.indexOf(id)}
  S.pos=i; S.seenMark=null; closeDlg('dlgReport'); save(); revealed=true; render();
}

/* ---------- dialogs ---------- */
function openDlg(id){var d=$(id); if(!d.open){ if(d.showModal) d.showModal(); else d.setAttribute('open','')}}
function closeDlg(id){var d=$(id); if(d.open){ if(d.close) d.close(); else d.removeAttribute('open')}}
function anyDlgOpen(){return document.querySelectorAll('dialog[open]').length>0}
function resetAll(){
  var seen=true; S=defaults(); S.seen=seen; S.seenMark=null; revealed=false;
  try{localStorage.removeItem(KEY)}catch(e){}
  buildSession();
}
function describe(){
  var p=0,f=0; Object.keys(S.marks).forEach(function(k){if(S.marks[k]==='p')p++; else if(S.marks[k]==='f')f++});
  var where=(S.book==='all'?'all books':S.book)+(S.chapter!=='all'?' – '+S.chapter:'');
  var t='You have marked '+(p+f)+' question'+((p+f)===1?'':'s')+' ('+p+' passed, '+f+' failed). ';
  if(S.order.length) t+='You were on question '+(S.pos+1)+' of '+S.order.length+' ('+where+(S.mode==='failed'?', failed questions':S.mode==='omitted'?', omitted questions':S.mode==='review'?', all to review':'')+(S.shuffle?', shuffled':'')+').';
  return t;
}

/* ---------- init ---------- */
function init(data){
  Q=data.questions; Q.forEach(function(q){BYID[q.id]=q});
  var saved=load(), fresh=!saved;
  S=saved||defaults();
  if(S.mode==='unattempted') S.mode='omitted';
  if(['all','failed','omitted','review'].indexOf(S.mode)<0) S.mode='all';
  Object.keys(S.marks).forEach(function(k){if(!BYID[k]||(S.marks[k]!=='p'&&S.marks[k]!=='f'))delete S.marks[k]});
  var chOK=S.chapter==='all'||Q.some(function(q){return chKey(q)===S.chapter});
  if(!chOK) S.chapter='all';
  if(!validOrder()||(!S.order.length&&S.mode==='all')){ buildSession(); } else render();
  var hasProgress=!fresh&&(Object.keys(S.marks).length>0||S.pos>0||S.book!=='all'||S.chapter!=='all'||S.mode!=='all'||S.shuffle);
  if(hasProgress){ $('welcomeText').textContent=describe(); openDlg('dlgWelcome'); }
  else if(!S.seen){ openDlg('dlgIntro'); }
  S.seen=true; save();
  try{localStorage.setItem(KEY+'-test','1');localStorage.removeItem(KEY+'-test')}catch(e){$('saveWarn').hidden=false}
}

function wire(){
  $('card').addEventListener('click',flip);
  $('card').addEventListener('keydown',function(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();flip()}});
  $('btnPrev').onclick=function(){go(-1)}; $('btnNext').onclick=function(){go(1)};
  document.querySelectorAll('.mark').forEach(function(b){b.onclick=function(){mark(b.dataset.mark)}});
  $('selBook').onchange=function(){S.book=this.value; if(S.chapter!=='all'&&this.value!=='all'&&S.chapter.indexOf(this.value+' ')!==0)S.chapter='all'; buildSession()};
  $('selChapter').onchange=function(){S.chapter=this.value; buildSession()};
  $('selMode').onchange=function(){S.mode=this.value; buildSession()};
  $('btnShuffle').onclick=function(){S.shuffle=!S.shuffle; buildSession()};
  $('btnReshuffle').onclick=function(){buildSession()};
  $('btnReport').onclick=showReport; $('btnRepClose').onclick=function(){closeDlg('dlgReport')};
  $('btnReset').onclick=function(){openDlg('dlgConfirm')};
  $('btnConfirmNo').onclick=function(){closeDlg('dlgConfirm')};
  $('btnConfirmYes').onclick=function(){closeDlg('dlgConfirm');closeDlg('dlgWelcome');closeDlg('dlgReport');resetAll()};
  $('btnContinue').onclick=function(){closeDlg('dlgWelcome')};
  $('btnStartAgain').onclick=function(){openDlg('dlgConfirm')};
  $('btnIntroOk').onclick=function(){closeDlg('dlgIntro')};
  document.addEventListener('keydown',function(e){
    if(anyDlgOpen()||/SELECT|INPUT|TEXTAREA/.test((e.target.tagName||''))) return;
    if(e.key==='ArrowRight') go(1); else if(e.key==='ArrowLeft') go(-1);
  });
}
wire();
fetch('data/questions.json').then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(init).catch(function(e){
  $('sessionArea').innerHTML='<div class="empty"><p>Sorry, the questions could not be loaded. Please check your internet connection and refresh the page.</p></div>';
});
})();
