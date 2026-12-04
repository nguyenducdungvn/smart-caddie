/* ===== v9 (04/12/2026): điều kiện hiện lời mời ủng hộ, hạn dùng mã kết nối AI + nút xin gia hạn, rà soát ===== */

/* ---------- 1. Lời mời ủng hộ: mặc định chỉ hiện khi Caddie (ứng dụng) "Rất hài lòng" VÀ trận đấu từ "Hài lòng" trở lên ---------- */
RATE1=[["1","😕","Chưa như ý"],["2","🙂","Tạm ổn"],["3","😊","Hài lòng"],["4","🤩","Tuyệt vời"]];
/* tipLv: "4" = mặc định (Caddie Rất hài lòng + trận ≥ Hài lòng) · "3" = Caddie từ Hài lòng trở lên (trận bất kỳ) */
function tipOk(R){var lv=+(me().tipLv||4);return lv>=4?(R.b>=4&&R.a>=3):(R.b>=3)}
function tipAllowed(){var p=me();if(p.tipOn==="0")return false;if(String(p.tipOn)==="14")return Date.now()-(S.lastTipAsk||0)>14*864e5;return true}
A.rateSend=function(){var R=UI.rate;if(!R.a||!R.b){toast("Sếp chọn giúp em cả hai mục ạ");return}
  S.feedback=S.feedback||[];S.feedback.push({rid:R.rid,pid:S.cur,date:today(),game:R.a,app:R.b,txt:($("#fbTxt").value||"").trim()});save();
  if(tipOk(R)&&tipAllowed()){S.lastTipAsk=Date.now();save();tipSheet(null);return}
  var msg=R.b<=2?"Em cảm ơn sếp đã góp ý thẳng thắn. Em sẽ sửa để lần sau phục vụ sếp tốt hơn ạ! 🙏":"Em cảm ơn sếp nhiều ạ! Chúc sếp nghỉ ngơi thật tốt, hẹn sếp trận sau. ⛳";
  $("#modal").innerHTML='<div class="sheet"><h2>🙏 Cảm ơn sếp</h2><p>'+msg+'</p><button class="btn big" data-a="closeSheet">Đóng</button></div>'};
var _ep9=A.editProf;A.editProf=function(){_ep9();var s=document.querySelector('#modal select[name="tipLv"]');
  if(s){var v=me().tipLv||"4";s.innerHTML='<option value="4">Caddie “Rất hài lòng” và trận từ “Hài lòng” (mặc định)</option><option value="3">Caddie từ “Hài lòng” trở lên</option>';s.value=v=="3"?"3":"4"}};

/* ---------- 2. Mã kết nối AI có hạn dùng (máy chủ trả về who/until) + xin gia hạn ---------- */
var CONTACT_EMAIL="nddung@phateco.com";
AI_MSG.expired="Mã kết nối đã hết hạn – bấm “Xin gia hạn” để gửi yêu cầu cho Dũng";
AI_MSG.own_key_bad="Khóa Claude API không đúng hoặc đã bị thu hồi";
function appLang(){return window.LANG||"vi"}
aiPost=function(url,payload,onP){return new Promise(function(ok,no){
  if(navigator.onLine===false){no({code:"offline"});return}
  payload.lang=appLang();if(window._aiWeb)payload.web=true;
  var body=JSON.stringify(payload),x=new XMLHttpRequest();x.open("POST",url);x.setRequestHeader("Content-Type","application/json");
  x.timeout=payload.web?200000:Math.min(240000,70000+Math.round(body.length/8));
  if(onP&&x.upload){x.upload.onprogress=function(e){if(e.lengthComputable)onP("up",Math.round(e.loaded/e.total*100),e.total)};x.upload.onload=function(){onP("wait")}}
  x.onload=function(){var d=null;try{d=JSON.parse(x.responseText)}catch(e){}
    if(d&&(d.until!==undefined||d.who)&&S.ai){S.ai.until=d.until||"";S.ai.who=d.who||"";S.ai.expired=d.error=="expired";save()}
    if(x.status>=200&&x.status<300&&d)ok(d);else no({code:(d&&d.error)||"http_"+x.status,detail:d&&d.detail})};
  x.onerror=function(){no({code:navigator.onLine===false?"offline":"network"})};x.ontimeout=function(){no({code:"timeout"})};
  if(onP)onP("up",0,body.length);x.send(body)})};
var _aiAsk9=aiAsk;aiAsk=function(p,o){return _aiAsk9(p,o).catch(function(e){if(e&&e.code=="expired"){if(S.ai){S.ai.expired=true;save()}if(!(o&&o.quiet))toast(AI_MSG.expired)}throw e})};
function aiDays(){var u=S.ai&&S.ai.until;if(!u)return null;return Math.floor((new Date(u+"T23:59:59")-Date.now())/864e5)}
function aiExpired(){return!!(S.ai&&S.ai.code&&(S.ai.expired||(aiDays()!==null&&aiDays()<0)))}
function renewText(){var a=S.ai||{},p=me();return"Xin gia hạn mã kết nối "+AI_NAME+". Người dùng: "+(p.name||"")+(a.who?". Tên mã: "+a.who:"")+(a.until?". Hạn cũ: "+fdate(a.until):"")+(a.code?". Mã kết thúc bằng …"+String(a.code).slice(-4):"")+". Mã máy: "+devId()+"."}
A.aiRenew=function(){var t=renewText(),tel=CONTACT_TEL,sub=encodeURIComponent("Gia hạn "+AI_NAME);
  try{var a=S.ai||{};if(a.code){var x=new XMLHttpRequest();x.open("POST",aiUrl().replace(/\/$/,"")+"/renew");x.setRequestHeader("Content-Type","application/json");x.send(JSON.stringify({code:a.code,dev:devId(),name:me().name||"",msg:t}))}}catch(e){}
  var m=$("#modal");m.innerHTML='<div class="sheet"><h2>📩 Xin gia hạn mã kết nối</h2><p class="small">Chọn một cách gửi cho <b>'+CONTACT_NAME+'</b>. Khi được gia hạn, sếp <b>không cần nhập lại mã</b> – dữ liệu trên máy giữ nguyên.</p>'+
    '<div class="tip small" style="white-space:pre-wrap">'+esc(t)+'</div>'+
    '<a class="btn" href="mailto:'+CONTACT_EMAIL+'?subject='+sub+'&body='+encodeURIComponent(t)+'">✉️ Gửi email ('+CONTACT_EMAIL+')</a>'+
    '<a class="btn g" href="sms:'+tel+'?&body='+encodeURIComponent(t)+'">💬 Gửi tin nhắn SMS</a>'+
    '<button class="btn g" data-a="renewZalo">🔵 Sao chép & mở Zalo</button>'+
    '<button class="btn g big" data-a="closeSheet">Đóng</button></div>';m.className="on"};
A.renewZalo=function(){var t=renewText();try{navigator.clipboard.writeText(t)}catch(e){}toast("Đã sao chép nội dung – dán vào khung chat Zalo");setTimeout(function(){location.href="https://zalo.me/"+CONTACT_TEL},400)};
function aiStatusHtml(){var a=S.ai||{};if(!a.code)return"";var d=aiDays(),h="";
  if(aiExpired())h='<p class="tip">⛔ Mã kết nối đã hết hạn'+(a.until?" ngày "+fdate(a.until):"")+'.</p>';
  else if(d!==null)h='<p class="mu small">Mã'+(a.who?" <b>"+esc(a.who)+"</b>":"")+' còn hạn đến <b>'+fdate(a.until)+'</b>'+(d<=7?" – còn "+(d+1)+" ngày":"")+'.</p>';
  if(aiExpired()||(d!==null&&d<=7))h+='<button class="btn" data-a="aiRenew">📩 Xin gia hạn</button>';
  else h+='<button class="btn g sm" data-a="aiRenew">📩 Xin gia hạn mã</button>';return h}
var _vAiSet9=vAiSet;vAiSet=function(){var h=_vAiSet9();return h.replace(/<\/div>$/,aiStatusHtml()+"</div>")};
var _vHome9=vHome;vHome=function(){var h=_vHome9(),d=aiDays();
  if(S.ai&&S.ai.code&&!(S.ai.mode=="own")&&(aiExpired()||(d!==null&&d<=7)))h='<div class="card hint"><b>'+(aiExpired()?"⛔ Mã kết nối AI đã hết hạn":"⏳ Mã kết nối AI sắp hết hạn ("+fdate(S.ai.until)+")")+'</b><p class="small">Bấm để gửi yêu cầu gia hạn cho '+CONTACT_NAME+'. Được gia hạn thì dùng tiếp ngay, không cần nhập lại mã.</p><button class="btn" data-a="aiRenew">📩 Xin gia hạn</button></div>'+h;
  return h};
/* Kiểm tra kết nối: đọc lại hạn dùng sau khi thử */
A.aiTest=function(x,b){b.textContent="Đang kiểm tra…";aiAsk("Trả lời đúng một từ: OK",{quiet:1}).then(function(){if(S.ai)S.ai.expired=false;save();toast(AI_NAME+" đã sẵn sàng");render();var bt=document.querySelector('[data-a="aiTest"]');if(bt)bt.textContent="✅ Kết nối tốt"},function(e){b.textContent="❌ "+aiMsg(e);if(e&&e.code=="expired")render()})};

/* ---------- 3. Rà soát ---------- */
/* Tiền tip hiển thị theo đơn vị đã lưu (VND hoặc USD qua PayPal) */
fbList=function(){var f=(S.feedback||[]).filter(function(x){return x.pid==S.cur});if(!f.length)return'<p class="mu small">Chưa có.</p>';return f.slice(-5).reverse().map(function(x){return'<div class="li"><div>'+fdate(x.date)+' · trận '+RATE1[x.game-1][2]+' · app '+RATE2[x.app-1][2]+(x.tip?' · ☕ '+(x.cur=="USD"?"$"+x.tip:x.tip.toLocaleString("vi-VN")+"đ"):"")+(x.txt?'<small>'+esc(x.txt)+'</small>':"")+'</div></div>'}).join("")};
/* HDC ước tính: dùng rating/slope của ĐÚNG tee đã đánh (trước đây luôn dùng tee Trắng → lệch với vHandicap khi sếp đánh tee Xanh).
   Rating/slope tee Xanh bổ sung theo vHandicap (ảnh màn hình lịch sử trận, tra 04/12/2026): Vân Trì AB 72/143 (khớp dữ liệu cũ),
   BRG Ruby Tree AB 71.6/134, Dragon B+C 72.1/134, Vinpearl Hải Phòng Marsh 73.9/141, Silk Path 73.9/147 (khớp dữ liệu cũ). */
var VHC_BLUE={VT:"72/143",DS:"71.6/134",DGLBC:"72.1/134",VPM:"73.9/141",SPDT:"73.9/147"};
var TEE_RE={W:/white|trắng|regular/i,Blue:/blue|xanh/i,Red:/red|ladies|pink|đỏ/i,Gold:/gold|vàng|yellow/i};
function teeCRS(cid,tee){var c=course(cid),s=null;if(tee=="Blue"&&VHC_BLUE[cid])s=VHC_BLUE[cid];
  else{var re=TEE_RE[tee]||TEE_RE.W,t=(c.tees||[]).filter(function(t){return re.test(t[0])})[0];s=t&&t[2]}
  var m=s&&String(s).match(/(\d+(?:[.,]\d+)?)\s*\/\s*(\d+)/);if(m)return{cr:+m[1].replace(",","."),sl:+m[2]};return tee!="W"?teeCRS(cid,"W"):null}
estHcp=function(){var d=[],hi=+me().hcp||0;mine("rounds").slice().sort(byDate).forEach(function(r){var m=myScore(r),c=course(r.cid),k=teeCRS(r.cid,r.tee||me().tee||"W");if(!isFull(r,m)||!k)return;
  var gross=sum(m.s.map(function(v,i){var si=c.si&&c.si[i]?c.si[i]:18,st=Math.floor(hi/18)+((hi%18)>=si?1:0);return Math.min(v,c.par[i]+2+st)}));d.push((113/k.sl)*(gross-k.cr))});
  d=d.slice(-20);var n=d.length;if(n<3)return null;var s=d.slice().sort(function(a,b){return a-b}),T={3:[1,-2],4:[1,-1],5:[1,0],6:[2,-1],7:[2,0],8:[2,0],9:[3,0],10:[3,0],11:[3,0],12:[4,0],13:[4,0],14:[4,0],15:[5,0],16:[5,0],17:[6,0],18:[6,0],19:[7,0],20:[8,0]}[n];
  return{v:Math.round((avg(s.slice(0,T[0]))+T[1])*10)/10,n:n}};
