/* 企業會員登入後的示意狀態。只存在瀏覽器本機，登出即清除，不會傳送任何資料。 */
const TODAY='115/12/28';
const addDay=(s,n)=>{const [y,m,d]=s.split('/').map(Number),t=new Date(y+1911,m-1,d+n);return [t.getFullYear()-1911,t.getMonth()+1,t.getDate()].map((x,i)=>i?String(x).padStart(2,'0'):x).join('/')};
const dayGap=(a,b)=>{const f=s=>{const [y,m,d]=s.split('/').map(Number);return Date.UTC(y+1911,m-1,d)};return Math.round((f(b)-f(a))/864e5)};
const ME={co:'禾日餐飲',full:'禾日餐飲股份有限公司',no:'00000000（示意）',addr:'臺中市（示意）',ind:'住宿及餐飲業',size:'21–50人',mail:'demo@example.com',
 diag:{date:'115/12/15',score:58,avg:52,stage:'流程數位化',next:'把備料、排班等例行工作交給工具協助'},
 rec:[['xiangjia','貴公司屬餐飲業，診斷中「備料與庫存」得分最低'],['danju','診斷顯示請款與結帳仍以人工登打為主']]};
const SEED=()=>({in:true,
 tr:{yingda:{s:'on',code:'YD-4K7M-1218',got:'115/12/18',from:'115/12/20',to:'116/01/03'},paiban:{s:'wait',code:'PB-9T2R-1226',got:'115/12/26',by:'116/01/09'},tingxie:{s:'end',code:'TX-3H8W-1129',got:'115/11/29',from:'115/12/01',to:'115/12/08'}},
 rec:[['115/12/26','paiban','領取試用憑證','待開通'],['115/12/20','yingda','開通試用','已開通'],['115/12/18','yingda','前往產品網站','已前往'],['115/12/18','yingda','領取試用憑證','已開通'],['115/12/01','tingxie','開通試用','已結束'],['115/11/29','tingxie','領取試用憑證','已開通'],['115/10/05','danju','訂閱','使用中']],
 msg:{yingda:[[0,'您好，試用帳號已開通，登入資訊已寄到您的信箱。','115/12/20'],[1,'請問常見問題可以一次匯入嗎？','115/12/24'],[0,'可以，請用 Excel 範本整理後上傳。我們也能協助檢查格式。','115/12/27']],
  paiban:[[0,'已收到您領取試用的通知。請先準備員工名單與可排班時段，再到我們的網站開通。','115/12/26']]},
 un:['yingda'],rv:{}});
const KEY='aicloud-wireframe';let ST={in:false};
try{ST=JSON.parse(localStorage.getItem(KEY))||ST}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(ST))}catch{}};
const signIn=()=>{ST=SEED();save()},signOut=()=>{ST={in:false};try{localStorage.removeItem(KEY)}catch{}};
{const a=new URLSearchParams(location.search).get('as');if(a=='member'&&!ST.in)signIn();if(a=='guest')signOut()}
const prod=id=>P.find(p=>p.id==id);
const trialState=id=>{const t=ST.in&&ST.tr[id];if(!t)return null;return {on:['試用中',`剩 ${dayGap(TODAY,t.to||TODAY)} 天，到 ${t.to}`],wait:['待開通',`請在 ${t.by} 前開通`],end:['試用已結束',`${t.from} 至 ${t.to}`],book:['已預約',t.when]}[t.s]};
const actText=p=>{const t=ST.in&&ST.tr[p.id];return t?(t.s=='book'?'查看預約':'查看試用憑證'):p.trial.t=='free'?'申請免費試用':p.trial.t=='book'?'預約產品體驗':'私訊供應商'};
const log=(id,a,s)=>ST.rec.unshift([TODAY,id,a,s]);
const changed=()=>{save();window.onState?.()};
const pop=h=>{const d=$('#dlg');d.innerHTML=h;if(!d.open)d.showModal();return d};
const shut=`<button class="btn" type="button" onclick="$('#dlg').close()">關閉</button>`;
const dl=a=>`<dl class="dl">${a.filter(x=>x[1]).map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
/* 需要登入的動作：未登入先說明原因，登入後回到原頁繼續 */
const WHY={trial:['登入後','試用憑證會發給貴公司，日後也能在會員專區查詢紀錄。'],msg:['登入後私訊供應商','訊息會保存在會員專區，供應商回覆時會通知您。'],site:['登入後前往產品網站','平台會記錄前往時間，日後申請政策計畫時可作為採用佐證。']};
function act(kind,p){
 if(kind=='trial'&&p.trial.t=='none')kind='msg';
 if(!ST.in){const [t,w]=WHY[kind];return loginDialog(kind=='trial'?t+actText(p):t,w,F.product+'?id='+p.id+'&do='+kind)}
 if(kind=='msg')return location.href=F.member+'?to='+p.id+'#msg';
 if(kind=='site')return siteDialog(p);
 const t=ST.tr[p.id];t?(t.s=='book'?bookedDialog(p):voucher(p)):p.trial.t=='free'?claim(p):book(p);
}
function siteDialog(p){pop(`<h2 id="dt">前往${p.name}的網站</h2><p>您將離開 AI雲平台。後續的開通、付款與服務由${p.sup}負責。</p><p class="mut sm" style="margin-top:10px">平台會記錄這次前往的時間，不會把您的個人資料放進連結。</p><div class="row"><button class="btn p" type="button" id="ok">前往網站</button><button class="btn" type="button" onclick="$('#dlg').close()">取消</button></div>`);
 $('#ok').onclick=()=>{log(p.id,'前往產品網站','已前往');changed();$('#dlg').close();toast('示意：已記錄，並開啟供應商網站')}}
function claim(p){pop(`<h2 id="dt">免費試用${p.name}</h2>${dl([['試用期間',p.trial.when],['使用限制',p.trial.lim],['資料處理',p.trial.data],['申請公司',ME.full],['聯絡信箱',ME.mail]])}<label class="ck"><input type="checkbox" id="ag"><span>同意將公司名稱與聯絡信箱提供給${p.sup}，用於開通試用</span></label><p class="err" id="er" role="alert"></p><div class="row"><button class="btn p go" type="button" id="ok">領取試用憑證</button><button class="btn" type="button" onclick="$('#dlg').close()">取消</button></div>`);
 $('#ok').onclick=()=>{if(!$('#ag').checked){$('#er').textContent='請先勾選同意，供應商才能為您開通。';return $('#ag').focus()}
  ST.tr[p.id]={s:'wait',code:p.id.slice(0,2).toUpperCase()+'-6Q2N-1228',got:TODAY,by:addDay(TODAY,14)};log(p.id,'領取試用憑證','待開通');changed();voucher(p,1)}}
function voucher(p,isNew){const t=ST.tr[p.id],[s,d]=trialState(p.id);pop(`<h2 id="dt">${isNew?'已領取試用憑證':p.name+'試用憑證'}</h2>${isNew?'<p>憑證也寄到您的信箱了。</p>':''}<div class="vc"><span>${p.name}</span><strong>${t.code}</strong><span>${s}，${d}</span></div>${t.s=='wait'?'<ol class="nx"><li>前往供應商網站，輸入憑證號碼</li><li>供應商開通後，這裡的狀態會自動更新</li></ol>':''}<div class="row">${t.s=='end'?'':`<button class="btn p go" type="button" id="ok">${t.s=='wait'?'前往開通':'前往使用'}</button>`}<a class="btn" href="${F.member}#use">在會員專區查看</a>${shut}</div>`);
 if($('#ok'))$('#ok').onclick=()=>siteDialog(p)}
function book(p){const o=['116/01/06 上午','116/01/07 下午','116/01/09 上午'];pop(`<h2 id="dt">預約${p.name}體驗</h2>${dl([['體驗方式',p.trial.when],['限制',p.trial.lim]])}<fieldset class="op"><legend>希望時段</legend>${o.map((x,i)=>`<label><input type="radio" name="sl" value="${x}" ${i?'':'checked'}>${x}</label>`).join('')}</fieldset><p class="mut sm">送出後，${p.sup}會收到貴公司名稱與聯絡信箱，並與您確認時間。</p><div class="row"><button class="btn p go" type="button" id="ok">送出預約</button><button class="btn" type="button" onclick="$('#dlg').close()">取消</button></div>`);
 $('#ok').onclick=()=>{ST.tr[p.id]={s:'book',when:$('[name=sl]:checked').value+'，待供應商確認',got:TODAY};log(p.id,'預約體驗','待確認');changed();bookedDialog(p,1)}}
function bookedDialog(p,isNew){pop(`<h2 id="dt">${isNew?'已送出預約':p.name+'體驗預約'}</h2>${dl([['產品',p.name],['時段',ST.tr[p.id].when],['體驗方式',p.trial.when]])}<div class="row"><a class="btn p" href="${F.member}?to=${p.id}#msg">私訊供應商</a>${shut}</div>`)}
function review(p){pop(`<h2 id="dt">${p.name}好用嗎？</h2><fieldset class="op st"><legend>整體評價</legend>${[1,2,3,4,5].map(n=>`<label><input type="radio" name="st" value="${n}">${n} 分</label>`).join('')}</fieldset><fieldset class="op"><legend>接下來的打算</legend>${['會採用','還在評估','不採用'].map(n=>`<label><input type="radio" name="pl" value="${n}">${n}</label>`).join('')}</fieldset><label class="fd">想補充的話（選填）<textarea id="tx" rows="3"></textarea></label><p class="mut sm">評價會顯示在產品頁，只標示行業與公司人數，不公開公司名稱。</p><p class="err" id="er" role="alert"></p><div class="row"><button class="btn p go" type="button" id="ok">送出評價</button><button class="btn" type="button" onclick="$('#dlg').close()">稍後再填</button></div>`);
 $('#ok').onclick=()=>{const a=$('[name=st]:checked'),b=$('[name=pl]:checked');if(!a||!b)return $('#er').textContent='請選擇整體評價與接下來的打算。';ST.rv[p.id]=+a.value;log(p.id,'填寫評價',b.value);changed();$('#dlg').close();toast('已送出，謝謝您的回饋')}}
