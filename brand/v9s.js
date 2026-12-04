/* ===== Smart Caddie v9 (04/12/2026): 2 ngôn ngữ, tip PayPal (tiếng Anh), khóa Claude API riêng của khách, xin gia hạn mã ===== */
var LANG_KEY="smart-caddie-lang";
var LANG=(function(){var v=null;try{v=localStorage.getItem(LANG_KEY)}catch(e){}if(v=="vi"||v=="en")return v;return/^vi/i.test(navigator.language||"vi")?"vi":"en"})();
window.LANG=LANG;
function isEN(){return LANG=="en"}
function setLang(l){try{localStorage.setItem(LANG_KEY,l)}catch(e){}location.reload()}
A.setLang=function(x){setLang(x)};
CONTACT_EMAIL="ndd.phateco@gmail.com";
var PAYPAL_EMAIL="ndd.phateco@gmail.com";

/* ---------- Nút đổi ngôn ngữ ở đầu trang + trong Cài đặt ---------- */
(function(){function put(){var hd=document.querySelector("header");if(!hd||document.getElementById("langBtn"))return;var b=document.createElement("button");b.id="langBtn";b.className="fb";b.title=isEN()?"Tiếng Việt":"English";b.textContent=isEN()?"VI":"EN";b.style.cssText="margin-left:auto;padding:7px 9px;font-weight:700";var fb=document.getElementById("focusBtn");if(fb)fb.style.marginLeft="0";
    var st=document.createElement("style");st.textContent="@media(max-width:420px){header{gap:7px;padding-left:10px;padding-right:10px}header h1{font-size:14px;white-space:normal;max-width:104px}#logo svg{width:32px;height:32px}}";document.head.appendChild(st);b.onclick=function(){setLang(isEN()?"vi":"en")};hd.insertBefore(b,document.getElementById("focusBtn"));document.documentElement.lang=LANG}
  if(document.readyState=="loading")document.addEventListener("DOMContentLoaded",put);else put()})();
var _vMore9s=vMore;vMore=function(){var h=_vMore9s();if(UI.sub.more!="menu")return h;
  return'<div class="card"><h2>🌐 Ngôn ngữ / Language</h2><div class="seg"><button class="'+(isEN()?"":"on")+'" data-a="setLang" data-x="vi">Tiếng Việt</button><button class="'+(isEN()?"on":"")+'" data-a="setLang" data-x="en">English</button></div></div>'+h};

/* ---------- Trả lời AI bằng tiếng Anh khi giao diện tiếng Anh ---------- */
/* (đặt ở cuối phần khóa riêng để bọc ngoài cùng) */

/* ---------- Khóa Claude API riêng của khách (chỉ lưu trên máy này, không nằm trong tệp sao lưu) ---------- */
var OWN_KEY="smart-caddie-own-key";
function ownKey(){try{return localStorage.getItem(OWN_KEY)||""}catch(e){return""}}
function setOwnKey(v){try{if(v)localStorage.setItem(OWN_KEY,v);else localStorage.removeItem(OWN_KEY)}catch(e){toast("Không lưu được khóa trên máy này")}}
function useOwn(){return!!(S.ai&&S.ai.mode=="own"&&ownKey())}
var OWN_MODELS=[["claude-sonnet-5-5","Claude Sonnet 5.5 (khuyên dùng)"],["claude-opus-5-5","Claude Opus 5.5 (đọc chữ viết tay tốt hơn, đắt hơn)"],["claude-haiku-5-5","Claude Haiku 5.5 (rẻ, nhanh)"]];
aiReady=function(){return!!(CAP.ai||useOwn()||(S.ai&&S.ai.mode!="own"&&S.ai.code))};
function aiDirect(prompt,opt){opt=opt||{};var onP=opt.onProgress;return new Promise(function(ok,no){
  if(navigator.onLine===false){no({code:"offline"});return}
  var imgs=(opt.images||[]).map(b64),content=imgs.map(function(d){return{type:"image",source:{type:"base64",media_type:d.indexOf("iVBOR")==0?"image/png":"image/jpeg",data:d}}});
  content.push({type:"text",text:prompt+(opt.json?"\n\nChỉ trả về JSON hợp lệ, không thêm chữ nào khác, không dùng ```.":"")});
  var req={model:(S.ai&&S.ai.model)||OWN_MODELS[0][0],max_tokens:imgs.length||opt.web?4000:2000,
    system:isEN()?"You are a golf caddie assistant. Reply in English. When reading a scorecard photo: read every cell carefully, never invent numbers; mark unsure cells as unsure.":"Bạn là trợ lý caddie golf, trả lời tiếng Việt. Khi đọc ảnh bảng điểm: đọc cẩn thận từng ô, không bịa số; ô không chắc thì đánh dấu là chưa chắc.",
    messages:[{role:"user",content:content}]};
  if(opt.web)req.tools=[{type:"web_search_20250305",name:"web_search",max_uses:5}];
  var turns=0,parts=[];function send(){var body=JSON.stringify(req);
  var x=new XMLHttpRequest();x.open("POST","https://api.anthropic.com/v1/messages");
  x.setRequestHeader("content-type","application/json");x.setRequestHeader("x-api-key",ownKey());x.setRequestHeader("anthropic-version","2023-06-01");x.setRequestHeader("anthropic-dangerous-direct-browser-access","true");
  x.timeout=opt.web?200000:Math.min(240000,70000+Math.round(body.length/8));
  if(onP&&x.upload){x.upload.onprogress=function(e){if(e.lengthComputable)onP("up",Math.round(e.loaded/e.total*100),e.total)};x.upload.onload=function(){onP("wait")}}
  x.onload=function(){var d=null;try{d=JSON.parse(x.responseText)}catch(e){}
    if(x.status>=200&&x.status<300&&d)parts=parts.concat(d.content||[]);if(x.status>=200&&x.status<300&&d&&d.stop_reason=="pause_turn"&&turns++<2){req.messages=req.messages.concat([{role:"assistant",content:d.content}]);send();return}
    if(x.status>=200&&x.status<300&&d){ok({text:parts.filter(function(c){return c.type=="text"}).map(function(c){return c.text}).join(opt.web?"":"\n"),stop:d.stop_reason});return}
    var det=d&&d.error&&d.error.message||"";no({code:x.status==401||x.status==403?"own_key_bad":x.status==400&&/credit|billing/i.test(det)?"own_no_credit":"upstream_"+x.status,detail:det})};
  x.onerror=function(){no({code:navigator.onLine===false?"offline":"network"})};x.ontimeout=function(){no({code:"timeout"})};
  if(onP)onP("up",0,body.length);x.send(body)}send()})}
AI_MSG.own_no_credit="Tài khoản Claude của bạn hết tiền trả trước (Billing) – nạp thêm trên platform.claude.com";
var _aiAskOwn=aiAsk;aiAsk=function(p,o){if(CAP.ai||!useOwn())return _aiAskOwn(p,o);o=o||{};
  return courseNameHook(p,o,aiDirect(p,o).then(function(d){if(o.json)return{json:pickJSON(d.text),stop:d.stop};return d})
    .catch(function(e){if(e&&/^own_/.test(e.code)&&!o.quiet)toast(aiMsg(e));throw e}))};
var _aiAskL=aiAsk;aiAsk=function(p,o){if(isEN()&&!(o&&o.json))p=p+"\n\nIMPORTANT: The user reads English. Reply entirely in English (keep golf club names and numbers).";return _aiAskL(p,o)};
var _oc9s=onChange;onChange=function(k,el){
  if(k=="ownKey"){var v=el.value.trim();if(v&&!/^sk-ant-/.test(v)){toast("Khóa Claude API thường bắt đầu bằng sk-ant-");}setOwnKey(v);S.ai=S.ai||{};S.ai.mode=v?"own":S.ai.mode;save();toast(v?"Đã lưu khóa trên máy này":"Đã xoá khóa");render();return}
  if(k=="ai.model"){S.ai=S.ai||{};S.ai.model=el.value;save();toast("Đã lưu");return}
  return _oc9s(k,el)};
A.aiMode=function(x){S.ai=S.ai||{};S.ai.mode=x;save();render()};
A.ownKeyDel=function(){setOwnKey("");if(S.ai)S.ai.mode="code";save();toast("Đã xoá khóa khỏi máy này");render()};
var _vAiSetS=vAiSet;vAiSet=function(){var a=S.ai||{},own=a.mode=="own";
  var h='<div class="card"><h2>🔌 Cách kết nối AI</h2><div class="seg"><button class="'+(own?"":"on")+'" data-a="aiMode" data-x="code">Mã kết nối của Dũng</button><button class="'+(own?"on":"")+'" data-a="aiMode" data-x="own">Khóa Claude API của tôi</button></div></div>';
  if(!own)return h+_vAiSetS();
  var k=ownKey();
  return h+'<div class="card"><h2>🔑 Khóa Claude API của bạn</h2>'+
   '<p class="small">Dùng khóa của chính bạn: chi phí tính vào tài khoản Claude của bạn, không giới hạn lượt theo ngày. Tạo khóa tại <a href="https://platform.claude.com" target="_blank" rel="noopener">platform.claude.com</a> → API keys.</p>'+
   '<label>Khóa Claude API<input data-c="ownKey" type="password" autocomplete="off" placeholder="sk-ant-…" value="'+esc(k)+'"></label>'+
   '<label>Model'+sel("ai.model",OWN_MODELS,a.model||OWN_MODELS[0][0])+'</label>'+
   '<button class="btn g" data-a="aiTest">Kiểm tra kết nối</button>'+(k?'<button class="btn g" data-a="ownKeyDel">🗑️ Xoá khóa khỏi máy này</button>':'')+
   '<p class="tip small">🔒 Khóa chỉ lưu trên điện thoại này, <b>không</b> nằm trong tệp sao lưu và không gửi qua máy chủ của Smart Caddie – ứng dụng gọi thẳng tới Claude. Ai cầm máy đã mở khoá vẫn xem được khóa: nên đặt <b>hạn mức chi tiêu</b> (Limits) trên Console và thu hồi khóa ngay nếu mất máy.</p>'+
   '<p class="mu small">Trạng thái: '+(k?"đã nhập khóa riêng":"chưa nhập khóa")+'</p></div>'};
var _vHomeS=vHome;vHome=function(){return _vHomeS()};

/* ---------- Tip qua PayPal khi giao diện tiếng Anh ---------- */
var _tipSheetVN=tipSheet;
tipSheet=function(amt){if(!isEN()||UI.vnTip)return _tipSheetVN(amt);UI.ptip=amt;
  var opts=[[3,"☕ $3","A coffee"],[5,"☕☕ $5","Coffee for the group"],[10,"🥪 $10","Breakfast before the round"]];
  var h='<div class="sheet tipS"><h2>🤩 Thank you so much!</h2><p>Your “Very satisfied” rating made my day. Smart Caddie is built and looked after by <b>Dũng</b> in his spare time.</p><p>If the app helps your game, you can <b>buy Dũng a coffee</b> via PayPal. <i>Completely optional</i> – your kind rating is already a reward.</p>'+
   '<div class="amts">'+opts.map(function(a){return'<button class="'+(amt==a[0]?"on":"")+'" data-a="ppAmt" data-x="'+a[0]+'"><b>'+a[1]+'</b><small>'+a[2]+'</small></button>'}).join("")+'<button class="'+(amt&&opts.every(function(a){return a[0]!=amt})?"on":"")+'" data-a="ppAmt" data-x="custom"><b>✍️ Your choice</b><small>Enter amount</small></button></div>';
  if(UI.ppCustom)h+='<label>Amount (USD)<input id="ppIn" inputmode="decimal" placeholder="e.g. 7" value="'+(amt||"")+'"></label><button class="btn g" data-a="ppCustomOk">Confirm amount</button>';
  if(amt){var url="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business="+encodeURIComponent(PAYPAL_EMAIL)+"&item_name="+encodeURIComponent("Coffee for Smart Caddie developer")+"&amount="+amt.toFixed(2)+"&currency_code=USD&no_shipping=1";
    h+='<div class="tip"><b>$'+amt.toFixed(2)+' USD</b> → PayPal: '+PAYPAL_EMAIL+'</div><a class="btn big" target="_blank" rel="noopener" href="'+url+'">💙 Pay with PayPal</a>'+
    '<p class="mu small">Prefer the PayPal app? Choose “Send” and paste this email:</p><button class="btn g" data-a="ppCopy">📋 Copy PayPal email</button>'+
    '<button class="btn g" data-a="ppDone">I have sent it ✓</button>'}
  h+='<button class="lnk" data-a="vnTip">🇻🇳 Vietnamese bank transfer (VietQR) instead</button><button class="btn g big" data-a="tipLater">Thanks, maybe next time 😊</button></div>';
  var m=$("#modal");m.innerHTML=h;m.className="on"};
A.ppAmt=function(x){if(x=="custom"){UI.ppCustom=1;tipSheet(UI.ptip);return}UI.ppCustom=0;tipSheet(+x)};
A.ppCustomOk=function(){var v=parseFloat(String($("#ppIn").value||"").replace(",","."));if(!v||v<1||v>500){toast("Please enter an amount between $1 and $500");return}tipSheet(Math.round(v*100)/100)};
A.ppCopy=function(){var t=PAYPAL_EMAIL;try{navigator.clipboard.writeText(t).then(function(){toast("Copied "+t)},function(){toast(t)})}catch(e){toast(t)}};
A.ppDone=function(){if(S.feedback&&S.feedback.length){var f=S.feedback[S.feedback.length-1];f.tip=UI.ptip;f.cur="USD"}save();$("#modal").innerHTML='<div class="sheet"><h2>💛 Thank you!</h2><p>Your support keeps Smart Caddie improving. Wishing you good health and great rounds!</p><button class="btn big" data-a="closeSheet">Close</button></div>'};
A.vnTip=function(){UI.vnTip=1;_tipSheetVN(null)};
var _cs9=closeSheet;closeSheet=function(){UI.vnTip=0;UI.ppCustom=0;UI.tipCustom=0;_cs9()};
A.closeSheet=function(){closeSheet()};
A.previewTip=function(){UI.vnTip=0;tipSheet(null)};
