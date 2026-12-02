/* ===== Smart Personal Caddie – lớp thương hiệu đặt SAU mã chung (src/ lấy từ ptc-golf-caddie) ===== */

/* Logo mới: ghim định vị + bóng golf có đường dữ liệu + tia sáng AI; màu nền theo người dùng, tia sáng luôn vàng */
var LOGO_TPL=/*LOGO_TPL*/"";
var _logoN=0;
logoSVG=function(t){_logoN++;return LOGO_TPL.replace(/__BG2__/g,t.b2).replace(/__BG__/g,t.b).replace(/__ACC__/g,"#F4C430").replace(/__ID__/g,"sl"+_logoN)};

/* Không dùng bảng điểm mẫu/ tên người thật của PHATECO; dữ liệu mẫu là trận minh hoạ ngẫu nhiên */
SAMPLE_ROUNDS=[];BIRTH_BY_NAME={};
seed=function(){_seed();var p=me();p.name="Bạn (dữ liệu mẫu)";p.hcp=19;
  if(S.groups.indexOf("Bạn chơi")<0)S.groups.push("Bạn chơi");S.v5=1};
claimCard=function(){return""};

/* Kết nối AI: không hướng dẫn lấy API – chỉ ghi liên hệ */
var CONTACT_NAME="Dũng",CONTACT_TEL="0983041223";
vAiSet=function(){var a=S.ai||{};return'<div class="card"><h2>🤖 Kết nối Smart Caddie AI</h2><p class="small">Khi kết nối, Smart Caddie đọc ảnh bảng điểm, nhận diện túi gậy và tư vấn từng lỗ sát với lịch sử của bạn hơn.</p>'+
  '<p class="tip">📞 Để được cấp địa chỉ máy chủ và mã truy cập, vui lòng liên hệ <b>'+CONTACT_NAME+'</b> – <a href="tel:'+CONTACT_TEL+'"><b>'+CONTACT_TEL.replace(/(\d{4})(\d{3})(\d{3})/,"$1 $2 $3")+'</b></a> để được hướng dẫn.</p>'+
  '<label>Địa chỉ máy chủ AI<input data-c="ai.url" placeholder="https://…" value="'+esc(a.url||"")+'"></label><label>Mã truy cập cá nhân<input data-c="ai.code" type="password" placeholder="mã được cấp" value="'+esc(a.code||"")+'"></label>'+
  '<button class="btn g" data-a="aiTest">Kiểm tra kết nối</button><p class="mu small">Trạng thái: '+(a.url&&a.code?"đã nhập máy chủ":"chưa kết nối – ứng dụng dùng tư vấn theo luật có sẵn")+'</p></div>'};

/* Lưu dữ liệu: không nhắc tài khoản công ty */
var _vData9=vData;vData=function(){return _vData9().replace(/<h3>Google Sheet[\s\S]*?<\/button>/,'<h3>Google Sheet (lưu lâu dài)</h3><p class="mu small">Sắp có: đăng nhập Google, ứng dụng ghi vào Google Sheet trong Drive của chính bạn.</p><button class="btn g" disabled>Kết nối Google Sheet (sắp có)</button>')};

/* Chưa nhập năm sinh → màu xanh lá thương hiệu (mệnh Mộc, tính như năm 1972); có năm sinh thì đổi theo người dùng như bản gốc */
curMenh=function(){var p=me();return(p.birth&&menh(p.birth,p.beforeTet))||menh(1972)};
var _seedS=seed;seed=function(){_seedS();me().birth=""};
