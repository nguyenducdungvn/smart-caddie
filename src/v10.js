/* ===== v10 (04/12/2026): sân chưa có trong danh sách → tìm trên mạng (AI + tìm kiếm web) hoặc đọc từ ảnh bảng điểm → người dùng xác nhận → tự bổ sung ===== */
var COURSE_JSON='Trả về DUY NHẤT JSON: {"found":true/false,"name":"tên ngắn của sân","club":"tên câu lạc bộ đầy đủ","area":"địa chỉ (xã/phường, tỉnh)","designer":"","year":"",'+
  '"combos":[{"label":"tên tổ hợp 18 lỗ, vd A+B hoặc River/Ocean (để trống nếu sân chỉ có 18 lỗ)","par":[18 số],"yards":[18 số – tee Trắng/White/Regular, nếu nguồn ghi mét thì đổi sang yard (×1,094)],"si":[18 số chỉ số khó hoặc null],"tees":[["tên tee",tổng yard,"rating/slope hoặc rỗng"]]}],'+
  '"notes":"ghi rõ chỗ nguồn mâu thuẫn, chỗ suy luận hoặc chưa chắc","sources":[{"title":"tên nguồn","url":"đường link"}]}. Không bịa số: thiếu thì để null. Mảng par/yards/si phải đủ 18 phần tử theo thứ tự lỗ 1→18.';
function coursePromptWeb(q,area){return'Tìm trên internet thông tin sân golf "'+q+'"'+(area?" ở "+area:"")+' tại Việt Nam (sân có thể có tên tiếng Anh/tên cũ khác). Ưu tiên bảng điểm (scorecard) chính thức của sân, rồi GolfPass, Hole19, 18Birdies, Golfasian, vHandicap. Cộng kiểm tổng par và tổng yard với nguồn. Nếu sân 27/36 lỗ, liệt kê các tổ hợp 18 lỗ tìm được (tối đa 3). Không tìm thấy thì found=false. '+COURSE_JSON}
function coursePromptImg(){return'Đây là ảnh bảng điểm golf. Chỉ đọc phần THÔNG TIN SÂN in sẵn (bỏ qua điểm của người chơi): tên sân/câu lạc bộ, hàng PAR, hàng YARD của tee Trắng/White/Regular (không có thì lấy tee gần nhất và ghi tên tee vào "tees"), hàng HANDICAP/HDCP/S.I. (chỉ số khó), rating/slope nếu có in. Cột OUT/IN/TOTAL không phải là lỗ. combos có đúng 1 phần tử; sources để rỗng. '+COURSE_JSON}
function numList(v,n){var a=(Array.isArray(v)?v:String(v||"").split(/[,;\s]+/)).map(function(x){return x===null||x===""?null:Math.round(+x)});return a.length==n&&a.every(function(x){return x!=null&&!isNaN(x)})?a:null}
function courseOk(cb){var p=numList(cb.par,18),y=numList(cb.yards,18);return!!(p&&y&&p.every(function(x){return x>=3&&x<=6})&&y.every(function(x){return x>=50&&x<=750}))}
function courseNameTaken(n){n=fold(n);var a=allCourses();return Object.keys(a).filter(function(k){var m=fold(a[k].n),c=fold(a[k].club||"");return m==n||c==n||(n.length>5&&(m.indexOf(n)>=0||c.indexOf(n)>=0))})}
function fold(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d").replace(/[^a-z0-9]+/g," ").trim()}

/* Mở form tìm sân */
A.findCourse=function(x){var q=x&&x!="1"?x:"";var m=$("#modal");
  m.innerHTML='<div class="sheet"><h2>🔎 Tìm sân mới</h2><p class="small">Nhập tên sân (tiếng Việt hoặc tiếng Anh). '+(aiReady()?AI_NAME+' sẽ tìm trên internet scorecard, par, yard, chỉ số khó; sếp kiểm tra rồi bấm xác nhận để thêm vào danh sách.':'<b>Chưa kết nối AI</b> – em mở trang tìm kiếm để sếp tự xem scorecard rồi nhập tay.')+'</p>'+
   '<label>Tên sân<input id="fcQ" value="'+esc(q)+'" placeholder="VD: Sono Felice Hải Phòng"></label><label>Tỉnh/thành (không bắt buộc)<input id="fcArea" placeholder="VD: Hải Phòng"></label>'+
   (aiReady()?'<button class="btn big" data-a="fcGo">🔎 Tìm trên mạng</button>':'')+'<button class="btn g" data-a="fcGoogle">🌐 Mở Google tìm scorecard</button><button class="btn g" data-a="fcManual">✍️ Nhập tay từ scorecard</button>'+
   '<p class="mu small">Mỗi lần tìm bằng AI tốn khoảng vài nghìn đồng phí Claude (gồm phí tìm kiếm web).</p><button class="btn g big" data-a="closeSheet">Đóng</button></div>';m.className="on";setTimeout(function(){var i=$("#fcQ");if(i&&!q)i.focus()},50)};
A.fcGoogle=function(){var q=($("#fcQ").value||"").trim();window.open("https://www.google.com/search?q="+encodeURIComponent(q+" golf scorecard par yard"),"_blank","noopener")};
A.fcManual=function(){closeSheet();A.addCourse()};
A.fcGo=function(x,b){var q=($("#fcQ").value||"").trim(),area=($("#fcArea").value||"").trim();if(q.length<3){toast("Nhập tên sân giúp em");return}
  var dup=courseNameTaken(q);if(dup.length&&!b.dataset.ok){b.dataset.ok=1;toast("Đã có sân gần giống: "+dup.map(function(k){return course(k).n}).join(", ")+" – bấm lần nữa nếu vẫn muốn tìm");return}
  b.disabled=true;b.textContent="🔎 "+AI_NAME+" đang tìm trên mạng… (30–90 giây)";
  aiAsk(coursePromptWeb(q,area),{json:true,web:true,tier:"complex"}).then(function(o){courseConfirm(o.json||{},"web",q)},function(e){b.disabled=false;b.textContent="🔎 Tìm lại";toast(e&&e.code=="bad_json"?"Chưa đọc được kết quả – thử lại":aiMsg(e))})};
/* Lấy thông tin sân từ ảnh bảng điểm đang mở */
A.courseFromImg=function(x,b){var d=UI.scan;if(!d||!d.img)return;if(!aiReady()){toast(AI_MSG.not_set);return}b.disabled=true;b.textContent="🏌️ Đang đọc thông tin sân trên phiếu…";
  aiAsk(coursePromptImg(),{images:[d.img],json:true,tier:"complex"}).then(function(o){b.disabled=false;b.textContent="🏌️ Lấy thông tin sân từ ảnh này";courseConfirm(o.json||{},"img",d.newCourse||"")},function(e){b.disabled=false;b.textContent="🏌️ Lấy thông tin sân từ ảnh này";toast(aiMsg(e))})};

/* Bảng xác nhận: sửa được từng ô; bấm "Đúng, thêm sân" mới lưu */
function courseConfirm(r,kind,q){UI.fc={r:r,kind:kind};var cbs=(r.combos||[]).slice(0,3),m=$("#modal");
  if(!r.found&&kind=="web"||!cbs.length){m.innerHTML='<div class="sheet"><h2>😕 Chưa tìm thấy</h2><p>'+AI_NAME+' chưa tìm được scorecard của “'+esc(q||r.name||"")+'”. '+(r.notes?esc(r.notes):"")+'</p><button class="btn" data-a="findCourse" data-x="'+esc(q||"")+'">🔎 Tìm với tên khác</button><button class="btn g" data-a="fcManual">✍️ Nhập tay</button><button class="btn g big" data-a="closeSheet">Đóng</button></div>';m.className="on";return}
  var h='<div class="sheet"><h2>✅ Sếp kiểm tra thông tin sân</h2><p class="small">'+(kind=="web"?"Tìm được trên internet – <b>số liệu chưa được sân xác nhận</b>. ":"Đọc từ ảnh bảng điểm. ")+'Sửa ô nào chưa đúng, bỏ chọn tổ hợp không cần, rồi bấm <b>Đúng, thêm sân</b>.</p>'+
   '<label>Tên câu lạc bộ<input id="fcClub" value="'+esc(r.club||r.name||q||"")+'"></label><label>Địa điểm<input id="fcAr" value="'+esc(r.area||"")+'"></label>';
  cbs.forEach(function(cb,k){var ok=courseOk(cb),ps=numList(cb.par,18),ys=numList(cb.yards,18);
    h+='<div class="card" style="margin:10px 0"><label class="chk" style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" style="width:22px;height:22px;margin:0" id="fcOn'+k+'" '+(ok?"checked":"")+'> <b>Thêm tổ hợp này</b></label>'+
     '<label>Tên hiển thị<input id="fcN'+k+'" value="'+esc((r.name||r.club||q||"Sân mới")+(cb.label?" – "+cb.label:""))+'"></label>'+
     '<label>Par 18 lỗ'+(ps?" (tổng "+sum(ps)+")":" ⚠️ chưa đủ 18 số")+'<input id="fcP'+k+'" value="'+esc((cb.par||[]).join(","))+'"></label>'+
     '<label>Yard 18 lỗ'+(ys?" (tổng "+sum(ys).toLocaleString("vi-VN")+")":" ⚠️ chưa đủ 18 số")+'<input id="fcY'+k+'" value="'+esc((cb.yards||[]).join(","))+'"></label>'+
     '<label>Chỉ số khó (không bắt buộc)<input id="fcS'+k+'" value="'+esc((cb.si||[]).filter(function(v){return v!=null}).join(","))+'"></label>'+
     '<label>Tee (tên, tổng yard, rating/slope – mỗi tee một dòng)<textarea id="fcT'+k+'" rows="3">'+esc((cb.tees||[]).map(function(t){return(t||[]).join(", ")}).join("\n"))+'</textarea></label></div>'});
  if(r.notes)h+='<p class="tip small">📝 '+esc(r.notes)+'</p>';
  var src=(r.sources||[]).filter(function(s){return s&&(s.url||s.title)});
  if(src.length)h+='<p class="small"><b>Nguồn:</b></p><ul class="small">'+src.map(function(s){var u=String(s.url||"");return'<li>'+(/^https?:\/\//.test(u)?'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(s.title||u)+'</a>':esc(s.title||""))+'</li>'}).join("")+'</ul>';
  h+='<button class="btn big" data-a="fcSave">✅ Đúng, thêm sân</button><button class="btn g big" data-a="closeSheet">Không đúng – bỏ qua</button></div>';m.innerHTML=h;m.className="on"}
A.fcSave=function(){var F=UI.fc;if(!F)return;var r=F.r,cbs=(r.combos||[]).slice(0,3),club=($("#fcClub").value||"").trim(),area=($("#fcAr").value||"").trim(),added=[],bad=[];
  S.customCourses=S.customCourses||{};
  cbs.forEach(function(cb,k){if(!$("#fcOn"+k).checked)return;var n=($("#fcN"+k).value||"").trim(),par=numList($("#fcP"+k).value,18),y=numList($("#fcY"+k).value,18),si=numList($("#fcS"+k).value,18);
    if(!n||!courseOk({par:par,yards:y})){bad.push(n||("tổ hợp "+(k+1)));return}
    var tees=($("#fcT"+k).value||"").split("\n").map(function(l){var p=l.split(",").map(function(x){return x.trim()});return p[0]?[p[0],+String(p[1]||"").replace(/\D/g,"")||sum(y),p.slice(2).join(",")]:null}).filter(Boolean);
    if(!tees.some(function(t){return/white|trắng|regular/i.test(t[0])}))tees.push(["White",sum(y),""]);
    var id=uid("C");S.customCourses[id]={n:n,club:club||n,area:area,des:r.designer||"",yr:r.year||"",par:par,y:y,si:si&&si.every(function(v){return v>=1&&v<=18})?si:null,tees:tees,
      conf:F.kind=="img"?"real":"partial",note:(F.kind=="img"?"Lấy từ ảnh bảng điểm in của sân, người dùng đã kiểm tra ngày "+fdate(today())+".":"Tìm trên internet bằng AI ngày "+fdate(today())+", người dùng đã xác nhận – nên đối chiếu bảng điểm in của sân.")+(r.notes?" "+String(r.notes).slice(0,300):""),
      src:(r.sources||[]).filter(function(s){return s&&(s.title||s.url)}).slice(0,5).map(function(s){return[String(s.title||s.url).slice(0,120),/^https?:\/\//.test(s.url||"")?s.url:""]}).concat(F.kind=="img"?[["Bảng điểm in (ảnh người dùng chụp)",""]]:[]),added:today()};
    added.push(id)});
  if(bad.length&&!added.length){toast("Chưa đủ 18 par/yard hợp lệ: "+bad.join(", "));return}
  save();UI.fc.added=added;if(UI.scan&&added.length){UI.scan.cid=added[0];UI.scan.newCourse=""}else if(added.length){UI.cid=added[0];UI.hole=0}
  var t=added.map(function(id){return course(id).n}).join(", ");
  $("#modal").innerHTML='<div class="sheet"><h2>⛳ Đã thêm sân</h2><p>'+esc(t)+(bad.length?'<br><span class="mu small">Bỏ qua (thiếu số liệu): '+esc(bad.join(", "))+'</span>':'')+'</p><p class="small">Sân mới chỉ có trên máy này. Gửi cho '+CONTACT_NAME+' để bổ sung vào danh sách chung của mọi người:</p>'+
   '<a class="btn g" href="mailto:'+CONTACT_EMAIL+'?subject='+encodeURIComponent("Bổ sung sân: "+t)+'&body='+encodeURIComponent(courseShareText(added))+'">📤 Gửi '+CONTACT_NAME+' bổ sung vào danh sách chung</a><button class="btn big" data-a="fcDone">Xong</button></div>'};
A.fcDone=function(){closeSheet();render()};
function courseShareText(ids){return ids.map(function(id){var c=course(id);return JSON.stringify({n:c.n,club:c.club,area:c.area,par:c.par,y:c.y,si:c.si,tees:c.tees,note:c.note,src:c.src})}).join("\n\n").slice(0,1800)}

/* Nút ở tab Sân và ở màn Ghi bảng điểm */
var _vCourse10=vCourse;vCourse=function(){var h=_vCourse10();var btn='<div class="row2"><button class="btn g" data-a="findCourse">🔎 Tìm sân mới</button><button class="btn g" data-a="addCourse">✍️ Nhập tay</button></div>';
  var c=course(UI.cid);if(c&&c.added)h=h.replace('<div class="card">','<div class="card"><p class="tip small">🆕 Sân do sếp thêm ngày '+fdate(c.added)+' – '+esc(c.note||"")+' <button class="lnk" data-a="delCourse" data-x="'+UI.cid+'">Xoá sân này</button></p>');
  return btn+h};
A.delCourse=function(id,b){if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Bấm lần nữa để xoá";return}var used=S.rounds.some(function(r){return r.cid==id})||S.upcoming.some(function(u){return u.cid==id});
  if(used){toast("Sân đã có trận trong lịch sử – không xoá được");return}delete S.customCourses[id];UI.cid="SLS";save();render()};
var _vScan10=vScan;vScan=function(){var h=_vScan10(),d=UI.scan;if(!d||!d.img)return h;
  var card='<div class="card"><p class="small">🏌️ Sân trên phiếu '+(d.newCourse?'là <b>'+esc(d.newCourse)+'</b> – <b>chưa có trong danh sách</b>':'không có trong danh sách?')+'</p><div class="row2">'+
    (aiReady()?'<button class="btn g" data-a="courseFromImg">🏌️ Lấy thông tin sân từ ảnh này</button>':'')+'<button class="btn g" data-a="findCourse" data-x="'+esc(d.newCourse||"1")+'">🔎 Tìm sân mới</button></div></div>';
  var i=h.indexOf('<div class="card">',10);return i>0?h.slice(0,i)+card+h.slice(i):h+card};
/* Đọc ảnh bảng điểm: xin thêm tên sân in trên phiếu để biết sân mới */
var _scanPrompt10=scanPrompt;scanPrompt=function(d){return _scanPrompt10(d)+' Thêm trường "course_name": tên sân/câu lạc bộ in trên phiếu (kể cả khi course=null).'};
function courseNameHook(p,o,r){if(o&&o.images&&/course_name/.test(p)){var d=UI.scan;return r.then(function(x){var j=x&&x.json;if(d&&j&&!j.course&&j.course_name){var dup=courseNameTaken(j.course_name);if(dup.length==1)d.cid=dup[0];else{d.newCourse=String(j.course_name).slice(0,60);toast("Sân “"+d.newCourse+"” chưa có trong danh sách – bấm 🔎 Tìm sân mới")}}return x})}return r}
/* o.web = cho Claude tìm kiếm web (máy chủ thêm công cụ web_search); cờ _aiWeb được aiPost đọc trong cùng lượt gọi */
var _aiAsk10=aiAsk;aiAsk=function(p,o){var r;window._aiWeb=!!(o&&o.web);try{r=_aiAsk10(p,o)}finally{window._aiWeb=false}return courseNameHook(p,o,r)};
