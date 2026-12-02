/* ===== v7 (03/12/2026): năm sinh mặc định khi nhận tên; nhập bảng điểm trận cũ (nhiều phiếu) và cập nhật dữ liệu ===== */

/* ---------- 1. Năm sinh mặc định theo tên khi xác nhận (sửa được) ---------- */
var BIRTH_BY_NAME={"ngu":1969,"tung":1975,"tanh":1976,"huong":1977};
function nameKey(n){return norm(n).replace(/[\s.\-_]/g,"")}
function birthFor(n){return BIRTH_BY_NAME[nameKey(n)]||null}
var _claimAsk7=A.claimAsk;A.claimAsk=function(n){_claimAsk7(n);var y=birthFor(n)||me().birth||"",m=$("#modal .sheet");if(!m)return;
  var row=document.createElement("div");row.innerHTML='<label>Năm sinh của sếp (sửa được)<input type="number" id="claimBirth" inputmode="numeric" min="1920" max="2015" value="'+y+'"></label><p class="mu small">Dùng để xưng hô cho đúng. Sau này sửa lại ở Mục khác → Cài đặt người dùng.</p>';
  m.insertBefore(row,m.querySelector(".row2"))};
var _claimOk7=A.claimOk;A.claimOk=function(n){var e=$("#claimBirth"),y=e?+e.value:birthFor(n);
  if(e&&e.value&&(y<1920||y>2015)){toast("Năm sinh chưa đúng");return}
  _claimOk7(n);var p=me();if(y){p.birth=y;p.beforeTet=p.beforeTet||"0"}save();render()};

/* ---------- 2. Nhập bảng điểm trận cũ ---------- */
/* UI.scan.old = 1: chế độ trận cũ; UI.oldQ = hàng đợi ảnh (nhiều phiếu chọn một lần) */
function newScan(old){return{cid:"SLS",date:old?"":today(),time:old?"":"07:00",tee:"W",img:"",plan:"",old:old?1:0,pl:[{n:myName(),me:1,s:Array(18).fill(null)}]}}
var _vScan7=vScan;vScan=function(){if(!UI.scan)UI.scan=newScan(0);var d=UI.scan;
  var seg2='<div class="seg">'+[["0","📷 Trận vừa chơi"],["1","📚 Nhập trận cũ"]].map(function(x){return'<button class="'+((d.old?"1":"0")==x[0]?"on":"")+'" data-a="scMode" data-x="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div>';
  if(!d.old)return seg2+_vScan7();
  var q=UI.oldQ||[],done=UI.oldDone||0,c=course(d.cid);fillDatalist();
  var h=seg2+'<div class="card"><h2>📚 Nhập bảng điểm các trận cũ</h2><p class="small">Chọn <b>một hoặc nhiều ảnh</b> bảng điểm cũ cùng lúc. Mỗi phiếu: '+(aiReady()?'PHATECO Caddie đọc ảnh → ':'')+'sếp kiểm tra, sửa → <b>Xác nhận & lưu</b>, rồi tự chuyển sang phiếu tiếp theo. Lưu xong, lịch sử, biểu đồ phong độ, đối đầu, danh sách bạn chơi và HDC được cập nhật lại.</p>'+
    '<label class="btn g">🖼️ Chọn ảnh các phiếu cũ<input type="file" accept="image/*" multiple hidden data-f="oldImgs"></label>'+
    (q.length||done?'<p class="tip small">Phiếu <b>'+(done+1)+'</b>/'+(done+q.length+(d.img?1:0))+(q.length?' · còn '+q.length+' ảnh chờ':'')+(done?' · đã lưu '+done:'')+'</p>':'')+
    (d.img?'<img class="sp" src="'+d.img+'">'+(aiReady()?'<button class="btn big" data-a="aiRead">🤖 PHATECO Caddie đọc ảnh</button>':'<p class="mu small">Chưa kết nối PHATECO Caddie AI – sếp nhập tay theo ảnh ở bảng dưới.</p>'):'<p class="mu small">Không có ảnh vẫn nhập tay được ở bảng dưới.</p>')+(d.ai?'<p class="tip">'+esc(d.ai)+'</p>':'')+
    (d.img&&q.length?'<button class="lnk" data-a="oldSkip">Bỏ qua phiếu này →</button>':'')+'</div>';
  h+='<div class="card"><h2>'+(d.read?"🔎 Kết quả nhận diện – sếp kiểm tra":"✍️ Điểm trên phiếu")+'</h2>'+(d.read?'<p class="small">Bấm vào ô bất kỳ để sửa. <span class="hl">Ô tô cam</span> là chỗ chữ chưa rõ.</p>':'')+
    '<label>Sân'+sel("sc.cid",courseOpts(),d.cid)+'</label><div class="row2"><label>Ngày chơi <b class="bad">*</b><input type="date" data-c="sc.date" max="'+today()+'" value="'+(d.date||"")+'"></label><label>Giờ tee (nếu nhớ)<input type="time" data-c="sc.time" value="'+(d.time||"")+'"></label></div>'+
    scanGrid(c,d)+'<div class="row2"><input placeholder="Thêm người chơi" data-i="scName" list="dlNames"><button class="btn g" data-a="scAdd">+ Người</button></div>'+
    '<button class="btn big" data-a="scSave">✅ Xác nhận & lưu'+(q.length?' → phiếu tiếp':'')+'</button></div>';
  return h};
A.scMode=function(x){if((UI.scan&&UI.scan.old?"1":"0")==x)return;UI.scan=newScan(x=="1");UI.oldQ=[];UI.oldDone=0;render()};
A.oldSkip=function(){nextOld()};
function nextOld(){var q=UI.oldQ||[];UI.scan=newScan(1);if(q.length){var f=q.shift();shrink(f,1800,function(im){UI.scan.img=im;render()})}else render()}

/* Ô HDC từng người trên phiếu (để cập nhật HDC bạn chơi và của sếp) */
var _scanGrid7=scanGrid;scanGrid=function(c,d){var h=_scanGrid7(c,d);if(!d.old)return h;
  var box='<div class="row2" style="flex-wrap:wrap">'+d.pl.map(function(p,k){return'<label style="min-width:44%">HDC '+esc(p.n)+'<input type="number" inputmode="decimal" step="0.1" data-c="sch|'+k+'" value="'+(p.h==null?"":p.h)+'" placeholder="trên phiếu"></label>'}).join("")+'</div>';
  return h+box};

var _onFile7=onFile;onFile=function(k,el){
  if(k=="oldImgs"){var fs=[].slice.call(el.files||[]);if(!fs.length)return;UI.oldQ=(UI.oldQ||[]).concat(fs);if(!UI.scan||!UI.scan.img){var keep=UI.scan&&UI.scan.pl.some(function(p){return p.s.some(function(v){return v!=null})});if(!keep){nextOld();return}}render();toast("Đã thêm "+fs.length+" ảnh vào hàng chờ");return}
  return _onFile7(k,el)};
var _oc7=onChange;onChange=function(k,el){
  if(k.indexOf("sch|")==0){var p=UI.scan.pl[+k.split("|")[1]],v=el.value.trim();p.h=v===""?null:+v;return}
  return _oc7(k,el)};

/* AI đọc thêm HDC ghi trên phiếu (nếu có) – bọc aiAsk chỉ khi đang ở chế độ trận cũ */
var _aiAsk7=aiAsk;aiAsk=function(prompt,opt){var d=UI.scan,old=d&&d.old&&opt&&opt.images&&/bảng điểm/.test(prompt);
  if(old)prompt=prompt.replace('"unsure":[chỉ số lỗ 0-17 chữ không rõ]','"unsure":[chỉ số lỗ 0-17 chữ không rõ],"hdc":HDC ghi trên phiếu hoặc null')+" Đây là phiếu CŨ: đọc kỹ NGÀY ghi trên phiếu.";
  var pr=_aiAsk7(prompt,opt);if(!old)return pr;
  return pr.then(function(o){try{var ps=(o.json&&o.json.players)||[];UI._hdc=ps.map(function(p){return{n:p.name,h:p.hdc==null||isNaN(+p.hdc)?null:+p.hdc}})}catch(e){}return o})};
var _aiRead7=A.aiRead;A.aiRead=function(x,b){UI._hdc=null;var d=UI.scan;_aiRead7(x,b);
  /* gắn HDC sau khi đọc xong */
  var t=setInterval(function(){if(!UI.scan||UI.scan!==d){clearInterval(t);return}if(d.read&&UI._hdc){d.pl.forEach(function(p){var m=UI._hdc.filter(function(q){return norm(q.n)==norm(p.n)})[0];if(m&&m.h!=null&&p.h==null)p.h=m.h});UI._hdc=null;clearInterval(t);render()}},400);setTimeout(function(){clearInterval(t)},120000)};

/* Lưu: kiểm tra ngày, phát hiện trận trùng, cập nhật dữ liệu liên quan */
function sameRound(d){return S.rounds.filter(function(r){return r.pid==S.cur&&r.date==d.date&&r.cid==d.cid&&!r.demo})[0]}
var _scSave7=A.scSave;A.scSave=function(x,b){var d=UI.scan;if(!d.old)return _scSave7(x,b);
  if(!d.date){toast("Sếp nhập ngày chơi của phiếu này giúp em");return}
  if(d.date>today()){toast("Ngày chơi đang ở tương lai – sếp kiểm tra lại");return}
  if(!d.pl.some(function(p){return p.s.some(function(v){return v!=null})})){toast("Chưa có điểm nào");return}
  var left=d.pl.reduce(function(a,p){return a+(p.u||[]).length},0);if(left&&!UI.scanSure){UI.scanSure=1;toast("Còn "+left+" ô tô cam chưa kiểm tra – bấm lần nữa nếu đã đúng");return}UI.scanSure=0;
  var ex=sameRound(d);if(ex&&!UI.dupOk){var m=$("#modal");m.innerHTML='<div class="sheet"><h2>Đã có trận này?</h2><p>Lịch sử đã có trận <b>'+fdate(d.date)+'</b> ở <b>'+esc(course(d.cid).n)+'</b> (người chơi: '+esc(ex.pl.map(function(p){return p.n}).join(", "))+').</p><p class="small">• <b>Cập nhật trận đó</b>: điểm của người trùng tên được thay bằng phiếu này, người mới được thêm vào.<br>• <b>Lưu thành trận riêng</b>: nếu hôm đó sếp chơi 2 vòng.</p><button class="btn" data-a="dupMerge">🔄 Cập nhật trận đã có</button><button class="btn g" data-a="dupNew">➕ Lưu thành trận riêng</button><button class="btn g" data-a="closeSheet">Huỷ</button></div>';m.className="on";return}
  saveOld(UI.dupOk=="merge"?ex:null)};
A.dupMerge=function(){UI.dupOk="merge";closeSheet();A.scSave()};
A.dupNew=function(){UI.dupOk="new";closeSheet();A.scSave()};
function saveOld(ex){var d=UI.scan,nf=0,before=S.friends.length;UI.dupOk=null;realize("rounds");
  d.pl.forEach(function(p){if(!p.me){var had=S.friends.some(function(f){return f.pid==S.cur&&f.n==p.n});ensureFriend(p.n);if(!had)nf++}});
  var pl=d.pl.map(function(p){var o={n:p.n,me:p.me?1:0,s:p.s.slice()};if(p.h!=null)o.h=p.h;return o});
  if(ex){pl.forEach(function(p){var q=ex.pl.filter(function(z){return z.n==p.n||(p.me&&z.me)})[0];if(q){q.s=p.s;if(p.h!=null)q.h=p.h}else ex.pl.push(p)});
    if(d.time)ex.time=d.time;ex.note=((ex.note||"")+" · Cập nhật từ phiếu cũ "+fdate(today())).replace(/^ · /,"");ex.old=1}
  else S.rounds.push({id:uid("r"),pid:S.cur,date:d.date,time:d.time||"",cid:d.cid,tee:d.tee||"W",cd:"",old:1,note:d.read?"Phiếu cũ – đọc từ ảnh":"Phiếu cũ – nhập tay",pl:pl});
  var msg=refreshDB();UI.oldDone=(UI.oldDone||0)+1;
  toast((ex?"Đã cập nhật trận ":"Đã lưu trận ")+fdate(d.date)+(nf?" · thêm "+nf+" bạn chơi":"")+(msg?" · "+msg:""));
  if((UI.oldQ||[]).length){nextOld();return}
  UI.scan=null;UI.oldQ=[];UI.oldDone=0;UI.tab="hist";render()}

/* Cập nhật lại các dữ liệu suy ra từ lịch sử: HDC bạn chơi, HDC của sếp (nếu phiếu mới nhất có ghi), thứ tự trận */
function refreshDB(){var out=[];
  S.friends.forEach(function(f){if(f.pid!=S.cur)return;var h=lastH(f.n);if(h!=null&&h!==f.h){f.h=h}});
  var mineH=null,dt="";mine("rounds").forEach(function(r){r.pl.forEach(function(p){if(p.me&&p.h!=null&&(r.date||"")>=dt){mineH=p.h;dt=r.date}})});
  var p=me();if(mineH!=null&&mineH!==p.hcp&&dt>=(S.hcpDate||"")){p.hcp=mineH;S.hcpDate=dt;out.push("HDC của sếp = "+mineH)}
  S.rounds.sort(function(a,b){return(a.date||"")<(b.date||"")?-1:(a.date||"")>(b.date||"")?1:0});
  S.dbAt=new Date().toISOString();save();return out.join(", ")}

/* Lịch sử: đánh dấu trận nhập từ phiếu cũ */
var _vHist7=vHist;vHist=function(){var h=_vHist7();return h.replace('<h2>Các trận</h2>','<h2>Các trận</h2><button class="btn g" data-a="goOld">📚 Nhập bảng điểm trận cũ</button>')};
A.goOld=function(){UI.tab="play";UI.sub.play="scan";UI.scan=newScan(1);UI.oldQ=[];UI.oldDone=0;render()};

/* ---------- Mã máy (ẩn danh) gửi kèm mỗi yêu cầu AI: máy chủ đếm mỗi mã truy cập đang dùng trên mấy máy ---------- */
function devId(){var k="caddie-dev-id",v=null;try{v=localStorage.getItem(k);if(!v){v="d"+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);localStorage.setItem(k,v)}}catch(e){v="d-nostore"}return v}
var AI_ERR={bad_code:"Mã truy cập không đúng hoặc đã bị thu hồi",too_many_devices:"Mã này đã dùng trên quá nhiều máy – liên hệ người quản trị",daily_limit:"Đã hết lượt dùng AI hôm nay – mai dùng tiếp",upstream_401:"Máy chủ AI chưa cài đúng khóa",upstream_429:"Máy chủ AI đang quá tải, thử lại sau"};
var _aiAskE=aiAsk;aiAsk=function(p,o){return _aiAskE(p,o).catch(function(e){if(e&&e.code&&AI_ERR[e.code])toast(AI_ERR[e.code]);throw e})};

/* ---------- Kết nối AI gọn: chỉ nhập mã kết nối, không hướng dẫn lấy API (03/12/2026) ---------- */
var AI_DEFAULT_URL="https://ptc-golf-ai.nddzungx.workers.dev",AI_NAME="PHATECO Caddie AI",CONTACT_NAME="Dũng",CONTACT_TEL="0983041223";
function aiUrl(){var a=S.ai||{};return a.url||AI_DEFAULT_URL}
aiReady=function(){return!!(CAP.ai||(S.ai&&S.ai.code))};
var _aiAskU=aiAsk;aiAsk=function(p,o){if(S.ai&&S.ai.code&&!S.ai.url){S.ai.url=AI_DEFAULT_URL;var r=_aiAskU(p,o);S.ai.url="";return r}return _aiAskU(p,o)};
vAiSet=function(){var a=S.ai||{},tel=CONTACT_TEL.replace(/(\d{4})(\d{3})(\d{3})/,"$1 $2 $3");return'<div class="card"><h2>🤖 Kết nối '+AI_NAME+'</h2>'+
  '<p class="tip">📞 Liên hệ <b>'+CONTACT_NAME+'</b> – SĐT <a href="tel:'+CONTACT_TEL+'"><b>'+tel+'</b></a> để nhận mã kết nối.</p>'+
  '<label>Mã kết nối<input data-c="ai.code" type="password" autocomplete="off" placeholder="nhập mã được cấp" value="'+esc(a.code||"")+'"></label>'+
  '<button class="btn g" data-a="aiTest">Kiểm tra kết nối</button>'+
  '<details class="small"><summary class="mu">Nâng cao</summary><label>Địa chỉ máy chủ (để trống = mặc định)<input data-c="ai.url" placeholder="'+AI_DEFAULT_URL+'" value="'+esc(a.url||"")+'"></label></details>'+
  '<p class="mu small">Trạng thái: '+(a.code?"đã nhập mã kết nối":"chưa kết nối – ứng dụng dùng tư vấn theo luật có sẵn")+'</p></div>'};
