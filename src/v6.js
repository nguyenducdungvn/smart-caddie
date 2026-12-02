/* ===== v6 (03/12/2026): sửa ô thêm tên, mức đánh giá để mời ủng hộ, xưng hô "phát triển", màn xác nhận kết quả đọc ảnh ===== */
function norm(s){return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/gi,"d").toLowerCase().replace(/^(anh|a\.?|chi|c\.?|ong|ba|mr\.?|ms\.?|sep)\s+/,"").trim()}
function lev(a,b){var m=[],i,j;for(i=0;i<=b.length;i++)m[i]=[i];for(j=0;j<=a.length;j++)m[0][j]=j;for(i=1;i<=b.length;i++)for(j=1;j<=a.length;j++)m[i][j]=Math.min(m[i-1][j-1]+(b[i-1]==a[j-1]?0:1),m[i][j-1]+1,m[i-1][j]+1);return m[b.length][a.length]}
function knownNames(){var s={};mine("friends").forEach(function(f){s[f.n]=1});S.rounds.forEach(function(r){r.pl.forEach(function(p){s[p.n]=1})});return Object.keys(s)}
function suggest(n){var a=norm(n);if(!a)return[];return knownNames().filter(function(k){return k!=n}).map(function(k){var b=norm(k);return[k,b==a?0:(b.indexOf(a)>=0||a.indexOf(b)>=0)?1:lev(a,b)]}).filter(function(x){return x[1]<=2}).sort(function(x,y){return x[1]-y[1]}).slice(0,3).map(function(x){return x[0]})}
function fillDatalist(){var d=$("#dlNames");if(!d){d=document.createElement("datalist");d.id="dlNames";document.body.appendChild(d)}d.innerHTML=knownNames().map(function(n){return'<option value="'+esc(n)+'">'}).join("")}

/* ---------- ô "+ Thêm" trong form (không dùng mã nội dòng nữa) ---------- */
A.formAddName=function(k,b){var i=b.previousElementSibling,v=(i.value||"").trim();if(!v)return;var box=b.parentNode.previousElementSibling;
  var l=document.createElement("label");l.className="chip on";var c=document.createElement("input");c.type="checkbox";c.hidden=true;c.checked=true;c.name=k;c.value=v;c.onchange=function(){l.classList.toggle("on",c.checked)};l.appendChild(c);l.appendChild(document.createTextNode(v));box.appendChild(l);i.value=""};

/* ---------- xưng hô ---------- */
function devCall(){var y=+me().birth||1969;return y<DUNG_YEAR?"em Dũng":y>DUNG_YEAR?"anh Dũng":"Dũng"}
var _ts6=tipSheet;tipSheet=function(amt){_ts6(amt);var m=$("#modal");m.innerHTML=m.innerHTML.replace(/PHATECO Caddie do <b>[^<]*<\/b> tự làm và chăm chút ngoài giờ/,"PHATECO Caddie do <b>"+devCall()+"</b> phát triển và chăm chút ngoài giờ")};

/* ---------- mời ủng hộ: chọn mức đánh giá ---------- */
function tipLevel(){return+(me().tipLv||4)}
A.rateSend=function(){var R=UI.rate;if(!R.a||!R.b){toast("Sếp chọn giúp em cả hai mục ạ");return}
  S.feedback=S.feedback||[];S.feedback.push({rid:R.rid,pid:S.cur,date:today(),game:R.a,app:R.b,txt:($("#fbTxt").value||"").trim()});save();
  if(R.b>=tipLevel()&&tipAllowed()){S.lastTipAsk=Date.now();save();tipSheet(null);return}
  var msg=R.b<=2?"Em cảm ơn sếp đã góp ý thẳng thắn. Em sẽ sửa để lần sau phục vụ sếp tốt hơn ạ! 🙏":"Em cảm ơn sếp nhiều ạ! Chúc sếp nghỉ ngơi thật tốt, hẹn sếp trận sau. ⛳";
  $("#modal").innerHTML='<div class="sheet"><h2>🙏 Cảm ơn sếp</h2><p>'+msg+'</p><button class="btn big" data-a="closeSheet">Đóng</button></div>'};
A.editProf=function(){var p=me();if(!p.tipLv)p.tipLv="4";
  form("Cài đặt người dùng",[{k:"name",l:"Tên hiển thị"},{k:"birth",l:"Năm sinh",t:"number"},{k:"beforeTet",l:"Sinh trước Tết âm lịch năm đó?",t:"select",o:[["0","Không"],["1","Có"]]},{k:"hcp",l:"Điểm HDC hiện tại",t:"number"},{k:"goal",l:"Mục tiêu điểm/trận",t:"number"},{k:"tee",l:"Tee hay đánh",t:"select",o:[["W","Trắng"],["Blue","Xanh"],["Red","Đỏ"],["Gold","Vàng"]]},
   {k:"tipOn",l:"Lời mời ủng hộ sau trận",t:"select",o:[["1","Mỗi trận"],["14","Tối đa 1 lần mỗi 14 ngày"],["0","Không hiện"]]},{k:"tipLv",l:"Hiện lời mời khi sếp đánh giá",t:"select",o:[["4","Chỉ khi “Rất hài lòng”"],["3","Từ “Hài lòng” trở lên"]]},{k:"photo",l:"Ảnh đại diện",t:"photo"}],p,
  function(o){if(!o.name){toast("Cần nhập tên");return false}if(o.birth&&(o.birth<1920||o.birth>2015)){toast("Năm sinh chưa đúng");return false}for(var k in o)if(k!="photo")p[k]=o[k];if(o.photo)p.photo=o.photo;p.demo=false},null)};

/* ---------- Ghi bảng điểm: chọn trận đã lên kế hoạch + bảng xác nhận ---------- */
function planOpts(){var lo=addDays(-7);return[["","— Không, nhập trận mới —"]].concat(mine("upcoming").filter(function(u){return u.date>=lo}).sort(function(a,b){return a.date<b.date?-1:1}).map(function(u){return[u.id,fdate(u.date)+" · "+course(u.cid).n+((u.with||[]).length?" · cùng "+u.with.join(", "):"")]}))}
function myName(){return S.claimed||"Sếp"}
function vScan(){var d=UI.scan;if(!d)d=UI.scan={cid:"SLS",date:today(),time:"07:00",tee:"W",img:"",plan:"",pl:[{n:myName(),me:1,s:Array(18).fill(null)}]};fillDatalist();
  var c=course(d.cid),h='<div class="card"><h2>📷 Ghi bảng điểm giấy</h2><label>Trận đã lên kế hoạch?'+sel("sc2.plan",planOpts(),d.plan)+'</label>'+(d.plan?'<p class="tip small">✅ Đã biết sân, ngày và tên người chơi từ lịch. PHATECO Caddie chỉ cần đọc điểm; ô nào chữ không rõ sẽ được tô cam để sếp kiểm tra.</p>':'')+
  '<label class="btn g">📷 Chụp / chọn ảnh bảng điểm<input type="file" accept="image/*" capture="environment" hidden data-f="scanImg"></label>'+(d.img?'<img class="sp" src="'+d.img+'">'+(aiReady()?'<button class="btn big" data-a="aiRead">🤖 PHATECO Caddie đọc ảnh</button>':'<p class="mu small">Chưa kết nối PHATECO Caddie AI – sếp nhập tay ở bảng dưới (Cài đặt → Kết nối AI).</p>'):"")+(d.ai?'<p class="tip">'+esc(d.ai)+'</p>':"")+'</div>';
  h+='<div class="card"><h2>'+(d.read?"🔎 Kết quả nhận diện – sếp kiểm tra":"✍️ Nhập điểm")+'</h2>'+(d.read?'<p class="small">Bấm vào ô bất kỳ để sửa. <span class="hl">Ô tô cam</span> là chỗ chữ chưa rõ. Tên người chơi sửa được; tên gợi ý hiện bên dưới.</p>':"")+
  '<label>Sân'+sel("sc.cid",courseOpts(),d.cid)+'</label><div class="row2"><label>Ngày<input type="date" data-c="sc.date" value="'+d.date+'"></label><label>Giờ tee<input type="time" data-c="sc.time" value="'+d.time+'"></label></div>'+scanGrid(c,d)+
  '<div class="row2"><input placeholder="Thêm người chơi" data-i="scName" list="dlNames"><button class="btn g" data-a="scAdd">+ Người</button></div>'+
  '<button class="btn big" data-a="scSave">✅ '+(d.read?"Xác nhận & lưu":"Lưu trận vào lịch sử")+'</button></div>';return h}
function scanGrid(c,d){var h='<div class="sc"><table class="sg"><tr><th>Người chơi</th>'+c.par.map(function(_,i){return"<th>"+(i+1)+"</th>"}).join("")+'<th>Σ</th></tr><tr class="pr"><td>Par</td>'+c.par.map(function(p){return"<td>"+p+"</td>"}).join("")+"<td>"+sum(c.par)+"</td></tr>";
  d.pl.forEach(function(p,k){var sg=suggest(p.n).filter(function(x){return!d.pl.some(function(q){return q.n==x})});
    h+='<tr><td class="nm"><input class="pn'+(p.newName?" un":"")+'" value="'+esc(p.n)+'" list="dlNames" data-c="scn|'+k+'">'+(k?'<button class="cx2" data-a="scDel" data-x="'+k+'">×</button>':'')+(p.me?'<small>sếp</small>':'')+(sg.length&&p.newName?'<div class="sug">Có phải: '+sg.map(function(x){return'<button data-a="scPick" data-x="'+k+'|'+esc(x)+'">'+esc(x)+'</button>'}).join("")+'</div>':"")+'</td>'+
    p.s.map(function(v,i){var cl=(p.u&&p.u.indexOf(i)>=0?" un":"")+(v==null?"":v<c.par[i]?" bi":v>c.par[i]+1?" db":"");return'<td><input class="sn'+cl+'" inputmode="numeric" value="'+(v==null?"":v)+'" data-c="sc.s|'+k+'|'+i+'"></td>'}).join("")+"<td><b>"+sum(p.s.filter(function(v){return v!=null}))+"</b></td></tr>"});return h+"</table></div>"}
var _oc6=onChange;onChange=function(k,el){
  if(k=="sc2.plan"){var d=UI.scan;d.plan=el.value;var u=S.upcoming.filter(function(x){return x.id==el.value})[0];if(u){d.cid=u.cid;d.date=u.date;d.time=u.time;d.tee=u.tee||"W";d.pl=[{n:myName(),me:1,s:Array(18).fill(null)}].concat((u.with||[]).map(function(n){return{n:n,s:Array(18).fill(null)}}))}render();return}
  if(k.indexOf("scn|")==0){var p=UI.scan.pl[+k.split("|")[1]];p.n=el.value.trim()||p.n;p.newName=knownNames().indexOf(p.n)<0;render();return}
  if(k.indexOf("sc.s|")==0){var q=k.split("|"),pp=UI.scan.pl[+q[1]];if(pp.u)pp.u=pp.u.filter(function(i){return i!=+q[2]})}
  return _oc6(k,el)};
A.scPick=function(x){var p=x.split("|");UI.scan.pl[+p[0]].n=p[1];UI.scan.pl[+p[0]].newName=false;render()};
A.scDel=function(x,b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Bỏ?";return}UI.scan.pl.splice(+x,1);render()};
A.scAdd=function(){var e=document.querySelector('[data-i="scName"]'),n=(e.value||"").trim();if(n){UI.scan.pl.push({n:n,s:Array(18).fill(null),newName:knownNames().indexOf(n)<0});render()}};
A.aiRead=function(x,b){var d=UI.scan;if(!aiReady()||!d.img)return;b.disabled=true;b.textContent="PHATECO Caddie đang đọc ảnh…";var all=allCourses(),names=Object.keys(all).map(function(k){return k+"="+all[k].n}).join("; "),known=d.plan?d.pl.map(function(p){return p.n}):null;
  aiAsk("Ảnh bảng điểm golf (thường viết tay, tiếng Việt). Lưu ý: nhiều phiếu ghi SỐ GẬY TRÊN PAR (0 = par, 1 = bogey…) và ký hiệu Δ = birdie (−1); hãy quy đổi về SỐ GẬY THỰC dựa vào hàng PAR in trên phiếu. "+(known?"Đã biết người chơi theo lịch: "+JSON.stringify(known)+" – khớp từng hàng với tên này (tên viết tắt/viết tay vẫn khớp), KHÔNG đổi tên. ":"")+"Trả về DUY NHẤT JSON {\"course\":mã sân hoặc null,\"date\":\"YYYY-MM-DD\" hoặc null,\"players\":[{\"name\":tên,\"scores\":[18 số gậy thực, null nếu lỗ chưa chơi],\"unsure\":[chỉ số lỗ 0-17 chữ không rõ]}]}. Mã sân: "+names+". Không bịa số; ô đọc không chắc phải đưa vào unsure.",{images:[d.img],json:true,tier:"complex"}).then(function(o){var r=o.json;try{
    if(!d.plan){if(r.course&&course(r.course))d.cid=r.course;if(r.date&&/^\d{4}-\d\d-\d\d$/.test(r.date))d.date=r.date}
    var ps=(r.players||[]).map(function(p){var sc=(p.scores||[]).slice(0,18).map(function(v){return v==null||isNaN(+v)?null:+v});while(sc.length<18)sc.push(null);return{n:String(p.name||"").slice(0,40),s:sc,u:p.unsure||[]}});if(!ps.length)throw 0;
    if(d.plan){d.pl.forEach(function(p,k){var m=ps.filter(function(q){return norm(q.n)==norm(p.n)})[0]||ps[k];if(m){p.s=m.s;p.u=m.u}})}
    else d.pl=ps.map(function(p,k){var kn=knownNames(),ex=kn.filter(function(n){return norm(n)==norm(p.n)})[0];return{n:ex||p.n||("Người "+(k+1)),me:0,s:p.s,u:p.u,newName:!ex}});
    if(!d.pl.some(function(p){return p.me})){var mi=d.pl.map(function(p){return norm(p.n)}).indexOf(norm(myName()));d.pl[mi>=0?mi:0].me=1}
    var un=d.pl.reduce(function(a,p){return a+(p.u||[]).length},0);d.read=1;d.ai="Đã đọc "+d.pl.length+" người chơi"+(un?", có "+un+" ô chưa rõ (tô cam)":"")+". Kiểm tra rồi bấm Xác nhận & lưu."}catch(e){d.ai="Chưa đọc được bảng điểm từ ảnh này – sếp nhập tay giúp em."}render()},
   function(e){d.ai=e&&e.code=="not_set"?"Chưa kết nối PHATECO Caddie AI (Mục khác → Cài đặt).":"PHATECO Caddie chưa đọc được ảnh ("+(e&&e.code||"lỗi")+").";render()})};
A.scSave=function(){var d=UI.scan,c=course(d.cid);if(!d.pl.some(function(p){return p.s.some(function(v){return v!=null})})){toast("Chưa có điểm nào");return}
  var left=d.pl.reduce(function(a,p){return a+(p.u||[]).length},0);if(left&&!UI.scanSure){UI.scanSure=1;toast("Còn "+left+" ô tô cam chưa kiểm tra – bấm Lưu lần nữa nếu đã đúng");return}UI.scanSure=0;
  realize("rounds");d.pl.forEach(function(p){if(!p.me)ensureFriend(p.n)});
  S.rounds.push({id:uid("r"),pid:S.cur,date:d.date,time:d.time,cid:d.cid,tee:d.tee||"W",cd:"",note:d.read?"Đọc từ ảnh bảng điểm":"",pl:d.pl.map(function(p){return{n:p.n,me:p.me?1:0,s:p.s.slice()}})});
  if(d.plan)S.upcoming=S.upcoming.filter(function(u){return u.id!=d.plan});UI.scan=null;UI.tab="hist";toast("Đã lưu trận");render()};

/* v6.1: hướng dẫn lấy Claude API (cho người quản trị) + nhãn minh hoạ lỗ rõ nguồn */
var _vAiSet6=vAiSet;vAiSet=function(){return _vAiSet6()+'<div class="card"><details><summary><b>📘 Hướng dẫn cài AI (dành cho anh Dũng – người quản trị)</b></summary><ol class="small">'+
 '<li>Vào <b>platform.claude.com</b> (Claude Console) → đăng ký/đăng nhập bằng email công ty.</li>'+
 '<li>Mục <b>Billing</b>: nạp tiền trả trước; mục <b>Limits</b>: đặt hạn mức chi tiêu mỗi tháng để không phát sinh ngoài dự kiến.</li>'+
 '<li>Mục <b>API keys</b> → <b>Create key</b> → đặt tên “ptc-golf”, chọn hạn dùng → <b>chép khóa ngay</b> (chỉ hiện một lần). Khóa chỉ dán vào máy chủ, không gửi qua chat/Zalo, không đưa cho sếp.</li>'+
 '<li>Cloudflare → Workers → tạo Worker <i>ptc-golf-ai</i>, dán <i>backend/worker.js</i> → Deploy; thêm Secret <i>ANTHROPIC_API_KEY</i> (khóa ở bước 3) và <i>ACCESS_CODES</i> (mỗi sếp một mã ≥16 ký tự).</li>'+
 '<li>Đưa cho từng sếp: <b>địa chỉ Worker</b> + <b>mã truy cập riêng</b>. Sếp nhập ở ô trên rồi bấm “Kiểm tra kết nối”.</li>'+
 '<li>Mất máy / nghỉ việc: xoá mã của sếp đó trong ACCESS_CODES rồi Deploy lại. Lộ khóa: vào Console xoá khóa, tạo khóa mới.</li></ol>'+
 '<p class="mu small">Chi tiết: tệp HUONG-DAN-API-CLAUDE.md trong kho mã. Tên menu trên Console có thể thay đổi theo thời gian.</p></details></div>'};
var _holeSVG6=typeof holeSVG=="function"?holeSVG:null;
if(_holeSVG6){holeSVG=function(){var s=_holeSVG6.apply(this,arguments),c=null;try{c=course(arguments[0])}catch(e){}
 var lab=c&&c.conf=="real"?"hình dáng minh hoạ · par/yard thật":c&&c.conf=="partial"?"hình dáng minh hoạ · par/yard một phần đã kiểm":"minh hoạ giả định";
 return s.replace(">minh hoạ giả định<",">"+lab+"<")}}
