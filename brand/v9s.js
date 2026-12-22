/* ===== Smart Caddie v9 (04/12/2026): 2 ngôn ngữ, khóa Claude API riêng của khách, xin gia hạn mã ===== */
var LANG_KEY="smart-caddie-lang";
var LANG=(function(){var v=null;try{v=localStorage.getItem(LANG_KEY)}catch(e){}if(v=="vi"||v=="en")return v;return/^vi/i.test(navigator.language||"vi")?"vi":"en"})();
window.LANG=LANG;
function isEN(){return LANG=="en"}
function setLang(l){try{localStorage.setItem(LANG_KEY,l)}catch(e){}location.reload()}
A.setLang=function(x){setLang(x)};
CONTACT_EMAIL="ndd.phateco@gmail.com";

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

