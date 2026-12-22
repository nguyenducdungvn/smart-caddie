/* ===== v5 (03/12/2026): dữ liệu mẫu = bảng điểm thật, nhận "đây là tôi", trận chưa đủ 18 lỗ, so sánh bạn chơi theo thời gian, HDC ước tính ===== */
var SAMPLE_ME="Tùng";
var OLD_ID={DGL:"DGLAB"};
var _course=course;course=function(id){return _course(OLD_ID[id]||id)};

/* ---------- điểm: chỉ tính lỗ đã chơi ---------- */
function played(pl){return pl.s.filter(function(v){return v!=null}).length}
function tot(r,pl){return sum(pl.s.filter(function(v){return v!=null}))}
function overOf(r,pl){var c=course(r.cid),o=0;pl.s.forEach(function(v,i){if(v!=null)o+=v-c.par[i]});return o}
function over(r){return overOf(r,myScore(r))}
function over18(r,pl){var n=played(pl);return n?overOf(r,pl)/n*18:0}
function isFull(r,pl){return played(pl)==18}
function myScore(r){return r.pl.filter(function(x){return x.me})[0]||r.pl[0]}
var _mine=mine;mine=function(col){var a=_mine(col);return col=="rounds"?a.filter(function(r){return r.pl.some(function(p){return p.me})}):a};
function allMyRounds(){return S.rounds.filter(function(r){return r.pid==S.cur})}
function dlabel(r){return r.date?r.date.slice(8)+"/"+r.date.slice(5,7):"?"}
function fdate(d){if(!d)return"không rõ ngày";var p=d.split("-");return p[2]+"/"+p[1]+"/"+p[0]}
function byDate(a,b){return(a.date||"0")<(b.date||"0")?-1:(a.date||"0")>(b.date||"0")?1:0}

/* ---------- dữ liệu mẫu ---------- */
var _seed=seed;seed=function(){_seed();var pid=S.cur,p=me();p.name="Sếp (dữ liệu mẫu)";p.hcp=19;
  S.groups=["Bạn thân","Khách hàng thân","Bạn chơi"];S.rounds=[];S.friends=[];
  SAMPLE_ROUNDS.forEach(function(x,k){var c=COURSES[x.c];S.rounds.push({id:"s"+k,pid:pid,date:x.d,time:"",cid:x.c,tee:"W",cd:"",demo:true,sample:true,file:x.f,conf:x.conf,note:x.note,
    pl:x.pl.map(function(q){return{n:q.n,h:q.h,me:q.n==SAMPLE_ME?1:0,s:q.o.map(function(o,i){return o==null?null:c.par[i]+o})}})})});
  sampleNames().forEach(function(n){if(n!=SAMPLE_ME)S.friends.push({id:uid("f"),pid:pid,n:n,g:"Bạn chơi",h:lastH(n),note:"",demo:true})});
  S.upcoming.forEach(function(u){u.with=["Ngư","Hải"]});S.v5=1};
function sampleNames(){var m={};S.rounds.filter(function(r){return r.sample}).forEach(function(r){r.pl.forEach(function(p){m[p.n]=(m[p.n]||0)+1})});return Object.keys(m).sort(function(a,b){return m[b]-m[a]})}
function sampleCount(n){return S.rounds.filter(function(r){return r.sample&&r.pl.some(function(p){return p.n==n})}).length}
function lastH(n){var h=null,d="";S.rounds.forEach(function(r){r.pl.forEach(function(p){if(p.n==n&&p.h!=null&&(r.date||"")>=d){h=p.h;d=r.date||""}})});return h}
var _load=load;load=function(){_load();if(!S.v5){var keep=S.rounds.some(function(r){return!r.demo});if(!keep){var ai=S.ai,prof=S.profiles[0],bags=S.bags,acc=S.acc;seed();if(prof&&!prof.demo){S.profiles=[prof];S.cur=prof.id;S.rounds.forEach(function(r){r.pid=prof.id});S.friends.forEach(function(f){f.pid=prof.id});S.caddies.forEach(function(c){c.pid=prof.id});S.upcoming.forEach(function(u){u.pid=prof.id})}S.ai=ai;S.bags=bags;S.acc=acc}S.v5=1;if(S.groups.indexOf("Bạn chơi")<0)S.groups.push("Bạn chơi")}};
function hasSample(){return S.rounds.some(function(r){return r.sample&&r.demo})}
function claimCard(){if(!hasSample())return"";var ns=sampleNames();
  return'<div class="card claim"><h2>👋 Sếp có trong các bảng điểm mẫu không?</h2><p class="small">Dữ liệu mẫu lấy từ '+S.rounds.filter(function(r){return r.sample}).length+' bảng điểm thật. Nếu có tên sếp, bấm vào tên để nhận: các trận có sếp thành dữ liệu của sếp, những người còn lại thành bạn chơi.</p><div class="chips">'+(UI.allNames?ns:ns.slice(0,8)).map(function(n){return'<button class="chip" data-a="claimAsk" data-x="'+esc(n)+'">'+esc(n)+' <small>· '+sampleCount(n)+' trận</small></button>'}).join("")+(ns.length>8&&!UI.allNames?'<button class="chip" data-a="allNames">+ '+(ns.length-8)+' tên khác…</button>':'')+'</div><button class="lnk" data-a="claimNone">Tôi không có trong danh sách – xoá dữ liệu mẫu</button></div>'}
A.allNames=function(){UI.allNames=1;render()};
A.claimAsk=function(n){var k=sampleCount(n),others={};S.rounds.forEach(function(r){if(r.sample&&r.pl.some(function(p){return p.n==n}))r.pl.forEach(function(p){if(p.n!=n)others[p.n]=1})});
  var m=$("#modal");m.innerHTML='<div class="sheet"><h2>Xác nhận: sếp là “'+esc(n)+'”?</h2><p><b>'+k+' trận</b> có tên '+esc(n)+' sẽ thành dữ liệu của sếp.</p><p><b>'+Object.keys(others).length+' người</b> chơi cùng sẽ chuyển vào danh sách bạn chơi (nhóm “Bạn chơi”): '+esc(Object.keys(others).join(", "))+'.</p><p class="mu small">Các trận mẫu không có sếp sẽ được xoá. Có thể sửa lại từng trận ở Lịch sử.</p><div class="row2"><button class="btn g" data-a="closeSheet">Không phải</button><button class="btn" data-a="claimOk" data-x="'+esc(n)+'">Đúng, đây là tôi</button></div></div>';m.className="on"};
A.claimOk=function(n){var p=me(),others={};S.rounds=S.rounds.filter(function(r){return!r.sample||r.pl.some(function(q){return q.n==n})});
  S.rounds.forEach(function(r){if(!r.sample)return;r.demo=false;r.pl.forEach(function(q){q.me=q.n==n?1:0;if(q.n!=n)others[q.n]=1});r.pl.sort(function(a,b){return b.me-a.me})});
  S.friends=S.friends.filter(function(f){return!f.demo});Object.keys(others).forEach(function(o){if(!S.friends.some(function(f){return f.n==o}))S.friends.push({id:uid("f"),pid:S.cur,n:o,g:"Bạn chơi",h:lastH(o),note:""})});
  if(p.demo||/mẫu/.test(p.name)){p.name="Sếp "+n;p.demo=false}var h=lastH(n);if(h!=null)p.hcp=h;S.claimed=n;closeSheet();UI.tab="home";render();toast("Đã nhận "+S.rounds.filter(function(r){return r.sample}).length+" trận cho sếp "+n)};
A.claimNone=function(x,b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Bấm lần nữa để xoá toàn bộ trận mẫu";return}S.rounds=S.rounds.filter(function(r){return!r.sample});S.friends=S.friends.filter(function(f){return!f.demo});render()};
function hasDemo(){return S.profiles.some(function(p){return p.demo})||["upcoming","friends","caddies"].some(function(c){return S[c].some(function(x){return x.demo})})||hasSample()}

/* ---------- HDC ước tính theo cách WHS (giản lược) ---------- */
function whiteCRS(c){var t=(c.tees||[]).filter(function(t){return/white|trắng|regular/i.test(t[0])})[0];if(!t||!t[2])return null;var m=String(t[2]).match(/(\d+(?:[.,]\d+)?)\s*\/\s*(\d+)/);return m?{cr:+m[1].replace(",","."),sl:+m[2]}:null}
function estHcp(){var d=[],hi=+me().hcp||0;mine("rounds").slice().sort(byDate).forEach(function(r){var m=myScore(r),c=course(r.cid),k=whiteCRS(c);if(!isFull(r,m)||!k)return;
  var gross=sum(m.s.map(function(v,i){var si=c.si&&c.si[i]?c.si[i]:18,st=Math.floor(hi/18)+((hi%18)>=si?1:0);return Math.min(v,c.par[i]+2+st)}));d.push((113/k.sl)*(gross-k.cr))});
  d=d.slice(-20);var n=d.length;if(n<3)return null;var s=d.slice().sort(function(a,b){return a-b}),T={3:[1,-2],4:[1,-1],5:[1,0],6:[2,-1],7:[2,0],8:[2,0],9:[3,0],10:[3,0],11:[3,0],12:[4,0],13:[4,0],14:[4,0],15:[5,0],16:[5,0],17:[6,0],18:[6,0],19:[7,0],20:[8,0]}[n];
  return{v:Math.round((avg(s.slice(0,T[0]))+T[1])*10)/10,n:n}}

/* ---------- Tổng quan ---------- */
function vHome(){var p=me(),rs=mine("rounds").slice().sort(byDate),full=rs.filter(function(r){return isFull(r,myScore(r))}),tt=full.map(function(r){return tot(r,myScore(r))}),
  l5=tt.slice(-5),a5=l5.length?Math.round(avg(l5)):"–",best=tt.length?Math.min.apply(0,tt):"–",eh=estHcp(),
  up=mine("upcoming").filter(function(u){return u.date>=today()}).sort(function(a,b){return(a.date+a.time)<(b.date+b.time)?-1:1})[0];
  var h=claimCard()+'<div class="card hero"><div class="kp"><div><b>'+p.hcp+'</b><span>HDC</span></div><div><b>'+a5+'</b><span>TB 5 trận đủ 18 lỗ</span></div><div><b class="'+(a5<=p.goal?"ok":"bad")+'">'+(a5==="–"?"–":sgn(a5-p.goal))+'</b><span>so mục tiêu '+p.goal+'</span></div><div><b>'+best+'</b><span>Tốt nhất</span></div></div>'+(eh?'<p class="small" style="margin:8px 0 0;opacity:.9">HDC ước tính từ '+eh.n+' trận có rating/slope: <b>'+eh.v+'</b> (cách tính WHS giản lược – chỉ tham khảo)</p>':"")+'</div>';
  if(S.live)h+='<div class="card act"><b>⛳ Đang có trận dở dang</b> – '+esc(course(S.live.cid).n)+', lỗ '+(S.live.i+1)+'<br><button class="btn" data-a="go" data-x="play|live">Tiếp tục ghi điểm</button></div>';
  if(up){var c=course(up.cid);h+='<div class="card"><h2>📅 Trận sắp tới</h2><p><b>'+esc(c.n)+'</b> · '+fdate(up.date)+' · tee '+up.time+(up.cd?' · '+esc(caddieName(up.cd)):"")+'</p>'+miniCourse(up.cid,up.tee)+'<button class="btn" data-a="openPlan" data-x="'+up.id+'">Xem kế hoạch trước trận</button></div>'}
  else h+='<div class="card"><h2>📅 Chưa có trận sắp tới</h2><button class="btn" data-a="editUp">+ Thêm trận sắp tới</button></div>';
  h+='<div class="card"><h2>📈 Phong độ (trận đủ 18 lỗ)</h2>'+lineChart(full.map(dlabel),tt,p.goal)+(rs.length>full.length?'<p class="mu small">'+(rs.length-full.length)+' trận chưa đủ 18 lỗ không vẽ ở đây, nhưng vẫn tính trong thống kê theo lỗ và đối đầu.</p>':"")+'</div>';
  if(rs.length){var by={};rs.forEach(function(r){(by[r.cid]=by[r.cid]||[]).push(over18(r,myScore(r)))});var ks=Object.keys(by);
    h+='<div class="card"><h2>⛳ Theo sân (gậy trên par, quy về 18 lỗ)</h2>'+barChart(ks.map(function(k){return shortN(course(k).n)}),ks.map(function(k){return avg(by[k])}),function(x){return sgn(x)})+'<p class="mu small">'+ks.map(function(k){return esc(course(k).n)+": "+by[k].length+" trận"}).join(" · ")+'</p></div>';
    var pt={3:[],4:[],5:[]};rs.forEach(function(r){var c=course(r.cid);myScore(r).s.forEach(function(v,i){if(v!=null)pt[c.par[i]].push(v-c.par[i])})});
    h+='<div class="card"><h2>🎯 Theo loại lỗ (gậy trên par mỗi lỗ)</h2>'+barChart(["Par 3","Par 4","Par 5"],[avg(pt[3]),avg(pt[4]),avg(pt[5])],function(x){return sgn(x)});
    var w=[3,4,5].sort(function(a,b){return avg(pt[b])-avg(pt[a])})[0];h+='<p class="tip">💡 Sếp mất nhiều gậy nhất ở <b>par '+w+'</b> ('+sgn(avg(pt[w]))+'/lỗ). '+(w==3?"Tập cú tee par 3 bằng gậy sắt, nhắm giữa green.":w==5?"Par 5: chia 3 cú, đặt bóng ở khoảng cách wedge ưa thích.":"Par 4: ưu tiên tee vào fairway hơn đánh xa.")+'</p>';
    var tm=rs.filter(function(r){return r.time});if(tm.length>=3){var sl={s:[],m:[],c:[]};tm.forEach(function(r){var hh=+r.time.slice(0,2);(hh<9?sl.s:hh<13?sl.m:sl.c).push(over18(r,myScore(r)))});var nm=["Sáng sớm","Giữa ngày","Chiều"],sv=[avg(sl.s),avg(sl.m),avg(sl.c)],ok=[sl.s.length,sl.m.length,sl.c.length];h+='<h3>Theo khung giờ tee</h3>'+barChart(nm.map(function(n,i){return n+" ("+ok[i]+")"}),sv,function(x){return x?sgn(x):""})}
    h+='</div>'}
  return h}

/* ---------- Lịch sử ---------- */
function vHist(){var rs=allMyRounds().slice().sort(function(a,b){return-byDate(a,b)});if(UI.rid){var r=S.rounds.filter(function(x){return x.id==UI.rid})[0];if(r)return roundDetail(r)}
  var full=rs.filter(function(r){return isFull(r,myScore(r))}),tt=full.map(function(r){return tot(r,myScore(r))});
  var h='<div class="card"><div class="kp"><div><b>'+rs.length+'</b><span>Trận</span></div><div><b>'+(tt.length?Math.round(avg(tt)):"–")+'</b><span>TB (đủ 18 lỗ)</span></div><div><b>'+(tt.length?Math.min.apply(0,tt):"–")+'</b><span>Tốt nhất</span></div></div></div><div class="card"><h2>Các trận</h2>';
  if(!rs.length)h+='<p class="mu">Chưa có trận.</p>';
  rs.forEach(function(r){var c=course(r.cid),hasMe=r.pl.some(function(p){return p.me}),m=myScore(r),n=played(m);h+='<div class="li" data-a="openRound" data-x="'+r.id+'"><div><b>'+esc(c.n)+'</b>'+(r.demo?' <span class="tag">mẫu</span>':"")+(r.conf=="check"?' <span class="tag warn">cần kiểm tra</span>':"")+(hasMe?"":' <span class="tag">không có sếp</span>')+'<small>'+fdate(r.date)+(r.time?' · '+r.time:"")+(n<18?' · '+n+' lỗ':"")+(hasMe?' · cùng ':' · ')+esc(r.pl.filter(function(p){return!hasMe||p!==m}).map(function(p){return p.n}).join(", "))+'</small></div>'+(hasMe?'<div class="sc2"><b>'+tot(r,m)+'</b><small>'+sgn(overOf(r,m))+'</small></div>':'')+'</div>'});h+='</div>';
  var hl={};rs.filter(function(r){return r.pl.some(function(p){return p.me})}).forEach(function(r){var c=course(r.cid);myScore(r).s.forEach(function(v,i){if(v==null)return;var k=r.cid+"|"+i;(hl[k]=hl[k]||[]).push(v-c.par[i])})});
  var worst=Object.keys(hl).filter(function(k){return hl[k].length>1}).sort(function(a,b){return avg(hl[b])-avg(hl[a])}).slice(0,5);
  if(worst.length)h+='<div class="card"><h2>Lỗ hay mất điểm</h2>'+worst.map(function(k){var p=k.split("|");return'<div class="li" data-a="openHole" data-x="'+p[0]+'|'+p[1]+'"><div>'+esc(course(p[0]).n)+' – lỗ '+(+p[1]+1)+' (par '+course(p[0]).par[+p[1]]+')</div><div class="bad">'+sgn(avg(hl[k]))+'/lần</div></div>'}).join("")+'</div>';
  return h}
var _rd=roundDetail;roundDetail=function(r){var h=_rd(r);if(r.sample)h=h.replace('<h2>','<p class="tip small">📄 Chép từ ảnh <b>'+esc(r.file)+'</b>. '+esc(r.note||"")+(r.conf=="check"?" <b>Cần sếp kiểm tra lại các ô này.</b>":"")+'</p><h2>');return h};

/* ---------- So sánh bạn chơi ---------- */
function frStats(name){var w=0,l=0,d=0,n=0,dl=[],my=[],fr=[];mine("rounds").forEach(function(r){var m=myScore(r),f=r.pl.filter(function(p){return p!==m&&p.n==name})[0];if(!f)return;
  var a=0,b=0,k=0;m.s.forEach(function(v,i){if(v!=null&&f.s[i]!=null){a+=v;b+=f.s[i];k++}});if(!k)return;n++;if(a<b)w++;else if(a>b)l++;else d++;dl.push((a-b)/k*18);if(isFull(r,m))my.push(tot(r,m));if(isFull(r,f))fr.push(tot(r,f))});
  return{n:n,w:w,l:l,d:d,diff:dl.length?avg(dl):null,my:my.length?avg(my):null,fr:fr.length?avg(fr):null}}
function statTxt(n){var s=frStats(n);return s.n?s.n+" trận · thắng "+s.w+" – thua "+s.l+(s.d?" – hoà "+s.d:""):"chưa chơi chung"}
var FIXED_G=["Bạn thân","Khách hàng thân"];
function vFriends(){var fs=mine("friends"),tabs=S.groups.concat(["Tất cả"]),g=UI.fg||S.groups[0];if(tabs.indexOf(g)<0)g=tabs[0];
  var mem=g=="Tất cả"?fs:fs.filter(function(f){return f.g==g});
  var h='<div class="card"><h2>👥 So sánh với bạn chơi</h2><div class="gtabs">'+tabs.map(function(t){var on=t==g;return'<span class="gtab'+(on?" on":"")+'"><button data-a="fGroup" data-x="'+esc(t)+'">'+esc(t)+'</button>'+(on&&t!="Tất cả"?'<button class="gx" data-a="fAddOpen" title="Thêm người vào nhóm">+</button>'+(FIXED_G.indexOf(t)<0?'<button class="gx" data-a="delGrp" data-x="'+esc(t)+'" title="Xoá nhóm">×</button>':""):"")+'</span>'}).join("")+'<button class="gtab new" data-a="grpNew">+ Nhóm</button></div>';
  if(UI.fAdd&&g!="Tất cả")h+='<div class="addbox"><div class="row2"><input placeholder="Tên người chơi" data-i="fAddName"><input type="number" inputmode="decimal" placeholder="HDC" data-i="fAddH"></div><div class="row2"><button class="btn g" data-a="fAddClose">Đóng</button><button class="btn" data-a="fAddSave">Thêm vào '+esc(g)+'</button></div>'+(fs.filter(function(f){return f.g!=g}).length?'<p class="small mu">Hoặc chuyển người có sẵn vào nhóm:</p><div class="chips">'+fs.filter(function(f){return f.g!=g}).map(function(f){return'<button class="chip" data-a="fMove" data-x="'+f.id+'">'+esc(f.n)+'</button>'}).join("")+'</div>':"")+'</div>';
  if(UI.grpNew)h+='<div class="addbox"><div class="row2"><input placeholder="Tên nhóm mới" data-i="grpName"><button class="btn" data-a="addGrp">Tạo nhóm</button></div></div>';
  h+=timeChart(mem);
  var st=mem.map(function(f){return[f,frStats(f.n)]}).sort(function(a,b){return b[1].n-a[1].n});
  h+='<div class="sc"><table class="cmp"><tr><th>Bạn chơi</th><th>Trận</th><th>Thắng</th><th>Thua</th><th>Hoà</th><th>Chênh*</th></tr>'+(st.length?st.map(function(x){var s=x[1],dd=s.diff;return'<tr><td><a href="#" data-a="editFr" data-x="'+x[0].id+'">'+esc(x[0].n)+'</a></td><td>'+s.n+'</td><td class="ok">'+s.w+'</td><td class="bad">'+s.l+'</td><td>'+s.d+'</td><td class="'+(dd==null?"":dd<0?"ok":dd>0?"bad":"")+'">'+(dd==null?"–":(dd<0?"Sếp hơn "+(-dd).toFixed(1):dd>0?"Sếp kém "+dd.toFixed(1):"Ngang"))+'</td></tr>'}).join(""):'<tr><td colspan="6" class="mu">Nhóm chưa có ai – bấm + bên cạnh tên nhóm để thêm.</td></tr>')+'</table></div><p class="mu small">Thắng/thua so tổng gậy trên các lỗ cả hai cùng chơi (kể cả trận chưa đủ 18 lỗ). *Chênh = gậy của sếp trừ gậy của bạn, quy về 18 lỗ: số âm (xanh) là sếp hơn. Bấm tên để sửa.</p></div>';
  return h}
function timeChart(mem){var now=new Date(),months=[];for(var i=11;i>=0;i--){var d=new Date(now.getFullYear(),now.getMonth()-i,1);months.push(d.getFullYear()+"-"+pad(d.getMonth()+1))}
  var rs=mine("rounds").filter(function(r){return r.date&&r.date.slice(0,7)>=months[0]});
  function series(fn){return months.map(function(mo){var a=[];rs.forEach(function(r){if(r.date.slice(0,7)!=mo)return;var p=fn(r);if(p&&played(p))a.push(over18(r,p))});return a.length?avg(a):null})}
  var S0=[{n:"Sếp",v:series(myScore)}];mem.forEach(function(f){var v=series(function(r){return r.pl.filter(function(p){return!p.me&&p.n==f.n})[0]});if(v.some(function(x){return x!=null}))S0.push({n:f.n,v:v})});
  S0=S0.slice(0,6);if(!S0.some(function(s){return s.v.some(function(x){return x!=null})}))return'<p class="mu small">Chưa có trận trong 12 tháng qua để vẽ biểu đồ.</p>';
  var all=[];S0.forEach(function(s){s.v.forEach(function(x){if(x!=null)all.push(x)})});var mn=Math.min.apply(0,all)-2,mx=Math.max.apply(0,all)+2,W=330,H=170,X=function(i){return 26+i*(W-36)/11},Y=function(v){return 140-(v-mn)/(mx-mn)*125};
  var col=["var(--b2)","#E0262E","#1F8A4C","#7B3FA0","#D98E04","#0E7490"],h='<h3>Gậy trên par (quy về 18 lỗ) – 12 tháng gần nhất</h3><svg viewBox="0 0 '+W+' '+H+'" class="ch">';
  for(var g=Math.ceil(mn/5)*5;g<=mx;g+=5)h+='<line x1="22" x2="'+(W-6)+'" y1="'+Y(g)+'" y2="'+Y(g)+'" stroke="var(--bd)"/><text x="2" y="'+(Y(g)+3)+'">'+(g>0?"+":"")+g+'</text>';
  months.forEach(function(m,i){if(i%2==0)h+='<text x="'+X(i)+'" y="160" text-anchor="middle">'+m.slice(5)+'/'+m.slice(2,4)+'</text>'});
  S0.forEach(function(s,k){var pts=[];s.v.forEach(function(v,i){if(v!=null)pts.push([X(i),Y(v)])});if(pts.length>1)h+='<polyline fill="none" stroke="'+col[k]+'" stroke-width="'+(k?2:3)+'" points="'+pts.map(function(p){return p.join(",")}).join(" ")+'"/>';pts.forEach(function(p){h+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(k?3:4)+'" fill="'+col[k]+'"/>'})});
  h+='</svg><div class="legend">'+S0.map(function(s,k){return'<span><i style="background:'+col[k]+'"></i>'+esc(s.n)+'</span>'}).join("")+'</div><p class="mu small">Thấp hơn là tốt hơn. Mỗi điểm là trung bình các trận trong tháng; trận chưa đủ 18 lỗ được quy đổi theo số lỗ đã chơi.</p>';return h}
A.fAddOpen=function(){UI.fAdd=!UI.fAdd;UI.grpNew=0;render()};A.fAddClose=function(){UI.fAdd=0;render()};
A.grpNew=function(){UI.grpNew=!UI.grpNew;UI.fAdd=0;render()};
A.fAddSave=function(){var n=(document.querySelector('[data-i="fAddName"]').value||"").trim(),hv=document.querySelector('[data-i="fAddH"]').value;if(!n){toast("Nhập tên người chơi");return}var g=UI.fg||S.groups[0],ex=S.friends.filter(function(f){return f.pid==S.cur&&f.n==n})[0];
  if(ex){ex.g=g;ex.demo=false}else{realize("friends");S.friends.push({id:uid("f"),pid:S.cur,n:n,g:g,h:hv===""?null:+hv,note:""})}toast("Đã thêm "+n+" vào "+g);render()};
A.fMove=function(id){var f=S.friends.filter(function(x){return x.id==id})[0];if(f){f.g=UI.fg||S.groups[0];f.demo=false;render()}};
A.addGrp=function(){var e=document.querySelector('[data-i="grpName"]'),n=(e&&e.value||"").trim();if(n&&S.groups.indexOf(n)<0){S.groups.push(n);UI.fg=n;UI.grpNew=0;UI.fAdd=1;render()}};
A.delGrp=function(x,b){if(FIXED_G.indexOf(x)>=0)return;if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Xoá?";toast("Bấm × lần nữa để xoá nhóm "+x+" (người trong nhóm chuyển sang Bạn chơi)");return}var to=S.groups.indexOf("Bạn chơi")>=0&&x!="Bạn chơi"?"Bạn chơi":"Bạn thân";S.groups=S.groups.filter(function(g){return g!=x});S.friends.forEach(function(f){if(f.g==x)f.g=to});UI.fg=null;render()};

/* ---------- chọn người chơi cùng: hiện luôn thành tích đối đầu ---------- */
var _vl5=vLive;vLive=function(){var h=_vl5();if(S.live)return h;
  return h.replace(/<button class="chip( on)?" data-a="tgPl" data-x="([^"]*)">([^<]*)<\/button>/g,function(m,on,x,t){return'<button class="chip'+(on||"")+'" data-a="tgPl" data-x="'+x+'">'+t+'<small class="cs">'+esc(statTxt(t.replace(/&amp;/g,"&")))+'</small></button>'})};

/* ---------- ghi điểm nhanh: điền par cho cả nhóm ---------- */
var _vl6=vLive;vLive=function(){var h=_vl6();if(!S.live||focusOn())return h;return h.replace('<div class="nav2">','<button class="btn g" data-a="allPar">Điền par cho người chưa nhập ở lỗ này</button><div class="nav2">')};
A.allPar=function(){var L=S.live,par=course(L.cid).par[L.i];L.pl.forEach(function(p){if(p.s[L.i]==null)p.s[L.i]=par});render()};

/* ---------- lời mời chia sẻ: mặc định mỗi trận khi chọn “Rất hài lòng” ---------- */
function tipAllowed(){var p=me();if(p.tipOn==="0")return false;if(p.tipOn==="14")return Date.now()-(S.lastTipAsk||0)>14*864e5;return true}
var _ep5=A.editProf;A.editProf=function(){_ep5();var s=document.querySelector('#modal select[name="tipOn"]');if(s){s.innerHTML='<option value="1">Mỗi trận (khi sếp chọn “Rất hài lòng”)</option><option value="14">Tối đa 1 lần mỗi 14 ngày</option><option value="0">Không hiện</option>';s.value=me().tipOn||"1"}};
