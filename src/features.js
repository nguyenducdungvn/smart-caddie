/* ===== v3: mệnh & màu, cài đặt người dùng, chế độ tập trung, so sánh bạn chơi, đánh giá & mời chia sẻ ===== */
var CAN=["Giáp","Ất","Bính","Đinh","Mậu","Kỷ","Canh","Tân","Nhâm","Quý"],CHI=["Tý","Sửu","Dần","Mão","Thìn","Tỵ","Ngọ","Mùi","Thân","Dậu","Tuất","Hợi"];
var NAPAM=["Hải Trung Kim","Lư Trung Hỏa","Đại Lâm Mộc","Lộ Bàng Thổ","Kiếm Phong Kim","Sơn Đầu Hỏa","Giản Hạ Thủy","Thành Đầu Thổ","Bạch Lạp Kim","Dương Liễu Mộc","Tuyền Trung Thủy","Ốc Thượng Thổ","Tích Lịch Hỏa","Tùng Bách Mộc","Trường Lưu Thủy","Sa Trung Kim","Sơn Hạ Hỏa","Bình Địa Mộc","Bích Thượng Thổ","Kim Bạch Kim","Phú Đăng Hỏa","Thiên Hà Thủy","Đại Trạch Thổ","Thoa Xuyến Kim","Tang Đố Mộc","Đại Khê Thủy","Sa Trung Thổ","Thiên Thượng Hỏa","Thạch Lựu Mộc","Đại Hải Thủy"];
/* Màu theo quan niệm ngũ hành dân gian: màu bản mệnh + màu của hành tương sinh */
var THEME={
 "Thổ":{b:"#6E3F17",b2:"#B5782C",a:"#D7322E",sky:"#C9913F",hint:"vàng đất, nâu (bản mệnh); đỏ, cam (Hỏa sinh Thổ)"},
 "Kim":{b:"#4A5160",b2:"#8C96A8",a:"#C9A227",sky:"#A9B2C2",hint:"trắng, xám, bạc (bản mệnh); vàng, nâu đất (Thổ sinh Kim)"},
 "Thủy":{b:"#0B1F4D",b2:"#1F57B8",a:"#C3CAD6",sky:"#2D63C4",hint:"đen, xanh dương (bản mệnh); trắng, bạc (Kim sinh Thủy)"},
 "Mộc":{b:"#14532D",b2:"#2E8B57",a:"#1F57B8",sky:"#3A9A63",hint:"xanh lá (bản mệnh); đen, xanh dương (Thủy sinh Mộc)"},
 "Hỏa":{b:"#7F1D1D",b2:"#C0392B",a:"#7B3FA0",sky:"#D0533F",hint:"đỏ, hồng, tím (bản mệnh); xanh lá (Mộc sinh Hỏa)"}};
function menh(year,beforeTet){year=+year;if(!year||year<1900)return null;var y=(beforeTet===true||beforeTet==="1"||beforeTet===1)?year-1:year,i=((y-4)%60+60)%60,na=NAPAM[Math.floor(i/2)];
  return{can:CAN[i%10],chi:CHI[i%12],napam:na,hanh:na.split(" ").pop(),year:y}}
function curMenh(){var p=me();return menh(p.birth||1969,p.beforeTet)||menh(1969)}
function logoSVG(t){return'<svg viewBox="0 0 512 512" aria-hidden="true"><defs><clipPath id="lc"><circle cx="256" cy="246" r="168"/></clipPath></defs><rect width="512" height="512" rx="112" fill="'+t.b+'"/><circle cx="256" cy="246" r="168" fill="'+t.sky+'"/><g clip-path="url(#lc)" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="7"><ellipse cx="256" cy="246" rx="74" ry="168"/><ellipse cx="256" cy="246" rx="140" ry="168"/><path d="M88 186h336M88 120h336"/></g><g clip-path="url(#lc)"><path d="M60 330C150 262 250 268 330 300C380 320 420 300 460 284V440H60Z" fill="#3FA35B"/><path d="M60 372C170 318 300 330 460 352V440H60Z" fill="#2E8048"/></g><rect x="296" y="128" width="8" height="180" rx="4" fill="#fff"/><path d="M304 132L384 156L304 182Z" fill="'+t.a+'"/><circle cx="214" cy="318" r="22" fill="#fff"/><path d="M96 330A176 176 0 1 1 416 330" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/><path d="M120 404Q256 470 392 404" fill="none" stroke="'+t.a+'" stroke-width="12" stroke-linecap="round"/></svg>'}
function applyTheme(){var m=curMenh(),t=THEME[m.hanh],r=document.documentElement.style;r.setProperty("--b",t.b);r.setProperty("--b2",t.b2);r.setProperty("--r",t.a);
  $("#logo").innerHTML=logoSVG(t);var mt=document.querySelector('meta[name=theme-color]');if(mt)mt.content=t.b}

/* ---------- Cài đặt người dùng ---------- */
function vProf(){var p=me(),m=curMenh(),t=THEME[m.hanh];
  var h='<div class="card"><h2>⚙️ Cài đặt người dùng</h2><div class="pf"><div class="pfl">'+logoSVG(t)+'</div><div><b>'+esc(p.name)+'</b><br><span class="mu small">Sinh năm '+(p.birth||"?")+' · tuổi '+m.can+' '+m.chi+' · mệnh <b>'+m.hanh+'</b> ('+m.napam+')</span><br><span class="small">Màu hợp: '+t.hint+'</span><br><span class="small">HDC hiện tại: <b>'+p.hcp+'</b> · mục tiêu '+p.goal+'</span></div></div><button class="btn" data-a="editProf" data-x="'+p.id+'">✏️ Sửa thông tin của sếp</button><p class="mu small">Màu ứng dụng và logo đổi theo mệnh của người đang dùng (theo quan niệm ngũ hành dân gian, chỉ để tham khảo). Mặc định: mệnh Thổ – tuổi 1969. Sinh trước Tết âm lịch thì chọn "Có" để tính đúng tuổi âm.</p></div>';
  h+='<div class="card"><h2>👤 Các hồ sơ trên máy này</h2><p class="mu small">Mỗi sếp một hồ sơ, dữ liệu tách riêng. Anh Dũng chỉ ghi nhận thay khi sếp đồng ý.</p>';
  S.profiles.forEach(function(x){var mm=menh(x.birth||1969,x.beforeTet);h+='<div class="li"><div data-a="useProf" data-x="'+x.id+'"><b>'+esc(x.name)+'</b>'+(x.id==S.cur?' <span class="tag ok">đang dùng</span>':"")+'<small>'+(x.birth||"?")+' · mệnh '+mm.hanh+' · HDC '+x.hcp+'</small></div><button class="ic" data-a="editProf" data-x="'+x.id+'">✏️</button></div>'});
  return h+'<button class="btn g" data-a="editProf">+ Thêm hồ sơ</button></div>'}
A.editProf=function(x){var p=x?S.profiles.filter(function(v){return v.id==x})[0]:{name:"",birth:1969,beforeTet:"0",hcp:20,goal:95,tee:"W",tipOn:"1"};
  form(x?"Cài đặt người dùng":"Thêm hồ sơ",[{k:"name",l:"Tên hiển thị (VD: Sếp Hùng)"},{k:"birth",l:"Năm sinh (dương lịch)",t:"number"},{k:"beforeTet",l:"Sinh trước Tết âm lịch năm đó?",t:"select",o:[["0","Không"],["1","Có (tính tuổi năm trước)"]]},{k:"hcp",l:"Điểm HDC hiện tại",t:"number"},{k:"goal",l:"Mục tiêu điểm/trận",t:"number"},{k:"tee",l:"Tee hay đánh",t:"select",o:[["W","Trắng"],["Blue","Xanh"],["Red","Đỏ"],["Gold","Vàng"]]},{k:"tipOn",l:"Hiện lời mời chia sẻ sau trận",t:"select",o:[["1","Có (tối đa 1 lần/14 ngày)"],["0","Không hiện"]]},{k:"photo",l:"Ảnh đại diện",t:"photo"}],p,
  function(o){if(!o.name){toast("Cần nhập tên");return false}if(o.birth&&(o.birth<1920||o.birth>2015)){toast("Năm sinh chưa đúng");return false}
    if(x){for(var k in o)if(k!="photo")p[k]=o[k];if(o.photo)p.photo=o.photo;p.demo=false}
    else{var np={id:uid("p"),photo:""};for(var k2 in o)np[k2]=o[k2];if(!np.photo)np.photo="";S.profiles.push(np);var dp=S.profiles.filter(function(v){return v.demo})[0];
      if(dp){S.profiles=S.profiles.filter(function(v){return!v.demo});["rounds","upcoming","friends","caddies"].forEach(function(c){S[c]=S[c].filter(function(v){return v.pid!=dp.id})})}S.cur=np.id}},
  x&&S.profiles.length>1?function(){S.profiles=S.profiles.filter(function(v){return v.id!=x});["rounds","upcoming","friends","caddies"].forEach(function(c){S[c]=S[c].filter(function(v){return v.pid!=x})});S.cur=S.profiles[0].id}:null)};

/* ---------- So sánh bạn chơi ---------- */
function frStats(name){var r=mine("rounds").filter(function(r){return r.pl.some(function(p){return!p.me&&p.n==name})}),w=0,l=0,d=0,mt=[],ft=[];
  r.forEach(function(x){var a=tot(x,myScore(x)),b=tot(x,x.pl.filter(function(p){return!p.me&&p.n==name})[0]);mt.push(a);ft.push(b);if(a<b)w++;else if(a>b)l++;else d++});
  return{n:r.length,w:w,l:l,d:d,my:mt.length?avg(mt):null,fr:ft.length?avg(ft):null}}
function vFriends(){var fs=mine("friends"),tabs=S.groups.concat(["Tất cả"]),g=UI.fg||S.groups[0];if(tabs.indexOf(g)<0)g=tabs[0];
  var m=g=="Tất cả"?fs:fs.filter(function(f){return f.g==g}),all=mine("rounds").map(function(r){return tot(r,myScore(r))}),myAvg=all.length?Math.round(avg(all)):null;
  var h='<div class="card"><div class="lh"><h2>👥 So sánh với bạn chơi</h2><button class="btn sm" data-a="editFr">+ Thêm</button></div><div class="chips">'+tabs.map(function(t){return'<button class="chip'+(t==g?" on":"")+'" data-a="fGroup" data-x="'+esc(t)+'">'+esc(t)+'</button>'}).join("")+'</div>';
  var st=m.map(function(f){return[f,frStats(f.n)]}),withData=st.filter(function(x){return x[1].n});
  if(withData.length)h+=barChart(["Sếp"].concat(withData.map(function(x){return x[0].n.replace(/^(Anh|Chị|Ông|Bà) /,"").split(" (")[0].slice(0,9)})),[myAvg].concat(withData.map(function(x){return Math.round(x[1].fr)})),function(v){return v})+'<p class="mu small">Điểm trung bình (gậy/trận). Của sếp là TB mọi trận; của bạn là TB các trận chơi chung.</p>';
  h+='<div class="sc"><table class="cmp"><tr><th>Bạn chơi</th><th>Trận chung</th><th>Thắng</th><th>Thua</th><th>Hoà</th><th>Chênh TB</th></tr>'+(st.length?st.map(function(x){var s=x[1],dd=s.n?s.my-s.fr:null;return'<tr><td>'+esc(x[0].n)+'</td><td>'+s.n+'</td><td class="ok">'+s.w+'</td><td class="bad">'+s.l+'</td><td>'+s.d+'</td><td class="'+(dd==null?"":dd<0?"ok":dd>0?"bad":"")+'">'+(dd==null?"–":(dd<0?"Sếp hơn "+(-dd).toFixed(1):dd>0?"Sếp kém "+dd.toFixed(1):"Ngang"))+'</td></tr>'}).join(""):'<tr><td colspan="6" class="mu">Nhóm chưa có ai.</td></tr>')+'</table></div><p class="mu small">Thắng/thua tính theo tổng gậy (gross) trong các trận đã lưu có cả hai người.</p></div>';
  h+='<div class="card"><h2>Danh sách – '+esc(g)+'</h2>'+(m.length?m.map(frRow).join(""):'<p class="mu small">Chưa có ai.</p>')+'<div class="row2"><input placeholder="Tên nhóm mới" data-i="grpName"><button class="btn g" data-a="addGrp">+ Nhóm</button></div>'+(S.groups.indexOf(g)>1?'<button class="btn red" data-a="delGrp" data-x="'+esc(g)+'">Xoá nhóm '+esc(g)+'</button>':'')+'<p class="mu small">Nhóm "Bạn thân" và "Khách hàng thân" luôn có sẵn.</p></div>';return h}
A.fGroup=function(x){UI.fg=x;render()};
A.delGrp=function(x,b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Bấm lần nữa để xoá nhóm (người trong nhóm chuyển sang Bạn thân)";return}S.groups=S.groups.filter(function(g){return g!=x});S.friends.forEach(function(f){if(f.g==x)f.g=S.groups[0]});UI.fg=null;render()};

/* ---------- Chế độ tập trung ---------- */
var EST_MIN=270; /* ước tính 18 lỗ ~4 giờ 30 phút */
function focusOn(){return!!(S.focus&&S.focus.on&&Date.now()<S.focus.until)}
function setFocus(on,until){S.focus={on:on,until:until||0};if(on){UI.tab="play";UI.sub.play="live"}render()}
A.focusToggle=function(){if(focusOn()){setFocus(false);toast("Đã về chế độ bình thường")}else{var u=Date.now()+EST_MIN*60000;if(S.live){var t=S.live.time.split(":"),d=new Date();d.setHours(+t[0],+t[1],0,0);u=Math.max(Date.now()+30*60000,d.getTime()+EST_MIN*60000)}setFocus(true,u);toast("Chế độ tập trung: ẩn mục gây sao nhãng")}};
setInterval(function(){if(S&&S.focus&&S.focus.on&&Date.now()>=S.focus.until){S.focus.on=false;render();toast("Hết giờ ước tính – đã về chế độ bình thường")}},60000);
function focusBar(){var d=new Date(S.focus.until);return'<div class="fbar">🎯 <b>Chế độ tập trung</b> · tự tắt lúc '+pad(d.getHours())+':'+pad(d.getMinutes())+' <button class="btn sm" data-a="focusToggle">Về bình thường</button></div>'}

/* ---------- Đánh giá sau trận & mời chia sẻ ---------- */
var RATE1=[["1","😕","Chưa như ý"],["2","🙂","Tạm ổn"],["3","😊","Vui"],["4","🤩","Tuyệt vời"]],RATE2=[["1","😕","Cần cải thiện"],["2","🙂","Tạm được"],["3","😊","Hài lòng"],["4","🤩","Rất hài lòng"]];
function rateSheet(rid){var r=S.rounds.filter(function(x){return x.id==rid})[0];UI.rate={rid:rid,a:null,b:null};var cd=r&&r.cd?caddieName(r.cd):"";
  var h='<div class="sheet"><h2>⛳ Trận đã được lưu!</h2><p>Hôm nay sếp chơi <b>'+(r?tot(r,myScore(r)):"")+'</b> gậy. Em xin hỏi sếp hai câu thôi ạ:</p>'+
   '<p><b>1. Sếp thấy trận đấu hôm nay thế nào?</b></p><div class="rate" data-q="a">'+RATE1.map(function(x){return'<button data-a="rate" data-x="a|'+x[0]+'"><span>'+x[1]+'</span>'+x[2]+'</button>'}).join("")+'</div>'+
   '<p><b>2. PHATECO Caddie (em) phục vụ sếp có chu đáo không ạ?</b></p><div class="rate" data-q="b">'+RATE2.map(function(x){return'<button data-a="rate" data-x="b|'+x[0]+'"><span>'+x[1]+'</span>'+x[2]+'</button>'}).join("")+'</div>'+
   '<label>Góp ý cho em (không bắt buộc)<textarea id="fbTxt" rows="2" placeholder="VD: tư vấn lỗ 7 chưa đúng, nên thêm…"></textarea></label>'+
   (cd?'<p class="tip">🧢 Sếp nhớ gửi lời cảm ơn caddie <b>'+esc(cd)+'</b> nhé – ở sân golf, bồi dưỡng caddie sau trận là thông lệ quen thuộc.</p>':'')+
   '<div class="row2"><button class="btn g" data-a="rateSkip">Để sau</button><button class="btn" data-a="rateSend">Gửi đánh giá</button></div></div>';
  var m=$("#modal");m.innerHTML=h;m.className="on"}
A.rate=function(x,b){var p=x.split("|");UI.rate[p[0]]=+p[1];[].forEach.call(b.parentNode.children,function(e){e.classList.toggle("on",e==b)})};
A.rateSkip=function(){closeSheet();render()};
function tipAllowed(){var p=me();if(p.tipOn==="0")return false;var last=S.lastTipAsk||0;return Date.now()-last>14*864e5}
A.rateSend=function(){var R=UI.rate;if(!R.a||!R.b){toast("Sếp chọn giúp em cả hai mục ạ");return}
  S.feedback=S.feedback||[];S.feedback.push({rid:R.rid,pid:S.cur,date:today(),game:R.a,app:R.b,txt:($("#fbTxt").value||"").trim()});save();
  if(R.b==4&&tipAllowed()){S.lastTipAsk=Date.now();save();tipSheet(null);return}
  var msg=R.b<=2?"Em cảm ơn sếp đã góp ý thẳng thắn. Em sẽ sửa để lần sau phục vụ sếp tốt hơn ạ! 🙏":"Em cảm ơn sếp nhiều ạ! Chúc sếp nghỉ ngơi thật tốt, hẹn sếp trận sau. ⛳";
  $("#modal").innerHTML='<div class="sheet"><h2>🙏 Cảm ơn sếp</h2><p>'+msg+'</p><button class="btn big" data-a="closeSheet">Đóng</button></div>'};
/* 22/12/2026: thay lời mời cà phê bằng lời mời chia sẻ ứng dụng cho một người bạn quan tâm */
function appUrl(){return location.origin+location.pathname.replace(/index\.html$/,"")}
function tipSheet(){var m=$("#modal");m.innerHTML='<div class="sheet"><h2>🤩 Em cảm ơn sếp nhiều ạ!</h2><p>Được sếp chấm “Rất hài lòng” là niềm vui lớn của em.</p><p>Nếu thấy em có ích, sếp chia sẻ PHATECO Caddie cho một người bạn chơi golf quan tâm nhé.</p><p class="small"><b>'+esc(appUrl())+'</b></p><button class="btn big" data-a="shareApp">📤 Chia sẻ cho bạn</button><button class="btn g" data-a="copyApp">📋 Sao chép liên kết</button><button class="btn g big" data-a="tipLater">Để khi khác nhé 😊</button></div>';m.className="on"}
A.copyApp=function(){var t=appUrl();try{navigator.clipboard.writeText(t).then(function(){toast("Đã sao chép liên kết")},function(){toast(t)})}catch(e){toast(t)}};
A.shareApp=function(){if(navigator.share)navigator.share({title:document.title,url:appUrl()}).catch(function(){});else A.copyApp()};
A.tipLater=function(){$("#modal").innerHTML='<div class="sheet"><h2>😊 Dạ vâng ạ!</h2><p>Em cảm ơn sếp đã tin dùng PHATECO Caddie. Chúc sếp nghỉ ngơi thật tốt, hẹn sếp ở trận sau nhé!</p><button class="btn big" data-a="closeSheet">Đóng</button></div>'};
A.previewTip=function(){tipSheet(null)};
