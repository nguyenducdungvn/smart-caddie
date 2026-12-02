var APP_VER="__VER__";
/* ===== v8 (03/12/2026): ảnh & AI chạy được khi mạng yếu, cắt ảnh khuôn mặt / bảng điểm, giữ vị trí cuộn, hướng dẫn sử dụng ===== */

/* ---------- 1. Đọc ảnh an toàn (HEIC, ảnh xoay, ảnh rất lớn) ---------- */
function netSlow(){var c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;return!!(c&&(c.saveData||/(^|-)(2g|3g)$/.test(c.effectiveType||"")||(c.downlink&&c.downlink<1.5)))}
/* Mức ảnh gửi AI: 0 = bình thường, 1 = mạng yếu, 2 = gửi lại sau khi lỗi mạng */
var IMG_LV=[{max:1568,kb:450},{max:1280,kb:240},{max:1024,kb:140}];
function imgLevel(){return netSlow()?1:0}
function loadImg(file){return new Promise(function(ok,no){
  function viaImg(){var u=URL.createObjectURL(file),im=new Image();im.onload=function(){ok(im)};im.onerror=function(){URL.revokeObjectURL(u);no({code:"decode"})};im.src=u}
  try{if(window.createImageBitmap){createImageBitmap(file,{imageOrientation:"from-image"}).then(ok,viaImg);return}}catch(e){}viaImg()})}
function imW(b){return b.naturalWidth||b.width}function imH(b){return b.naturalHeight||b.height}
function rotDims(b,rot){return rot%180?[imH(b),imW(b)]:[imW(b),imH(b)]}
/* vẽ ảnh đã xoay vào khung (dx,dy,dw,dh) – dw,dh là kích thước SAU khi xoay */
function drawRot(ctx,b,rot,dx,dy,dw,dh){ctx.save();ctx.translate(dx+dw/2,dy+dh/2);ctx.rotate(rot*Math.PI/180);var w=rot%180?dh:dw,h=rot%180?dw:dh;ctx.drawImage(b,-w/2,-h/2,w,h);ctx.restore()}
function dataBytes(u){return Math.round((u.length-u.indexOf(",")-1)*3/4)}
/* src = {b: ảnh, rot: góc, r: {x,y,w,h} vùng cắt theo toạ độ ảnh đã xoay} → JPEG data URL không quá max cạnh / kb */
function encodeSrc(src,max,kb){var r=src.r||{x:0,y:0,w:rotDims(src.b,src.rot)[0],h:rotDims(src.b,src.rot)[1]},k=Math.min(1,max/Math.max(r.w,r.h)),out="";
  for(var round=0;round<4;round++){var cv=document.createElement("canvas");cv.width=Math.max(1,Math.round(r.w*k));cv.height=Math.max(1,Math.round(r.h*k));var ctx=cv.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,cv.width,cv.height);
    var rd=rotDims(src.b,src.rot);drawRot(ctx,src.b,src.rot,-r.x*k,-r.y*k,rd[0]*k,rd[1]*k);
    var qs=[.85,.75,.65,.55];for(var i=0;i<qs.length;i++){out=cv.toDataURL("image/jpeg",qs[i]);if(dataBytes(out)<=kb*1024)return out}k*=.8}
  return out}
function imgErr(e){return e&&e.code=="decode"?"Máy không mở được ảnh này (có thể là ảnh HEIC hoặc ảnh hỏng). Sếp chụp lại bằng nút 📷 hoặc chọn ảnh JPG giúp em.":"Không xử lý được ảnh này – sếp thử ảnh khác."}
/* thay hàm thu nhỏ ảnh cũ: có báo lỗi, tự giảm dung lượng theo tốc độ mạng */
shrink=function(file,max,cb){var lv=IMG_LV[imgLevel()];loadImg(file).then(function(b){cb(encodeSrc({b:b,rot:0},Math.min(max,lv.max),max<=400?60:lv.kb))},function(e){toast(imgErr(e));if(UI.bagMsg&&/đang/.test(UI.bagMsg)){UI.bagMsg="";render()}})};

/* ---------- 2. Khung cắt ảnh dùng chung: "face" (khuôn mặt, vòng tròn) và "doc" (bảng điểm, kéo 4 góc) ---------- */
function openCrop(input,mode,onDone,onCancel){var pr=input&&input.b?Promise.resolve(input):loadImg(input).then(function(b){return{b:b,rot:0}});
  pr.then(function(s0){cropUI(s0,mode,onDone,onCancel)},function(e){toast(imgErr(e));if(onCancel)onCancel()})}
function cropUI(s0,mode,onDone,onCancel){var face=mode=="face",b=s0.b,rot=s0.rot||0,ov=document.createElement("div");ov.id="crop";
  ov.innerHTML='<div class="cbox"><h2>'+(face?"Chọn phần khuôn mặt":"Cắt gọn bảng điểm")+'</h2><p class="small mu">'+(face?"Kéo ảnh để đưa khuôn mặt vào giữa vòng tròn · kéo thanh bên dưới (hoặc dùng 2 ngón) để phóng to.":"Kéo <b>4 góc</b> để chỉ giữ phần có tên người chơi và các ô điểm. Ảnh gọn → đọc chính xác hơn, gửi nhanh hơn khi mạng yếu.")+'</p><div class="cwrap"><canvas></canvas></div>'+
    (face?'<label class="small">Phóng to<input type="range" min="1" max="4" step="0.01" value="1" class="zr"></label>':'')+
    '<div class="crow"><button class="btn g" data-k="rot">↻ Xoay</button>'+(face?'':'<button class="btn g" data-k="all">Cả ảnh</button>')+'<button class="btn g" data-k="no">Huỷ</button><button class="btn" data-k="ok">✓ Dùng ảnh này</button></div></div>';
  document.body.appendChild(ov);var cv=ov.querySelector("canvas"),ctx=cv.getContext("2d"),dpr=Math.min(2,window.devicePixelRatio||1),W,H,ds,R,zoom=1,ox=0,oy=0,ptr={},drag=null;
  function dims(){return rotDims(b,rot)}
  function layout(){var d=dims(),avW=Math.min(window.innerWidth-36,520),avH=Math.max(220,window.innerHeight-(face?300:250));
    if(face){W=H=Math.min(avW,avH,420)}else{ds=Math.min(avW/d[0],avH/d[1]);W=Math.round(d[0]*ds);H=Math.round(d[1]*ds)}
    cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+"px";cv.style.height=H+"px";ctx.setTransform(dpr,0,0,dpr,0,0)}
  function reset(){var d=dims();if(face){zoom=1;ox=0;oy=0;var zr=ov.querySelector(".zr");if(zr)zr.value=1}else{var r0=s0.r&&s0.rot==rot?s0.r:null;R=r0?{x:r0.x,y:r0.y,w:r0.w,h:r0.h}:{x:0,y:0,w:d[0],h:d[1]}}}
  /* khuôn mặt: vòng tròn đường kính 80% khung; tỉ lệ ảnh để phủ kín vòng tròn */
  function fScale(){var d=dims();return W*.8/Math.min(d[0],d[1])*zoom}
  function clampF(){var d=dims(),s=fScale(),mx=Math.max(0,(d[0]*s-W*.8)/2),my=Math.max(0,(d[1]*s-W*.8)/2);ox=Math.max(-mx,Math.min(mx,ox));oy=Math.max(-my,Math.min(my,oy))}
  function draw(){var d=dims();ctx.clearRect(0,0,W,H);
    if(face){clampF();var s=fScale(),dw=d[0]*s,dh=d[1]*s;ctx.fillStyle="#000";ctx.fillRect(0,0,W,H);drawRot(ctx,b,rot,W/2-dw/2+ox,H/2-dh/2+oy,dw,dh);
      ctx.save();ctx.fillStyle="rgba(0,0,0,.55)";ctx.beginPath();ctx.rect(0,0,W,H);ctx.arc(W/2,H/2,W*.4,0,Math.PI*2,true);ctx.fill("evenodd");ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.beginPath();ctx.arc(W/2,H/2,W*.4,0,Math.PI*2);ctx.stroke();ctx.restore();return}
    drawRot(ctx,b,rot,0,0,W,H);var x=R.x*ds,y=R.y*ds,w=R.w*ds,h=R.h*ds;ctx.save();ctx.fillStyle="rgba(0,0,0,.5)";ctx.beginPath();ctx.rect(0,0,W,H);ctx.rect(x,y,w,h);ctx.fill("evenodd");
    ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);ctx.strokeStyle="rgba(255,255,255,.5)";ctx.lineWidth=1;for(var i=1;i<3;i++){ctx.beginPath();ctx.moveTo(x+w*i/3,y);ctx.lineTo(x+w*i/3,y+h);ctx.moveTo(x,y+h*i/3);ctx.lineTo(x+w,y+h*i/3);ctx.stroke()}
    ctx.fillStyle="#F4C430";[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].forEach(function(p){ctx.beginPath();ctx.arc(p[0],p[1],9,0,Math.PI*2);ctx.fill()});ctx.restore()}
  function pos(e){var r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
  cv.addEventListener("pointerdown",function(e){e.preventDefault();cv.setPointerCapture(e.pointerId);var p=pos(e);ptr[e.pointerId]=p;var ids=Object.keys(ptr);
    if(face){if(ids.length==2){var a=ptr[ids[0]],c=ptr[ids[1]];drag={pinch:Math.hypot(a[0]-c[0],a[1]-c[1]),z:zoom}}else drag={p:p,ox:ox,oy:oy};return}
    var x=R.x*ds,y=R.y*ds,w=R.w*ds,h=R.h*ds,cs=[["tl",x,y],["tr",x+w,y],["bl",x,y+h],["br",x+w,y+h]],best=null,bd=34;cs.forEach(function(c){var dd=Math.hypot(c[1]-p[0],c[2]-p[1]);if(dd<bd){bd=dd;best=c[0]}});
    drag={k:best||(p[0]>x&&p[0]<x+w&&p[1]>y&&p[1]<y+h?"mv":null),p:p,r:{x:R.x,y:R.y,w:R.w,h:R.h}}});
  cv.addEventListener("pointermove",function(e){if(!drag||!ptr[e.pointerId])return;var p=pos(e);ptr[e.pointerId]=p;
    if(face){var ids=Object.keys(ptr);if(drag.pinch&&ids.length==2){var a=ptr[ids[0]],c=ptr[ids[1]];zoom=Math.max(1,Math.min(4,drag.z*Math.hypot(a[0]-c[0],a[1]-c[1])/drag.pinch));var zr=ov.querySelector(".zr");if(zr)zr.value=zoom}else if(drag.p){ox=drag.ox+p[0]-drag.p[0];oy=drag.oy+p[1]-drag.p[1]}draw();return}
    if(!drag.k)return;var d=dims(),dx=(p[0]-drag.p[0])/ds,dy=(p[1]-drag.p[1])/ds,r=drag.r,mn=48/ds,x1=r.x,y1=r.y,x2=r.x+r.w,y2=r.y+r.h;
    if(drag.k=="mv"){var nx=Math.max(0,Math.min(d[0]-r.w,r.x+dx)),ny=Math.max(0,Math.min(d[1]-r.h,r.y+dy));R={x:nx,y:ny,w:r.w,h:r.h};draw();return}
    if(drag.k[1]=="l")x1=Math.max(0,Math.min(x2-mn,x1+dx));else x2=Math.min(d[0],Math.max(x1+mn,x2+dx));
    if(drag.k[0]=="t")y1=Math.max(0,Math.min(y2-mn,y1+dy));else y2=Math.min(d[1],Math.max(y1+mn,y2+dy));R={x:x1,y:y1,w:x2-x1,h:y2-y1};draw()});
  function up(e){delete ptr[e.pointerId];if(!Object.keys(ptr).length)drag=null;else if(face){var id=Object.keys(ptr)[0];drag={p:ptr[id],ox:ox,oy:oy}}}
  cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
  cv.addEventListener("wheel",function(e){if(!face)return;e.preventDefault();zoom=Math.max(1,Math.min(4,zoom*(e.deltaY<0?1.1:.9)));var zr=ov.querySelector(".zr");if(zr)zr.value=zoom;draw()},{passive:false});
  var zr=ov.querySelector(".zr");if(zr)zr.oninput=function(){zoom=+zr.value;draw()};
  function close(){ov.remove();window.removeEventListener("resize",rs)}
  function rs(){layout();draw()}window.addEventListener("resize",rs);
  ov.addEventListener("click",function(e){var k=e.target.dataset&&e.target.dataset.k;if(!k)return;
    if(k=="rot"){rot=(rot+90)%360;layout();reset();draw();return}
    if(k=="all"){var d=dims();R={x:0,y:0,w:d[0],h:d[1]};draw();return}
    if(k=="no"){close();if(onCancel)onCancel();return}
    if(k=="ok"){var src;if(face){var s=fScale(),d=dims(),side=W*.8/s;src={b:b,rot:rot,r:{x:d[0]/2-ox/s-side/2,y:d[1]/2-oy/s-side/2,w:side,h:side}}}else src={b:b,rot:rot,r:R};close();onDone(src)}});
  layout();reset();draw()}

/* ---------- 3. Ảnh đại diện: chọn → cắt khuôn mặt → lưu 320 px ---------- */
var _form8=form;form=function(title,fields,val,onSave,onDel){var ph=fields.filter(function(f){return f.t=="photo"})[0];if(!ph)return _form8(title,fields,val,onSave,onDel);
  var st={img:null,del:false};
  _form8(title,fields,val,function(o){if(st.img)o[ph.k]=st.img;var r=onSave(o);if(r!==false&&st.del&&!st.img)val[ph.k]="";return r},onDel);
  var old=$('#modal input[type=file][name="'+ph.k+'"]');if(!old)return;old.style.display="none";
  var box=document.createElement("div"),lab=old.closest("label");box.className="phbox";lab.parentNode.insertBefore(box,lab.nextSibling);old.disabled=true;lab.appendChild(old);box=box.appendChild(document.createElement("div"));box.className="phbox";box.parentNode.className="";
  function paint(){var src=st.img||(!st.del&&val[ph.k]);box.innerHTML='<div class="phv">'+(src?'<img src="'+src+'">':'<span>🙂</span>')+'</div><div><label class="btn g sm">📷 Chọn / chụp ảnh<input type="file" accept="image/*" hidden></label>'+(src?'<button type="button" class="btn g sm" data-k="adj">✂️ Chỉnh lại</button><button type="button" class="btn g sm" data-k="del">Xoá ảnh</button>':'')+'<p class="mu small">Sau khi chọn, sếp kéo ảnh để khuôn mặt nằm giữa vòng tròn.</p></div>';
    box.querySelector("input").onchange=function(){var f=this.files[0];if(!f)return;openCrop(f,"face",function(src){st.src=src;st.img=encodeSrc(src,320,70);st.del=false;paint()})};
    var a=box.querySelector('[data-k="adj"]');if(a)a.onclick=function(){if(st.src)openCrop(st.src,"face",function(src){st.src=src;st.img=encodeSrc(src,320,70);paint()});else{var im=new Image();im.onload=function(){openCrop({b:im,rot:0},"face",function(src){st.src=src;st.img=encodeSrc(src,320,70);paint()})};im.src=src}};
    var d=box.querySelector('[data-k="del"]');if(d)d.onclick=function(){st.img=null;st.src=null;st.del=true;paint()}}
  paint()};

/* ---------- 4. Gửi tới máy chủ AI: tiến trình tải lên, hẹn giờ theo dung lượng, báo lỗi rõ ---------- */
var AI_MSG={offline:"Điện thoại đang mất mạng",network:"Không kết nối được máy chủ AI (mạng yếu hoặc bị chặn)",timeout:"Mạng chậm – quá thời gian chờ",bad_json:"AI trả lời chưa đúng dạng",decode:"Không mở được ảnh",
  bad_code:"Mã kết nối không đúng hoặc đã bị thu hồi",too_many_devices:"Mã này đã dùng trên quá nhiều máy – liên hệ người quản trị",daily_limit:"Đã hết lượt dùng AI hôm nay – mai dùng tiếp",
  image_too_large:"Ảnh quá lớn",http_413:"Ảnh quá lớn",upstream_400:"Máy chủ AI từ chối ảnh này",upstream_401:"Máy chủ AI chưa cài đúng khóa",upstream_413:"Ảnh quá lớn",upstream_429:"Máy chủ AI đang quá tải",upstream_529:"Máy chủ AI đang quá tải",upstream_500:"Máy chủ AI đang bận",http_500:"Máy chủ AI đang bận",http_502:"Máy chủ AI đang bận",http_503:"Máy chủ AI đang bận",http_0:"Không kết nối được máy chủ AI",upstream_network:"Máy chủ AI không gọi được Claude",upstream_502:"Máy chủ AI đang bận",not_set:"Chưa nhập mã kết nối AI (Mục khác → Cài đặt người dùng)"};
function aiMsg(e){var c=e&&e.code||"";return(AI_MSG[c]||("Lỗi "+(c||"không rõ")))+(e&&e.detail?" ("+String(e.detail).slice(0,90)+")":"")}
function aiRetryable(e){var c=e&&e.code||"";return c=="network"||c=="timeout"||c=="image_too_large"||/^http_(0|408|413|5\d\d)$/.test(c)||/^upstream_(413|429|500|502|529|network)$/.test(c)}
function pickJSON(t){t=String(t||"").replace(/```(?:json)?/gi,"");var a=t.indexOf("{"),b=t.lastIndexOf("}");if(a<0||b<a)throw{code:"bad_json"};var s=t.slice(a,b+1);
  try{return JSON.parse(s)}catch(e){try{return JSON.parse(s.replace(/,\s*([}\]])/g,"$1").replace(/[“”]/g,'"'))}catch(e2){throw{code:"bad_json"}}}}
function aiPost(url,payload,onP){return new Promise(function(ok,no){
  if(navigator.onLine===false){no({code:"offline"});return}
  var body=JSON.stringify(payload),x=new XMLHttpRequest();x.open("POST",url);x.setRequestHeader("Content-Type","application/json");
  x.timeout=Math.min(240000,70000+Math.round(body.length/8));/* ~8 KB/giây cho phần tải lên + 70 giây cho AI xử lý */
  if(onP&&x.upload){x.upload.onprogress=function(e){if(e.lengthComputable)onP("up",Math.round(e.loaded/e.total*100),e.total)};x.upload.onload=function(){onP("wait")}}
  x.onload=function(){var d=null;try{d=JSON.parse(x.responseText)}catch(e){}if(x.status>=200&&x.status<300&&d)ok(d);else no({code:(d&&d.error)||"http_"+x.status,detail:d&&d.detail})};
  x.onerror=function(){no({code:navigator.onLine===false?"offline":"network"})};x.ontimeout=function(){no({code:"timeout"})};
  if(onP)onP("up",0,body.length);x.send(body)})}
/* aiAsk mới (thay toàn bộ chuỗi cũ): opt = {images:[dataURL], json, tier, onProgress} */
aiAsk=function(prompt,opt){opt=opt||{};
  if(CAP.ai){var o2={images:(opt.images||[]).map(dataBlob),modelTier:opt.tier||"default"};if(opt.onProgress)opt.onProgress("wait");
    return(opt.json?CAP.ai.json(prompt,o2).then(function(r){return{json:r}}):CAP.ai(prompt,o2).then(function(r){return{text:r.text}}))}
  var a=S.ai||{};if(!a.code)return Promise.reject({code:"not_set"});
  return aiPost(String(a.url||AI_DEFAULT_URL).replace(/\/$/,"")+"/ask",{code:a.code,dev:devId(),prompt:prompt,images:(opt.images||[]).map(b64),json:!!opt.json,tier:opt.tier||"default"},opt.onProgress)
    .then(function(d){if(opt.json)return{json:pickJSON(d.text),stop:d.stop};return{text:d.text||"",stop:d.stop}})
    .catch(function(e){if(e&&AI_MSG[e.code]&&!opt.quiet&&/^(bad_code|too_many_devices|daily_limit|upstream_401)$/.test(e.code))toast(AI_MSG[e.code]);throw e})};
A.aiTest=function(x,b){b.textContent="Đang kiểm tra…";aiAsk("Trả lời đúng một từ: OK",{quiet:1}).then(function(){b.textContent="✅ Kết nối tốt";toast("PHATECO Caddie AI đã sẵn sàng")},function(e){b.textContent="❌ "+aiMsg(e)})};

/* ---------- 5. Đọc ảnh bảng điểm: cắt ảnh → tự gửi → tiến trình → tự gửi lại ảnh nhỏ hơn / chờ có mạng ---------- */
function setScanSrc(src){var d=UI.scan;if(!d)return;d.src=src;d.lv=imgLevel();d.img=encodeSrc(src,IMG_LV[d.lv].max,IMG_LV[d.lv].kb);d.ai="";d.pending=0;d.tries=0;d.read=0;render();if(aiReady())setTimeout(function(){if(UI.scan===d&&!d.busy)A.aiRead()},60)}
var _onFile8=onFile;onFile=function(k,el){
  if(k=="scanImg"){var f=el.files[0];if(!f)return;if(!UI.scan)UI.scan=newScan(0);openCrop(f,"doc",setScanSrc);return}
  return _onFile8(k,el)};
nextOld=function(){var q=UI.oldQ||[];UI.scan=newScan(1);render();if(q.length){var f=q.shift();openCrop(f,"doc",setScanSrc,function(){render()})}};
A.reCrop=function(){var d=UI.scan;if(d&&d.src)openCrop(d.src,"doc",setScanSrc)};
function progTxt(d){var p=d.prog||{};if(p.ph=="up")return"📤 Đang gửi ảnh "+(p.pct||0)+"%"+(p.kb?" ("+p.kb+" KB)":"")+"…";if(p.ph=="wait")return"🤖 PHATECO Caddie đang đọc phiếu…";return"⏳ Đang chuẩn bị…"}
function aiBtn(d){if(d.busy)return'<div class="aiprog"><div class="bar"><i style="width:'+(d.prog&&d.prog.ph=="up"?d.prog.pct:100)+'%"'+(d.prog&&d.prog.ph=="wait"?' class="pulse"':'')+'></i></div><span id="aiProg">'+progTxt(d)+'</span></div>';
  return'<button class="btn big" data-a="aiRead">'+(d.read?"🔁 Đọc lại ảnh":d.pending||d.err?"🔁 Gửi lại cho PHATECO Caddie":"🤖 PHATECO Caddie đọc ảnh")+'</button>'}
var _vScan8=vScan;vScan=function(){var h=_vScan8(),d=UI.scan;if(!d||!d.img)return h;
  h=h.replace(/<button class="btn big" data-a="aiRead">[^<]*<\/button>/,aiBtn(d));
  h=h.replace(/<img class="sp" src="[^"]*">/,function(m){return m+'<div class="imgbar"><span class="mu small">Ảnh gửi đi: '+Math.round(dataBytes(d.img)/1024)+' KB'+(d.lv?" (đã nén cho mạng yếu)":"")+'</span>'+(d.src?'<button class="btn g sm" data-a="reCrop">✂️ Cắt / xoay lại</button>':'')+'</div>'});
  return h};
function scanPrompt(d){var all=allCourses(),names=Object.keys(all).map(function(k){return k+"="+all[k].n}).join("; "),known=d.plan?d.pl.map(function(p){return p.n}):null;
  return"Ảnh bảng điểm golf (thường viết tay, tiếng Việt; ảnh có thể nghiêng). Hàng PAR và YARD in sẵn; mỗi người chơi một hàng. Bỏ qua các cột OUT/IN/TOTAL/HDC/NET khi lấy điểm từng lỗ. Nhiều phiếu ghi SỐ GẬY TRÊN PAR (0 = par, 1 = bogey…), ký hiệu Δ hoặc tam giác = birdie (−1), vòng tròn quanh số chỉ để đánh dấu: hãy quy đổi về SỐ GẬY THỰC dựa vào hàng PAR. "+
    (known?"Đã biết người chơi theo lịch: "+JSON.stringify(known)+" – khớp từng hàng với tên này (viết tắt/viết tay vẫn khớp), KHÔNG đổi tên. ":"")+
    (d.old?"Đây là phiếu CŨ: đọc kỹ NGÀY ghi trên phiếu. ":"")+
    "Tự cộng kiểm tra với cột tổng ghi trên phiếu (nếu có); lỗ nào làm tổng lệch hoặc chữ không rõ thì đưa vào unsure. Trả về DUY NHẤT JSON {\"course\":mã sân hoặc null,\"date\":\"YYYY-MM-DD\" hoặc null,\"players\":[{\"name\":tên,\"scores\":[đúng 18 phần tử theo lỗ 1→18, số gậy thực, null nếu lỗ chưa chơi/không có],\"unsure\":[chỉ số lỗ 0-17 chưa chắc],\"hdc\":HDC ghi trên phiếu hoặc null,\"total_ok\":true/false/null}]}. Mã sân: "+names+". Không bịa số."}
A.aiRead=function(){var d=UI.scan;if(!d||!d.img||d.busy)return;if(!aiReady()){d.ai=AI_MSG.not_set;render();return}
  if(navigator.onLine===false){d.pending=1;d.ai="📶 Điện thoại đang mất mạng – em giữ ảnh và sẽ tự gửi khi có mạng lại. Trong lúc chờ, sếp vẫn nhập tay được ở bảng dưới.";render();return}
  d.busy=1;d.err=0;d.pending=0;d.tries=(d.tries||0)+1;d.lastTry=Date.now();d.ai="";d.prog={ph:"up",pct:0};render();
  function onP(ph,pct,tot){d.prog={ph:ph,pct:pct||0,kb:tot?Math.round(tot/1024):(d.prog&&d.prog.kb)};var el=$("#aiProg");if(el){el.textContent=progTxt(d);var bar=el.parentNode.querySelector(".bar i");if(bar){bar.style.width=(ph=="up"?pct:100)+"%";bar.className=ph=="wait"?"pulse":""}}}
  function go(){return aiAsk(scanPrompt(d),{images:[d.img],json:true,tier:"complex",onProgress:onP})}
  go().catch(function(e){/* lỗi mạng/quá giờ: nén nhỏ hơn và gửi lại một lần */
    if(aiRetryable(e)&&d.src&&d.lv<2){d.lv=2;d.img=encodeSrc(d.src,IMG_LV[2].max,IMG_LV[2].kb);toast("Mạng chậm – em gửi lại ảnh nhỏ hơn…");return go()}
    if(e&&e.code=="bad_json"){toast("Đọc lại lần nữa…");return go()}
    throw e}).then(function(o){if(UI.scan!==d)return;d.busy=0;var r=o.json||{};try{
    if(!d.plan){if(r.course&&course(r.course))d.cid=r.course;if(r.date&&/^\d{4}-\d\d-\d\d$/.test(r.date)&&(!d.old||r.date<=today()))d.date=r.date}
    var ps=(r.players||[]).map(function(p){var sc=(p.scores||[]).slice(0,18).map(function(v){v=v==null||v===""?null:+v;return v==null||isNaN(v)||v<1||v>15?null:Math.round(v)}),u=(p.unsure||[]).map(Number).filter(function(i){return i>=0&&i<18});while(sc.length<18)sc.push(null);
      return{n:String(p.name||"").trim().slice(0,40),s:sc,u:u,h:p.hdc==null||p.hdc===""||isNaN(+p.hdc)?null:+p.hdc,tk:p.total_ok===false}}).filter(function(p){return p.s.some(function(v){return v!=null})||p.n});
    if(!ps.length)throw 0;
    if(d.plan){d.pl.forEach(function(p,k){var m=ps.filter(function(q){return norm(q.n)==norm(p.n)})[0]||ps[k];if(m){p.s=m.s;p.u=m.u;if(m.h!=null)p.h=m.h;p.tk=m.tk}})}
    else{var meIdx=-1;d.pl=ps.map(function(p,k){var kn=knownNames(),ex=kn.filter(function(n){return norm(n)==norm(p.n)})[0];return{n:ex||p.n||("Người "+(k+1)),me:0,s:p.s,u:p.u,h:p.h,tk:p.tk,newName:!ex}})}
    if(!d.pl.some(function(p){return p.me})){var mi=d.pl.map(function(p){return norm(p.n)}).indexOf(norm(myName()));d.pl[mi>=0?mi:0].me=1}
    var un=d.pl.reduce(function(a,p){return a+(p.u||[]).length},0),tk=d.pl.filter(function(p){return p.tk}).map(function(p){return p.n});
    d.read=1;d.ai="✅ Đã đọc "+d.pl.length+" người chơi"+(un?", có "+un+" ô chưa rõ (tô cam)":"")+(tk.length?". Tổng trên phiếu chưa khớp ở: "+tk.join(", "):"")+". Sếp kiểm tra rồi bấm Xác nhận & lưu.";
    if(o.stop=="max_tokens")d.ai+=" (Phiếu dài – có thể thiếu người cuối, sếp kiểm tra.)"}
    catch(e){d.err=1;d.ai="Chưa đọc được bảng điểm từ ảnh này. Sếp thử cắt gọn phần bảng điểm (✂️) rồi gửi lại, hoặc nhập tay ở bảng dưới."}
    render();var g=document.querySelector(".sg");if(g&&d.read)g.closest(".card").scrollIntoView({behavior:"smooth",block:"start"})},
   function(e){if(UI.scan!==d)return;d.busy=0;
    if(e&&(e.code=="offline"||e.code=="network"||e.code=="timeout")){d.pending=1;d.ai="📶 "+aiMsg(e)+". Em giữ ảnh và sẽ tự gửi lại khi mạng ổn định (hoặc sếp bấm Gửi lại). Trong lúc chờ, sếp vẫn nhập tay được."}
    else{d.err=1;d.ai="PHATECO Caddie chưa đọc được ảnh: "+aiMsg(e)+"."}render()})};
/* có mạng lại → tự gửi phiếu đang chờ */
window.addEventListener("online",function(){var d=UI.scan;if(d&&d.pending&&d.img&&!d.busy){toast("Đã có mạng – em gửi lại ảnh bảng điểm");A.aiRead()}});
setInterval(function(){var d=UI.scan;if(d&&d.pending&&d.img&&!d.busy&&(d.tries||0)<6&&navigator.onLine!==false&&Date.now()-(d.lastTry||0)>45000){d.lastTry=Date.now();A.aiRead()}},15000);

/* Sửa ô điểm KHÔNG vẽ lại cả trang (không nhảy lên đầu, không mất bàn phím) */
var _oc8=onChange;onChange=function(k,el){var p=k.split("|");
  if((p[0]=="sc.s"&&UI.scan)||(p[0]=="rd.s"&&UI.rid)){var v=el.value.trim(),n=v===""?null:+v;if(n!=null&&(isNaN(n)||n<1||n>20)){toast("Số gậy chưa hợp lệ");el.value="";n=null}
    var pl=p[0]=="sc.s"?UI.scan.pl[+p[1]]:S.rounds.filter(function(x){return x.id==UI.rid})[0].pl[+p[1]],i=+p[2];pl.s[i]=n;
    if(p[0]=="sc.s"){if(pl.u)pl.u=pl.u.filter(function(j){return j!=i})}else{var r=S.rounds.filter(function(x){return x.id==UI.rid})[0];r.demo=false;save()}
    var c=course(p[0]=="sc.s"?UI.scan.cid:S.rounds.filter(function(x){return x.id==UI.rid})[0].cid),par=c.par[i];
    el.classList.remove("un","bi","db");if(n!=null){if(n<par)el.classList.add("bi");else if(n>par+1)el.classList.add("db")}
    var tr=el.closest("tr"),tb=tr&&tr.lastElementChild&&tr.lastElementChild.querySelector("b");if(tb)tb.textContent=sum(pl.s.filter(function(x){return x!=null}));
    else if(tr&&tr.lastElementChild)tr.lastElementChild.textContent=sum(pl.s.filter(function(x){return x!=null}));return}
  return _oc8(k,el)};
/* Ô điểm: gõ xong 1 chữ số (trừ "1") tự nhảy sang ô kế tiếp */
document.addEventListener("input",function(e){var t=e.target;if(!t.classList||!t.classList.contains("sn"))return;var v=t.value.trim();if(/^[2-9]$/.test(v)||/^1\d$/.test(v)){var all=[].slice.call(t.closest("tr").querySelectorAll("input.sn")),i=all.indexOf(t);if(all[i+1]){all[i+1].focus();all[i+1].select&&all[i+1].select()}else t.blur()}});

/* Thông báo dài hiện lâu hơn để kịp đọc */
var _toast8=toast;toast=function(m){_toast8(m);clearTimeout(_toast8.t);clearTimeout(toast.t);toast.t=setTimeout(function(){$("#toast").className=""},Math.min(7000,Math.max(2200,String(m).length*65)))};

/* ---------- 6. Giữ vị trí cuộn khi vẽ lại cùng màn hình ---------- */
var _render8=render,_rk8="";render=function(){var k=[UI.tab,UI.sub&&UI.sub[UI.tab],UI.rid||"",UI.tab=="more"?UI.sub.more:""].join("|"),y=window.scrollY||0;_render8();if(k==_rk8&&y)window.scrollTo(0,y);_rk8=k};

/* ---------- 7. Hướng dẫn sử dụng trong ứng dụng ---------- */
var GUIDE=[
 ["📲 Cài lên điện thoại","<b>iPhone:</b> mở trang bằng <b>Safari</b> → nút Chia sẻ (ô vuông có mũi tên lên) → <b>Thêm vào MH chính</b> → Thêm.<br><b>Android:</b> mở bằng <b>Chrome</b> → menu ⋮ → <b>Cài đặt ứng dụng</b> (hoặc Thêm vào màn hình chính).<br>Sau đó mở từ biểu tượng trên màn hình chính như một ứng dụng; dùng được cả khi mất mạng."],
 ["👤 Lần đầu sử dụng","Ở Tổng quan, nếu thấy thẻ <b>“Sếp có trong các bảng điểm mẫu không?”</b> → chọn tên của sếp → Xác nhận (năm sinh điền sẵn, sửa được). Không có tên thì bấm “Tôi không có trong danh sách”.<br>Vào <b>Mục khác → Cài đặt người dùng → ✏️ Sửa thông tin</b>: tên, năm sinh, HDC, mục tiêu, tee hay đánh, ảnh đại diện."],
 ["🖼️ Ảnh đại diện","Trong Cài đặt người dùng → Sửa thông tin → <b>📷 Chọn / chụp ảnh</b>. Một khung tròn hiện ra: <b>kéo ảnh</b> để khuôn mặt nằm giữa vòng tròn, kéo thanh <b>Phóng to</b> (hoặc dùng 2 ngón tay), bấm <b>↻ Xoay</b> nếu ảnh nằm ngang → <b>✓ Dùng ảnh này</b> → Lưu. Có nút <b>✂️ Chỉnh lại</b> và <b>Xoá ảnh</b>."],
 ["🤖 Kết nối AI","Mục khác → Cài đặt người dùng → <b>Kết nối PHATECO Caddie AI</b>: nhập <b>mã kết nối</b> được cấp → <b>Kiểm tra kết nối</b> (thấy ✅ là xong). Mã chỉ dùng cho riêng sếp, không gửi cho người khác. Chưa kết nối thì ứng dụng vẫn tư vấn theo dữ liệu có sẵn, chỉ không đọc ảnh."],
 ["⛳ Ghi trận hôm nay","<b>Trận → Hôm nay</b>: chọn sân, tee, người chơi cùng, caddie → <b>Bắt đầu</b>. Chế độ 🎯 Tập trung tự bật: mỗi lỗ bấm <b>+ / −</b> để ghi gậy, xem par, yard, hình lỗ và tư vấn chọn gậy. Hết trận bấm <b>Kết thúc & lưu</b>."],
 ["📷 Chụp bảng điểm giấy","<b>Trận → Ghi bảng điểm</b>. Nếu trận đã lên lịch, chọn ở ô “Trận đã lên kế hoạch?” trước (tên, sân, ngày điền sẵn).<br>Bấm <b>📷 Chụp / chọn ảnh</b> → kéo 4 góc giữ phần tên + ô điểm → <b>✓ Dùng ảnh này</b>. Ứng dụng tự nén ảnh và gửi đi, có thanh tiến trình.<br>Mẹo: chụp thẳng, đủ sáng, không bóng đổ, phiếu phẳng; cắt gọn giúp đọc đúng hơn.<br>Kết quả hiện trong bảng: <b>ô tô cam</b> là chỗ chưa chắc – bấm ô để sửa, tên có gợi ý “Có phải…” → <b>✅ Xác nhận & lưu</b>."],
 ["📶 Khi mạng yếu / mất mạng","Ảnh luôn được nén nhỏ trước khi gửi (thường 150–450 KB). Mạng chậm, ứng dụng tự gửi lại ảnh nhỏ hơn. Mất mạng: ảnh được giữ lại và <b>tự gửi khi có mạng</b> (hoặc bấm “Gửi lại”) – trong lúc chờ sếp vẫn nhập tay được. Ghi điểm, xem sân, lịch sử đều chạy không cần mạng."],
 ["📚 Nhập trận cũ","Trận → Ghi bảng điểm → tab <b>📚 Nhập trận cũ</b> (hoặc nút ở Lịch sử): chọn nhiều ảnh một lần → mỗi phiếu: cắt ảnh → đọc → kiểm tra → Xác nhận & lưu → tự sang phiếu sau. Bắt buộc có ngày chơi. Trùng ngày + sân thì được hỏi gộp hay lưu riêng."],
 ["🗓️ Trận sắp tới","Trận → Sắp tới → thêm lịch (sân, ngày, giờ tee, người chơi cùng). Ứng dụng lập kế hoạch giờ ngủ, ăn, đến sân, khởi động, lỗ khó cần lưu ý, đồ mang theo. Đến ngày bấm “Bắt đầu trận này”."],
 ["📊 Lịch sử, sân, bạn chơi","<b>Lịch sử</b>: bấm một trận để xem/sửa từng ô (tự lưu). <b>Sân</b>: par, yard, độ khó từng lỗ, biểu đồ điểm của sếp ở sân, ghi chú riêng. <b>Mục khác → Bạn chơi</b>: nhóm, thắng–thua–hoà, biểu đồ so sánh 12 tháng. <b>Caddie</b>, <b>Túi gậy</b> (chụp túi gậy để AI nhận diện hãng/mẫu)."],
 ["💾 Sao lưu & đổi điện thoại","Dữ liệu nằm ngay trên máy của sếp. <b>Mục khác → Sao lưu / đổi máy → Tải tệp sao lưu</b> (gửi cho chính mình qua Zalo/email). Máy mới: mở ứng dụng → cùng mục → <b>Khôi phục từ tệp</b>. Không gửi tệp sao lưu cho người khác (có mã kết nối AI)."],
 ["🔒 Riêng tư","Điểm số, lịch chơi, caddie… chỉ lưu trên máy của sếp. Chỉ khi sếp bấm dùng AI, ảnh/câu hỏi mới được gửi qua máy chủ để Claude đọc; không lưu nội dung. Lời khuyên nghỉ ngơi/ăn uống là gợi ý chung, không phải tư vấn y tế."]];
var _vLearn8=vLearn;vLearn=function(){var h=_vLearn8();return'<div class="card"><h2>📖 Hướng dẫn sử dụng</h2>'+GUIDE.map(function(g,i){return'<details'+(i==0&&!S.guideSeen?" open":"")+'><summary>'+g[0]+'</summary><p class="small">'+g[1]+'</p></details>'}).join("")+'<p class="mu small">Phiên bản '+(window.APP_VER||"")+' · Hỏi thêm: Dũng – 0983 041 223</p></div>'+h.replace(/<div class="card"><h2>📖 Cách dùng nhanh<\/h2>[\s\S]*?<\/ol><\/div>/,"")};
A.openGuide=function(){S.guideSeen=1;UI.tab="more";UI.sub.more="learn";render()};
A.hideGuide=function(){S.guideSeen=1;render()};
var _vHome8=vHome;vHome=function(){var h=_vHome8();return(S.guideSeen?"":'<div class="card hint"><b>👋 Mới dùng ứng dụng?</b><p class="small">Xem hướng dẫn 2 phút: cài lên màn hình chính, kết nối AI, chụp bảng điểm.</p><div class="row2"><button class="btn" data-a="openGuide">📖 Xem hướng dẫn</button><button class="btn g" data-a="hideGuide">Để sau</button></div></div>')+h};
/* Ô menu: đổi tên cho dễ tìm */
var _vMore8=vMore;vMore=function(){return _vMore8().replace("Học & hướng dẫn","Hướng dẫn & học")};

/* ---------- 8. Bắt đầu trận: chỉ hiện 8 người hay chơi cùng nhất (đỡ phải cuộn), còn lại bấm "Xem tất cả" hoặc tìm tên ---------- */
var _vLive8=vLive;vLive=function(){var h=_vLive8();if(S.live||UI.fq||UI.allFr||focusOn())return h;var i=h.indexOf("<b>Chọn từ danh sách</b>");if(i<0)return h;
  var a=h.indexOf('<div class="chips">',i);if(a<0)return h;a+=19;var e=h.indexOf("</div>",a);if(e<0)return h;
  var chips=h.slice(a,e).match(/<button class="chip[^"]*" data-a="tgPl"[\s\S]*?<\/button>/g)||[];if(chips.length<=10)return h;
  var cnt={};mine("rounds").forEach(function(r){r.pl.forEach(function(p){if(!p.me)cnt[p.n]=(cnt[p.n]||0)+1})});
  function nm(c){var m=c.match(/data-x="([^"]*)"/);return m?m[1].replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">"):""}
  var sel=UI.start&&UI.start.pl||{},keep=chips.map(function(c,k){return{c:c,k:k,n:cnt[nm(c)]||0,s:!!sel[nm(c)]}}).sort(function(x,y){return(y.s-x.s)||(y.n-x.n)||(x.k-y.k)}).filter(function(x,j){return x.s||j<8});
  return h.slice(0,a)+keep.map(function(x){return x.c}).join("")+'<button class="chip" data-a="allFr">👥 Xem tất cả ('+chips.length+')</button>'+h.slice(e)};
A.allFr=function(){UI.allFr=1;render()};
