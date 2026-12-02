/* PHATECO Golf Caddie – bản xem thử v2 (02/12/2026). Một tệp, lưu trong máy (localStorage). */
var KEY="phateco-gc-v2",S,UI={tab:"home",sub:{play:"live",more:"menu"},cid:"SLS",hole:0,rid:null,scan:null};
var CLUBS=[["Driver",230],["Gỗ 3",210],["Gỗ 5",195],["Hybrid 4",185],["Sắt 5",170],["Sắt 6",160],["Sắt 7",150],["Sắt 8",140],["Sắt 9",130],["PW",115],["GW",100],["SW",85],["LW",65],["Putter",0]];
var ACC=["Máy đo khoảng cách","Găng tay","Tee dự phòng","Bóng dự phòng","Ô / áo mưa","Kem chống nắng","Nước & đồ ăn nhẹ","Dụng cụ sửa divot"];

/* ---------- tiện ích ---------- */
function $(s){return document.querySelector(s)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function sum(a){return a.reduce(function(x,y){return x+(+y||0)},0)}
function avg(a){return a.length?sum(a)/a.length:0}
function uid(p){return (p||"x")+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function today(){var d=new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function pad(n){return(n<10?"0":"")+n}
function fdate(d){if(!d)return"";var p=d.split("-");return p[2]+"/"+p[1]+"/"+p[0]}
function sgn(x){x=Math.round(x*10)/10;return(x>0?"+":"")+x}
function rnd(seed){var s=seed%2147483647;if(s<=0)s+=2147483646;return function(){s=s*16807%2147483647;return(s-1)/2147483646}}
function hash(str){var h=0;for(var i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))|0;return Math.abs(h)+1}
function toast(m){var t=$("#toast");t.textContent=m;t.className="show";clearTimeout(toast.t);toast.t=setTimeout(function(){t.className=""},2200)}

/* ---------- sân ---------- */
function course(id){return COURSES[id]||(S.customCourses||{})[id]}
function allCourses(){var o={};for(var k in COURSES)o[k]=COURSES[k];var c=S.customCourses||{};for(var j in c)o[j]=c[j];return o}
function teeFactor(c,tee){/* tee: "W" hoặc tên tee; tỷ lệ theo tổng yard */
  if(!tee||tee=="W"||!c.tees)return 1;var w=sum(c.y),t=c.tees.filter(function(x){return x[0]==tee})[0];return t&&t[1]?t[1]/w:1}
function yards(c,i,tee){return Math.round(c.y[i]*teeFactor(c,tee))}
function confTag(c){return c.conf=="real"?'<span class="tag ok">Số liệu thật</span>':c.conf=="partial"?'<span class="tag warn">Một phần ước tính</span>':'<span class="tag bad">Ước tính / minh hoạ</span>'}

/* ---------- dữ liệu mẫu ---------- */
function seed(){
  var pid="p_demo";
  S={v:2,cur:pid,profiles:[{id:pid,name:"Sếp A (dữ liệu mẫu)",birth:1969,beforeTet:"0",hcp:18.4,goal:90,tee:"W",tipOn:"1",photo:"",demo:true}],
  rounds:[],upcoming:[],friends:[],groups:["Bạn thân","Khách hàng thân"],caddies:[],notes:{},bags:{},acc:{},customCourses:{},live:null,demoCleared:{}};
  S.friends=[{id:"f1",pid:pid,n:"Anh Minh",g:"Bạn thân",h:9,note:"Đánh chắc, putt tốt",demo:true},
    {id:"f2",pid:pid,n:"Anh Hùng",g:"Bạn thân",h:24,note:"Đánh xa, hay lệch phải",demo:true},
    {id:"f3",pid:pid,n:"Ông Tanaka (KH)",g:"Khách hàng thân",h:15,note:"Thích chơi sáng sớm",demo:true}];
  S.caddies=[{id:"c1",pid:pid,n:"Caddie Lan",code:"068",cid:"SLS",star:5,note:"Đọc green tốt, nhắc gió chuẩn",demo:true},
    {id:"c2",pid:pid,n:"Caddie Hoa",code:"112",cid:"VPL",star:4,note:"Nhanh nhẹn, nhớ khoảng cách hazard",demo:true}];
  var R=rnd(7),plan=[["2026-11-28","06:30","SLS","c1"],["2026-11-21","13:10","VPL","c2"],["2026-11-14","07:00","LBAB",""],["2026-11-07","06:45","SLS","c1"],["2026-10-31","14:00","DGLAB",""],["2026-10-24","07:15","VT",""]];
  plan.forEach(function(p,k){var c=COURSES[p[2]];function card(base){return c.par.map(function(pr,i){var x=R();return pr+base+(x<.15?-1:x<.55?0:x<.85?1:2)+(c.si&&c.si[i]&&c.si[i]<5&&R()<.4?1:0)})}
    S.rounds.push({id:"r"+k,pid:pid,date:p[0],time:p[1],cid:p[2],tee:"W",cd:p[3],demo:true,note:"",
    pl:[{n:"Tôi",me:1,s:card(0)},{n:"Anh Minh",s:card(-1)},{n:"Anh Hùng",s:card(1)}]})});
  S.upcoming=[{id:"u1",pid:pid,date:addDays(3),time:"06:40",cid:"VPM",tee:"W",cd:"c2",with:["Anh Minh","Ông Tanaka (KH)"],note:"Tiếp khách Nhật – giữ nhịp nhanh",demo:true}];
}
function addDays(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function load(){try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}if(!S||S.v!=2)seed()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast("Không lưu được vào máy (bộ nhớ đầy?)")}}
function me(){return S.profiles.filter(function(p){return p.id==S.cur})[0]||S.profiles[0]}
function mine(col){return S[col].filter(function(x){return x.pid==S.cur})}
function hasDemo(){return S.profiles.some(function(p){return p.demo})||["rounds","upcoming","friends","caddies"].some(function(c){return S[c].some(function(x){return x.demo})})}
/* Khi người dùng nhập dữ liệu thật vào một mục: xoá dữ liệu mẫu của mục đó */
function realize(col){var n=S[col].length;S[col]=S[col].filter(function(x){return!(x.demo&&!x.sample)});if(S[col].length<n)toast("Đã xoá dữ liệu mẫu ở mục này, thay bằng dữ liệu thật")}
function clearAllDemo(){S.profiles.forEach(function(p){if(p.demo){p.demo=false;if(/mẫu/.test(p.name))p.name="Hồ sơ của tôi"}});["rounds","upcoming","friends","caddies"].forEach(function(c){S[c]=S[c].filter(function(x){return!x.demo})})}

/* ---------- vẽ ---------- */
var LOGO='<svg viewBox="0 0 512 512" aria-hidden="true"><defs><clipPath id="lc"><circle cx="256" cy="246" r="168"/></clipPath></defs><rect width="512" height="512" rx="112" fill="#163A8C"/><circle cx="256" cy="246" r="168" fill="#2D5FC4"/><g clip-path="url(#lc)" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="7"><ellipse cx="256" cy="246" rx="74" ry="168"/><ellipse cx="256" cy="246" rx="140" ry="168"/><path d="M88 186h336M88 120h336"/></g><g clip-path="url(#lc)"><path d="M60 330C150 262 250 268 330 300C380 320 420 300 460 284V440H60Z" fill="#3FA35B"/><path d="M60 372C170 318 300 330 460 352V440H60Z" fill="#2E8048"/></g><rect x="296" y="128" width="8" height="180" rx="4" fill="#fff"/><path d="M304 132L384 156L304 182Z" fill="#E0262E"/><circle cx="214" cy="318" r="22" fill="#fff"/><path d="M96 330A176 176 0 1 1 416 330" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/><path d="M120 404Q256 470 392 404" fill="none" stroke="#E0262E" stroke-width="12" stroke-linecap="round"/></svg>';

function render(){
  var p=me();
  $("#who").innerHTML=(p.photo?'<img src="'+p.photo+'">':esc(p.name.charAt(0)));
  $("#whoName").textContent=p.name;
  document.querySelectorAll("#nav button").forEach(function(b){b.classList.toggle("on",b.dataset.t==UI.tab)});
  applyTheme();var F=focusOn();document.body.classList.toggle("focus",F);if(S.focus&&S.focus.on&&!F)S.focus.on=false;if(F){UI.tab="play";UI.sub.play="live"}
  $("#focusBtn").textContent=F?"🎯 Đang tập trung":"🎯 Tập trung";
  var V={home:vHome,play:vPlay,hist:vHist,course:vCourse,more:vMore}[UI.tab];
  if(F){$("#main").innerHTML=focusBar()+vLive();save();return}
  $("#main").innerHTML=(hasDemo()&&!(UI.tab=="home"&&window.hasSample&&hasSample())?'<div class="demo">📌 Đang xem <b>dữ liệu mẫu</b>. Khi sếp nhập dữ liệu thật vào mục nào, mẫu ở mục đó tự xoá. <button class="lnk" data-a="clearDemo">Xoá hết mẫu</button></div>':"")+V();
  save();window.scrollTo(0,0);
}
function seg(key,items){return'<div class="seg">'+items.map(function(it){return'<button class="'+(UI.sub[key]==it[0]?"on":"")+'" data-a="sub" data-x="'+key+'|'+it[0]+'">'+it[1]+'</button>'}).join("")+"</div>"}
function sel(name,opts,cur,extra){return'<select data-c="'+name+'" '+(extra||"")+'>'+opts.map(function(o){return'<option value="'+esc(o[0])+'"'+(o[0]==cur?" selected":"")+">"+esc(o[1])+"</option>"}).join("")+"</select>"}
function courseOpts(){var a=allCourses();return Object.keys(a).map(function(k){return[k,a[k].n]})}
function caddieOpts(){return[["","— Không chọn —"]].concat(mine("caddies").map(function(c){return[c.id,c.n+(c.code?" ("+c.code+")":"")]}))}
function caddieName(id){var c=S.caddies.filter(function(x){return x.id==id})[0];return c?c.n:""}
function myScore(r){var m=r.pl.filter(function(x){return x.me})[0]||r.pl[0];return m}
function tot(r,pl){var c=course(r.cid);return sum(pl.s.map(function(v,i){return v==null?c.par[i]:v}))}
function over(r){var c=course(r.cid);return tot(r,myScore(r))-sum(c.par)}

/* biểu đồ */
function shortN(n){return n.replace("Đồng Mô – ","ĐM ").replace("Sky Lake – ","SL ").replace("Long Biên – ","LB ").replace("Vũ Yên – sân ","VY ").replace(/ \(.*\)/,"").slice(0,10)}
function lineChart(lb,v,goal){if(!v.length)return'<p class="mu">Chưa có trận.</p>';var mn=Math.min.apply(0,v.concat(goal||v[0]))-3,mx=Math.max.apply(0,v.concat(goal||v[0]))+3,n=Math.max(1,v.length-1),Y=function(x){return 110-(x-mn)/(mx-mn)*92},X=function(i){return 24+i*290/n};
  var h='<svg viewBox="0 0 330 140" class="ch">';if(goal)h+='<line x1="20" x2="318" y1="'+Y(goal)+'" y2="'+Y(goal)+'" class="gl"/><text x="318" y="'+(Y(goal)-4)+'" text-anchor="end">mục tiêu '+goal+'</text>';
  h+='<polyline fill="none" class="ln" points="'+v.map(function(x,i){return X(i)+","+Y(x)}).join(" ")+'"/>';
  v.forEach(function(x,i){h+='<circle cx="'+X(i)+'" cy="'+Y(x)+'" r="3.5" class="dt"/><text x="'+X(i)+'" y="'+(Y(x)-8)+'" text-anchor="middle">'+x+'</text><text x="'+X(i)+'" y="132" text-anchor="middle">'+lb[i]+"</text>"});return h+"</svg>"}
function barChart(lb,v,fmt){if(!v.length)return"";var m=Math.max.apply(0,v.map(Math.abs))||1,w=300/v.length,h='<svg viewBox="0 0 330 140" class="ch">';
  v.forEach(function(x,i){var b=Math.abs(x)/m*80,X=16+i*w;h+='<rect x="'+(X+w*.18)+'" y="'+(108-b)+'" width="'+w*.64+'" height="'+Math.max(1,b)+'" rx="4" class="br'+(x<0?" neg":"")+'"/><text x="'+(X+w/2)+'" y="'+(102-b)+'" text-anchor="middle">'+fmt(x)+'</text><text x="'+(X+w/2)+'" y="126" text-anchor="middle">'+esc(lb[i])+"</text>"});return h+"</svg>"}

/* ---------- HOME ---------- */
function vHome(){var p=me(),rs=mine("rounds").slice().sort(function(a,b){return a.date<b.date?-1:1}),tt=rs.map(function(r){return tot(r,myScore(r))}),
  l5=tt.slice(-5),a5=l5.length?Math.round(avg(l5)):"–",best=tt.length?Math.min.apply(0,tt):"–",up=mine("upcoming").filter(function(u){return u.date>=today()}).sort(function(a,b){return(a.date+a.time)<(b.date+b.time)?-1:1})[0];
  var h='<div class="card hero"><div class="kp"><div><b>'+p.hcp+'</b><span>Handicap</span></div><div><b>'+a5+'</b><span>TB 5 trận</span></div><div><b class="'+(a5<=p.goal?"ok":"bad")+'">'+(a5==="–"?"–":sgn(a5-p.goal))+'</b><span>so mục tiêu '+p.goal+'</span></div><div><b>'+best+'</b><span>Tốt nhất</span></div></div></div>';
  if(S.live)h+='<div class="card act"><b>⛳ Đang có trận dở dang</b> – '+esc(course(S.live.cid).n)+', lỗ '+(S.live.i+1)+'<br><button class="btn" data-a="go" data-x="play|live">Tiếp tục ghi điểm</button></div>';
  if(up){var c=course(up.cid);h+='<div class="card"><h2>📅 Trận sắp tới</h2><p><b>'+esc(c.n)+'</b> · '+fdate(up.date)+' · tee '+up.time+(up.cd?' · '+esc(caddieName(up.cd)):"")+'</p>'+miniCourse(up.cid,up.tee)+'<button class="btn" data-a="openPlan" data-x="'+up.id+'">Xem kế hoạch trước trận</button></div>'}
  else h+='<div class="card"><h2>📅 Chưa có trận sắp tới</h2><button class="btn" data-a="editUp">+ Thêm trận sắp tới</button></div>';
  h+='<div class="card"><h2>📈 Phong độ theo trận</h2>'+lineChart(rs.map(function(r){return r.date.slice(8)+"/"+r.date.slice(5,7)}),tt,p.goal)+'</div>';
  if(rs.length){var by={};rs.forEach(function(r){(by[r.cid]=by[r.cid]||[]).push(over(r))});var ks=Object.keys(by);
    h+='<div class="card"><h2>⛳ Theo sân (gậy trên par, TB)</h2>'+barChart(ks.map(function(k){return shortN(course(k).n)}),ks.map(function(k){return avg(by[k])}),function(x){return sgn(x)})+'<p class="mu small">'+ks.map(function(k){return esc(course(k).n)+": "+by[k].length+" trận"}).join(" · ")+'</p></div>';
    var pt={3:[],4:[],5:[]},sl={s:[],m:[],c:[]};rs.forEach(function(r){var c=course(r.cid),m=myScore(r);m.s.forEach(function(v,i){if(v!=null)pt[c.par[i]].push(v-c.par[i])});var hh=+r.time.slice(0,2);(hh<9?sl.s:hh<13?sl.m:sl.c).push(over(r))});
    h+='<div class="card"><h2>🎯 Theo loại lỗ (gậy trên par mỗi lỗ)</h2>'+barChart(["Par 3","Par 4","Par 5"],[avg(pt[3]),avg(pt[4]),avg(pt[5])],function(x){return sgn(x)})+'</div>';
    var nm=["Sáng sớm","Giữa ngày","Chiều"],sv=[avg(sl.s),avg(sl.m),avg(sl.c)],ok=[sl.s.length,sl.m.length,sl.c.length];
    h+='<div class="card"><h2>🕐 Theo khung giờ tee</h2>'+barChart(nm.map(function(n,i){return n+" ("+ok[i]+")"}),sv,function(x){return x?sgn(x):""})+insight(pt,sv,ok,nm)+'</div>'}
  return h}
function insight(pt,sv,ok,nm){var w=[3,4,5].sort(function(a,b){return avg(pt[b])-avg(pt[a])})[0],bi=-1;sv.forEach(function(x,i){if(ok[i]&&(bi<0||x<sv[bi]))bi=i});
  return'<p class="tip">💡 Sếp mất nhiều gậy nhất ở <b>par '+w+'</b> ('+sgn(avg(pt[w]))+'/lỗ)'+(bi>=0?'; chơi tốt nhất khung <b>'+nm[bi]+'</b>':'')+'. Tập trung luyện phần này trước trận tới.</p>'}

/* ---------- minh hoạ lỗ ---------- */
function holeSVG(cid,i,tee,big){var c=course(cid),par=c.par[i],y=yards(c,i,tee),R=rnd(hash(cid+"-"+i)),dog=par==3?0:(R()<.35?-1:R()<.55?1:0),W=200,H=big?380:300;
  var tx=100,ty=H-24,gx=100+dog*48,gy=58+(par==3?(H-60)*(1-Math.min(1,y/230))*.5:0),mx=100+dog*-6,my=(ty+gy)/2+(dog?20:0);
  var fw='M'+(tx-16)+' '+(ty-14)+' Q'+(mx-38)+' '+my+' '+(gx-30)+' '+(gy+26)+' L'+(gx+30)+' '+(gy+26)+' Q'+(mx+38)+' '+my+' '+(tx+16)+' '+(ty-14)+'Z';
  var h='<svg viewBox="0 0 '+W+' '+H+'" class="hole'+(big?" big":"")+'"><rect width="'+W+'" height="'+H+'" rx="14" fill="#2f6e44"/><rect width="'+W+'" height="26" rx="14" fill="#1d4a2d"/><rect y="14" width="'+W+'" height="12" fill="#1d4a2d"/>';
  if(par>3)h+='<path d="'+fw+'" fill="#5fae6e"/>';
  var water=R()<.45,bunk=1+Math.floor(R()*3);
  if(water){var wy=par==3?gy+50:my+(R()<.5?-30:30),wx=R()<.5?28:W-28;h+='<ellipse cx="'+(par==3?gx:wx)+'" cy="'+wy+'" rx="'+(par==3?44:22)+'" ry="'+(par==3?14:40)+'" fill="#3d8fd1" opacity=".9"/>'}
  for(var b=0;b<bunk;b++){var bx=gx+(b%2?34:-34),by=gy+10+b*6;h+='<ellipse cx="'+bx+'" cy="'+by+'" rx="11" ry="7" fill="#efe1b0"/>'}
  if(par>3&&R()<.6)h+='<ellipse cx="'+(mx+(R()<.5?-30:30))+'" cy="'+(my+18)+'" rx="12" ry="8" fill="#efe1b0"/>';
  h+='<ellipse cx="'+gx+'" cy="'+gy+'" rx="26" ry="19" fill="#86d08f"/><line x1="'+gx+'" y1="'+(gy-26)+'" x2="'+gx+'" y2="'+gy+'" stroke="#fff" stroke-width="2"/><path d="M'+gx+' '+(gy-26)+' l14 5 l-14 5z" fill="#E0262E"/>';
  h+='<rect x="'+(tx-12)+'" y="'+(ty-6)+'" width="24" height="12" rx="3" fill="#86d08f"/><circle cx="'+tx+'" cy="'+ty+'" r="3" fill="#fff"/>';
  h+='<text x="10" y="18" class="ht">Lỗ '+(i+1)+' · Par '+par+'</text><text x="'+(W-10)+'" y="18" text-anchor="end" class="ht">'+y+' yd</text>';
  if(c.si&&c.si[i])h+='<text x="10" y="'+(H-8)+'" class="ht sm">Độ khó '+c.si[i]+'/18</text>';
  h+='<text x="'+(W-10)+'" y="'+(H-8)+'" text-anchor="end" class="ht sm">minh hoạ giả định</text></svg>';return h}
function miniCourse(cid,tee){var c=course(cid);return'<div class="strip">'+c.par.map(function(p,i){return'<div class="mh" data-a="openHole" data-x="'+cid+'|'+i+'"><small>'+(i+1)+'</small><b>'+p+'</b><i>'+yards(c,i,tee)+'</i></div>'}).join("")+'</div><p class="mu small">Par '+sum(c.par)+' · '+sum(c.par.map(function(_,i){return yards(c,i,tee)}))+' yard (tee '+(tee=="W"||!tee?"Trắng":esc(tee))+') · bấm số lỗ để xem minh hoạ '+confTag(c)+'</p>'}

/* ---------- tư vấn ---------- */
function bag(){var b=S.bags[S.cur];if(!b){b={};CLUBS.forEach(function(c,i){b[c[0]]={on:c[0]!="Gỗ 5",d:c[1]}});S.bags[S.cur]=b}return b}
function clubFor(d){var b=bag(),a=CLUBS.filter(function(c){return b[c[0]]&&b[c[0]].on&&b[c[0]].d>0&&c[0]!="Driver"}).map(function(c){return[c[0],b[c[0]].d]});if(!a.length)return null;return a.sort(function(p,q){return Math.abs(p[1]-d)-Math.abs(q[1]-d)})[0]}
function holeHistory(cid,i){var a=[];mine("rounds").forEach(function(r){if(r.cid==cid){var v=myScore(r).s[i];if(v!=null)a.push(v-course(cid).par[i])}});return a}
function advice(cid,i,tee,form){var c=course(cid),par=c.par[i],y=yards(c,i,tee),si=c.si&&c.si[i],hist=holeHistory(cid,i),ha=hist.length?avg(hist):null,b=bag(),drv=b.Driver&&b.Driver.on?b.Driver.d:210,out=[];
  if(par==3){var k=clubFor(y);out.push("<b>Chiến thuật:</b> nhắm giữa green, không nhắm cờ nếu cờ sát mép/nước.");if(k)out.push("<b>Gậy gợi ý:</b> "+k[0]+" (~"+k[1]+" yd) cho "+y+" yd. Gió ngược hoặc lên dốc: thêm 1 gậy.")}
  else{var rem=y-drv;if(par==4&&y<=320){var k2=clubFor(Math.max(150,y-110));out.push("<b>Chiến thuật:</b> par 4 ngắn – không cần driver. Tee bằng "+(k2?k2[0]:"gậy chắc tay")+" để còn ~100 yd vào green.")}
    else if(par==5){var k3=clubFor(100);out.push("<b>Chiến thuật:</b> chia 3 cú. Tee driver vào fairway, cú 2 đặt bóng còn ~100 yd, cú 3 "+(k3?k3[0]:"wedge")+" vào green.")}
    else{var k4=clubFor(rem);out.push("<b>Chiến thuật:</b> tee driver (~"+drv+" yd) ưu tiên fairway; còn ~"+Math.max(0,rem)+" yd"+(k4?" → "+k4[0]:"")+". Hụt green thì để bóng phía trước green.")}}
  if(si&&si<=4)out.push("⚠️ Đây là lỗ <b>khó</b> của sân (độ khó "+si+"/18): chấp nhận bogey, tránh mạo hiểm.");
  if(si&&si>=15)out.push("✅ Lỗ <b>dễ</b> (độ khó "+si+"/18): cơ hội lấy par/birdie.");
  if(ha!==null)out.push("📊 Lịch sử của sếp ở lỗ này: <b class='"+(ha>1?"bad":"ok")+"'>"+sgn(ha)+"</b> gậy/par ("+hist.length+" lần)."+(ha>1?" Hay mất điểm – đánh an toàn.":""));
  if(form!=null){if(form>=3)out.push("🧘 Các lỗ gần nhất đang +"+form+": hít thở sâu, chọn gậy chắc, đừng cố gỡ trong một cú.");else if(form<=0)out.push("🔥 Phong độ tốt ("+(form==0?"đúng par":sgn(form))+" ở các lỗ gần nhất) – giữ nhịp và routine.")}
  var hn=S.notes[S.cur+"|"+cid+"|"+i],cn=S.notes[S.cur+"|"+cid];if(hn)out.push("📝 <b>Ghi chú của sếp:</b> "+esc(hn));if(cn&&i==0)out.push("📝 <b>Ghi chú sân:</b> "+esc(cn));
  return"<ul class='adv'>"+out.map(function(x){return"<li>"+x+"</li>"}).join("")+"</ul>"}

/* ---------- PLAY: hôm nay / sắp tới / quét ---------- */
function vPlay(){var h=seg("play",[["live","▶️ Hôm nay"],["up","📅 Sắp tới"],["scan","📷 Ghi bảng điểm"]]);return h+({live:vLive,up:vUp,scan:vScan})[UI.sub.play]()}
function vLive(){var L=S.live;if(!L){var p=me(),d=UI.start||(UI.start={cid:(mine("upcoming")[0]||{}).cid||"SLS",tee:p.tee||"W",time:new Date().toTimeString().slice(0,5),cd:"",pl:{}});
  var c=course(d.cid),h='<div class="card"><h2>Bắt đầu trận hôm nay</h2><label>Sân'+sel("st.cid",courseOpts(),d.cid)+'</label><div class="row2"><label>Tee'+sel("st.tee",teeOpts(c),d.tee)+'</label><label>Giờ tee<input type="time" data-c="st.time" value="'+d.time+'"></label></div><label>Caddie'+sel("st.cd",caddieOpts(),d.cd)+'</label>';
  h+='<p><b>Chơi cùng</b> <input class="srch" placeholder="Tìm tên…" data-i="fsearch" value="'+esc(UI.fq||"")+'"></p><div class="chips">'+mine("friends").filter(function(f){return!UI.fq||(f.n+f.g).toLowerCase().indexOf(UI.fq.toLowerCase())>=0}).map(function(f){return'<button class="chip'+(d.pl[f.n]?" on":"")+'" data-a="tgPl" data-x="'+esc(f.n)+'">'+esc(f.n)+'</button>'}).join("")+'</div>';
  h+='<button class="btn big" data-a="startLive">Bắt đầu ghi điểm</button></div><div class="card"><h2>Sân '+esc(c.n)+'</h2>'+miniCourse(d.cid,d.tee)+'</div>';return h}
  var c=course(L.cid),i=L.i,par=c.par[i],m=L.pl[0],x=[];m.s.forEach(function(v,j){if(v!=null)x.push(v-c.par[j])});var form=x.length?sum(x.slice(-3)):null;
  var h='<div class="card"><div class="lh"><div><h2>'+esc(c.n)+'</h2><span class="mu small">'+fdate(L.date)+' · tee '+L.time+(L.cd?' · '+esc(caddieName(L.cd)):"")+'</span></div><button class="btn g sm" data-a="finishLive">Kết thúc & lưu</button></div><div class="holes">'+c.par.map(function(_,j){var dn=L.pl.every(function(p){return p.s[j]!=null});return'<button class="hb'+(j==i?" on":dn?" done":"")+'" data-a="liveHole" data-x="'+j+'">'+(j+1)+'</button>'}).join("")+'</div></div>';
  h+='<div class="card"><div class="lh"><h2>Lỗ '+(i+1)+' · Par '+par+' · '+yards(c,i,L.tee)+' yd</h2></div>';
  L.pl.forEach(function(p,k){var pl=0,pp=0;p.s.forEach(function(v,j){if(v!=null){pl+=v;pp+=c.par[j]}});h+='<div class="sr"><div><b>'+esc(p.n)+'</b><small>'+(pp?sgn(pl-pp)+" (tổng "+pl+")":"chưa có điểm")+'</small></div><div class="stp"><button data-a="adj" data-x="'+k+'|-1">−</button><b>'+(p.s[i]==null?"–":p.s[i])+'</b><button data-a="adj" data-x="'+k+'|1">+</button></div></div>'});
  h+='<div class="nav2"><button class="btn g" data-a="liveHole" data-x="'+Math.max(0,i-1)+'">◀ Lỗ trước</button><button class="btn" data-a="liveHole" data-x="'+Math.min(17,i+1)+'">Lỗ sau ▶</button></div><p class="mu small">Bấm + lần đầu sẽ điền bằng par. Lỗ để trống khi lưu được tính bằng par.</p></div>';
  h+='<div class="card"><h2>🎯 Tư vấn lỗ '+(i+1)+'</h2><div class="hw">'+holeSVG(L.cid,i,L.tee)+'<div>'+advice(L.cid,i,L.tee,form)+(aiReady()&&!focusOn()?'<button class="btn g" data-a="aiHole" data-x="'+L.cid+'|'+i+'">🤖 Hỏi PHATECO Caddie</button><div id="aiOut" class="tip" style="display:none;white-space:pre-wrap;margin-top:8px"></div>':'')+'</div></div>'+(i<17&&!focusOn()?'<details><summary>Lỗ kế tiếp: '+(i+2)+' · Par '+c.par[i+1]+' · '+yards(c,i+1,L.tee)+' yd</summary>'+advice(L.cid,i+1,L.tee,null)+'</details>':"")+'</div>';return h}
function teeOpts(c){return[["W","Trắng (mặc định)"]].concat((c.tees||[]).filter(function(t){return!/white|trắng|regular/i.test(t[0])}).map(function(t){return[t[0],t[0]+" ~ "+t[1]+" yd (ước tính theo tỷ lệ)"]}))}

function vUp(){var u=mine("upcoming").sort(function(a,b){return(a.date+a.time)<(b.date+b.time)?-1:1}),h='<div class="card"><div class="lh"><h2>Trận sắp tới</h2><button class="btn sm" data-a="editUp">+ Thêm</button></div>';
  if(!u.length)h+='<p class="mu">Chưa có trận nào.</p>';
  u.forEach(function(x){var c=course(x.cid);h+='<div class="li"><div data-a="openPlan" data-x="'+x.id+'"><b>'+esc(c.n)+'</b>'+(x.demo?' <span class="tag">mẫu</span>':"")+'<small>'+fdate(x.date)+' · tee '+x.time+(x.with&&x.with.length?' · cùng '+esc(x.with.join(", ")):"")+'</small></div><button class="ic" data-a="editUp" data-x="'+x.id+'">✏️</button></div>'});h+='</div>';
  if(UI.plan){var p=S.upcoming.filter(function(x){return x.id==UI.plan})[0];if(p)h+=plan(p)}return h}
function plan(u){var c=course(u.cid),t=u.time.split(":"),tm=+t[0]*60+ +t[1],f=function(m){m=(m+1440)%1440;return pad(Math.floor(m/60))+":"+pad(m%60)};
  var early=tm<8*60,after=tm>=12*60,hard=c.si?c.par.map(function(_,i){return i}).filter(function(i){return c.si[i]&&c.si[i]<=4}):[],hist=mine("rounds").filter(function(r){return r.cid==u.cid});
  var h='<div class="card"><h2>📋 Kế hoạch: '+esc(c.n)+' – '+fdate(u.date)+'</h2>';
  h+='<div class="tl"><div><b>'+f(tm-8*60-60)+'</b> Đi ngủ (ngủ đủ 7–8 tiếng)</div><div><b>'+f(tm-150)+'</b> Thức dậy, uống nước</div><div><b>'+f(tm-120)+'</b> Ăn sáng nhẹ: tinh bột + đạm, tránh đồ nhiều dầu mỡ</div><div><b>'+f(tm-60)+'</b> Có mặt ở sân, check-in, gặp caddie'+(u.cd?' <b>'+esc(caddieName(u.cd))+'</b>':"")+'</div><div><b>'+f(tm-40)+'</b> Khởi động 10 phút + tập 20–30 bóng + putt 10 phút</div><div><b>'+u.time+'</b> Phát bóng lỗ 1</div></div>';
  h+='<p class="tip">'+(early?"🌅 Tee sớm: mặc thêm áo khoác mỏng, sương làm bóng lăn ít – đánh dư khoảng cách tiếp cận.":after?"☀️ Tee chiều: chống nắng, uống nước mỗi 2–3 lỗ, mang muối/điện giải.":"🌤️ Tee giữa buổi: chú ý nắng và nước uống.")+' <i>(Gợi ý chung, không phải tư vấn y tế. Bản sau sẽ lấy dự báo thời tiết thật.)</i></p>';
  if(hist.length)h+='<p>📊 Anh đã chơi sân này <b>'+hist.length+'</b> lần, TB '+sgn(avg(hist.map(over)))+' so với par.</p>';
  if(hard.length)h+='<p>⚠️ Lỗ khó nhất (theo chỉ số khó): '+hard.map(function(i){return"lỗ "+(i+1)+" (par "+c.par[i]+")"}).join(", ")+'.</p>';
  if(u.with&&u.with.length)h+='<p>👥 Chơi cùng: '+u.with.map(function(n){var fr=S.friends.filter(function(x){return x.n==n})[0];return esc(n)+(fr&&fr.h!=null?" (HC "+fr.h+")":"")+(fr&&fr.note?" – "+esc(fr.note):"")}).join("; ")+'</p>';
  if(u.note)h+='<p>📝 '+esc(u.note)+'</p>';
  var cn=S.notes[S.cur+"|"+u.cid];if(cn)h+='<p>📝 Ghi chú sân: '+esc(cn)+'</p>';
  var b=bag(),n=CLUBS.filter(function(x){return b[x[0]]&&b[x[0]].on}).length,ac=S.acc[S.cur]||{};h+='<p>🎒 Túi gậy: <b>'+n+'/14</b> gậy'+(n>14?' <b class="bad">– quá 14 gậy!</b>':"")+'. Phụ kiện còn thiếu: '+(ACC.filter(function(a){return!ac[a]}).join(", ")||"đủ")+'.</p>';
  h+='<h3>Sân hôm đó</h3>'+miniCourse(u.cid,u.tee)+'<button class="btn big" data-a="startFromUp" data-x="'+u.id+'">▶️ Bắt đầu trận này</button></div>';return h}

function vScan(){var d=UI.scan,h='<div class="card"><h2>📷 Ghi bảng điểm giấy</h2><p class="mu">Chụp hoặc chọn ảnh bảng điểm để lưu kèm, rồi nhập số vào lưới. Ở bản xem thử, PHATECO Caddie đọc ảnh trực tiếp trong trang này (sếp sẽ được hỏi cho phép). Bản cài đặt chính thức sẽ dùng Claude API qua máy chủ riêng của PHATECO.</p><label class="btn g">Chọn / chụp ảnh<input type="file" accept="image/*" capture="environment" hidden data-f="scanImg"></label>'+(d&&d.img?'<img class="sp" src="'+d.img+'">'+(CAP.ai?'<button class="btn big" data-a="aiRead">🤖 PHATECO Caddie đọc ảnh</button>':'<p class="mu small">Đọc bằng AI chưa khả dụng ở trình xem này – sếp nhập tay bên dưới.</p>'):"")+(d&&d.ai?'<p class="tip">'+esc(d.ai)+'</p>':"")+'</div>';
  if(!d){UI.scan=d={cid:"SLS",date:today(),time:"07:00",tee:"W",img:"",pl:[{n:(S.claimed||"Sếp"),me:1,s:Array(18).fill(null)}]}}
  var c=course(d.cid);h+='<div class="card"><label>Sân'+sel("sc.cid",courseOpts(),d.cid)+'</label><div class="row2"><label>Ngày<input type="date" data-c="sc.date" value="'+d.date+'"></label><label>Giờ tee<input type="time" data-c="sc.time" value="'+d.time+'"></label></div>'+scoreGrid(c,d.pl,"sc")+'<div class="row2"><input placeholder="Thêm người chơi" data-i="scName"><button class="btn g" data-a="scAdd">+ Người</button></div><button class="btn big" data-a="scSave">Lưu trận vào lịch sử</button></div>';return h}
function scoreGrid(c,pl,pre){var h='<div class="sc"><table><tr><th>Lỗ</th>'+c.par.map(function(_,i){return"<th>"+(i+1)+"</th>"}).join("")+'<th>Σ</th></tr><tr class="pr"><td>Par</td>'+c.par.map(function(p){return"<td>"+p+"</td>"}).join("")+"<td>"+sum(c.par)+"</td></tr>";
  pl.forEach(function(p,k){h+="<tr><td>"+esc(p.n)+"</td>"+p.s.map(function(v,i){var cl=(p.u&&p.u.indexOf(i)>=0?" un":"")+(v==null?"":v<c.par[i]?" bi":v>c.par[i]+1?" db":"");return'<td><input class="sn'+cl+'" inputmode="numeric" value="'+(v==null?"":v)+'" data-c="'+pre+'.s|'+k+'|'+i+'"></td>'}).join("")+"<td><b>"+sum(p.s)+"</b></td></tr>"});return h+"</table></div>"}

/* ---------- LỊCH SỬ ---------- */
function vHist(){var rs=mine("rounds").sort(function(a,b){return a.date<b.date?1:-1});if(UI.rid){var r=S.rounds.filter(function(x){return x.id==UI.rid})[0];if(r)return roundDetail(r)}
  var tt=rs.map(function(r){return tot(r,myScore(r))}),h='<div class="card"><div class="kp"><div><b>'+rs.length+'</b><span>Trận</span></div><div><b>'+(tt.length?Math.round(avg(tt)):"–")+'</b><span>Điểm TB</span></div><div><b>'+(tt.length?Math.min.apply(0,tt):"–")+'</b><span>Tốt nhất</span></div></div></div><div class="card"><h2>Các trận</h2>';
  if(!rs.length)h+='<p class="mu">Chưa có trận. Ghi ở mục Trận → Hôm nay hoặc Ghi bảng điểm.</p>';
  rs.forEach(function(r){var c=course(r.cid);h+='<div class="li" data-a="openRound" data-x="'+r.id+'"><div><b>'+esc(c.n)+'</b>'+(r.demo?' <span class="tag">mẫu</span>':"")+'<small>'+fdate(r.date)+' · '+r.time+(r.cd?' · '+esc(caddieName(r.cd)):"")+'</small></div><div class="sc2"><b>'+tot(r,myScore(r))+'</b><small>'+sgn(over(r))+'</small></div></div>'});h+='</div>';
  var opp={};rs.forEach(function(r){var mt=tot(r,myScore(r));r.pl.forEach(function(p){if(p.me)return;var o=opp[p.n]=opp[p.n]||{w:0,l:0,d:0};var t=tot(r,p);if(mt<t)o.w++;else if(mt>t)o.l++;else o.d++})});
  var ks=Object.keys(opp);if(ks.length)h+='<div class="card"><h2>Đối đầu</h2>'+ks.map(function(k){var o=opp[k];return'<div class="li"><div><b>'+esc(k)+'</b></div><div>Thắng '+o.w+' · Thua '+o.l+(o.d?' · Hoà '+o.d:"")+'</div></div>'}).join("")+'</div>';
  var hl={};rs.forEach(function(r){var c=course(r.cid);myScore(r).s.forEach(function(v,i){if(v==null)return;var k=r.cid+"|"+i;(hl[k]=hl[k]||[]).push(v-c.par[i])})});
  var worst=Object.keys(hl).filter(function(k){return hl[k].length>1}).sort(function(a,b){return avg(hl[b])-avg(hl[a])}).slice(0,5);
  if(worst.length)h+='<div class="card"><h2>Lỗ hay mất điểm</h2>'+worst.map(function(k){var p=k.split("|");return'<div class="li" data-a="openHole" data-x="'+p[0]+'|'+p[1]+'"><div>'+esc(course(p[0]).n)+' – lỗ '+(+p[1]+1)+'</div><div class="bad">'+sgn(avg(hl[k]))+'/lần</div></div>'}).join("")+'</div>';
  return h}
function roundDetail(r){var c=course(r.cid);return'<div class="card"><button class="lnk" data-a="closeRound">◀ Lịch sử</button><h2>'+esc(c.n)+'</h2><div class="row2"><label>Ngày<input type="date" data-c="rd.date" value="'+r.date+'"></label><label>Giờ tee<input type="time" data-c="rd.time" value="'+r.time+'"></label></div><label>Caddie'+sel("rd.cd",caddieOpts(),r.cd)+'</label><label>Ghi chú<textarea data-c="rd.note" rows="2">'+esc(r.note||"")+'</textarea></label>'+scoreGrid(c,r.pl,"rd")+'<p class="mu small">Sửa trực tiếp các ô, tự lưu. Ô xanh: dưới par; ô đỏ: từ double bogey.</p><button class="btn red" data-a="delRound">Xoá trận này</button></div>'}

/* ---------- SÂN ---------- */
function vCourse(){var a=allCourses(),c=course(UI.cid)||COURSES.SLS,i=UI.hole,tee=me().tee||"W";
  var h='<div class="card"><label>Chọn sân'+sel("cs.cid",courseOpts(),UI.cid)+'</label><h2>'+esc(c.n)+' '+confTag(c)+'</h2><p class="mu small">'+esc(c.club)+' · '+esc(c.area)+(c.des?' · TK: '+esc(c.des):"")+(c.yr?' · '+esc(c.yr):"")+'</p>';
  if(c.tees)h+='<div class="sc"><table><tr><th>Tee</th><th>Yard</th><th>Rating/Slope</th></tr>'+c.tees.map(function(t){return"<tr><td>"+esc(t[0])+"</td><td>"+t[1]+"</td><td>"+(t[2]||"–")+"</td></tr>"}).join("")+'</table></div>';
  h+='<p class="mu small">'+esc(c.note||"")+'</p>'+miniCourse(UI.cid,tee)+'<label>📝 Ghi chú của sếp về sân<textarea rows="2" data-c="note.c" placeholder="VD: green nhanh, gió chiều mạnh…">'+esc(S.notes[S.cur+"|"+UI.cid]||"")+'</textarea></label></div>';
  h+='<div class="card" id="hc"><div class="holes">'+c.par.map(function(_,j){return'<button class="hb'+(j==i?" on":"")+'" data-a="cHole" data-x="'+j+'">'+(j+1)+'</button>'}).join("")+'</div><div class="hw">'+holeSVG(UI.cid,i,tee,1)+'<div>'+advice(UI.cid,i,tee,null)+(CAP.ai?'<button class="btn g" data-a="aiHole" data-x="'+UI.cid+'|'+i+'">🤖 Hỏi PHATECO Caddie về lỗ này</button><div id="aiOut" class="tip" style="display:none;white-space:pre-wrap;margin-top:8px"></div>':'')+'<label>📝 Ghi chú lỗ '+(i+1)+'<textarea rows="2" data-c="note.h" placeholder="VD: green dốc trái-phải, cờ sau thì đánh dư">'+esc(S.notes[S.cur+"|"+UI.cid+"|"+i]||"")+'</textarea></label></div></div><p class="mu small">Hình lỗ là <b>minh hoạ giả định</b> (vị trí nước/bunker không phải thật). Par, yard, độ khó lấy theo nguồn bên dưới.</p></div>';
  h+='<div class="card"><h3>Nguồn số liệu (tra cứu 02/12/2026)</h3><ul class="small">'+(c.src||[]).map(function(s){return'<li>'+(s[1]?'<a href="'+s[1]+'" target="_blank" rel="noopener">'+esc(s[0])+'</a>':esc(s[0]))+'</li>'}).join("")+'</ul><button class="btn g" data-a="addCourse">+ Thêm sân khác</button></div>';return h}

/* ---------- THÊM ---------- */
function vMore(){var s=UI.sub.more;if(s!="menu"){var f={fr:vFriends,cd:vCaddie,bag:vBag,prof:vProf,learn:vLearn,data:vData}[s];return'<button class="lnk" data-a="sub" data-x="more|menu">◀ Mục khác</button>'+f()}
  return'<div class="grid">'+[["prof","⚙️","Cài đặt người dùng"],["fr","👥","Bạn chơi & khách"],["cd","🧢","Caddie"],["bag","🏌️","Túi gậy"],["learn","🎓","Học & hướng dẫn"],["data","💾","Sao lưu / đổi máy"]].map(function(x){return'<button class="tile" data-a="sub" data-x="more|'+x[0]+'"><span>'+x[1]+'</span>'+x[2]+'</button>'}).join("")+'</div>'}
function vProf(){var h='<div class="card"><h2>Hồ sơ người chơi</h2><p class="mu small">Mỗi sếp một hồ sơ; dữ liệu tách riêng theo hồ sơ. Anh Dũng có thể tạo hồ sơ để ghi nhận thay (cần sếp đồng ý).</p>';
  S.profiles.forEach(function(p){h+='<div class="li"><div data-a="useProf" data-x="'+p.id+'"><b>'+esc(p.name)+'</b>'+(p.id==S.cur?' <span class="tag ok">đang dùng</span>':"")+'<small>HC '+p.hcp+' · mục tiêu '+p.goal+'</small></div><button class="ic" data-a="editProf" data-x="'+p.id+'">✏️</button></div>'});
  return h+'<button class="btn" data-a="editProf">+ Thêm hồ sơ</button></div>'}
function vFriends(){var fs=mine("friends"),h='<div class="card"><div class="lh"><h2>Bạn chơi & khách hàng</h2><button class="btn sm" data-a="editFr">+ Thêm</button></div>';
  S.groups.forEach(function(g){var m=fs.filter(function(f){return f.g==g});h+='<h3>'+esc(g)+' ('+m.length+')</h3>'+(m.length?m.map(frRow).join(""):'<p class="mu small">Chưa có ai.</p>')});
  var other=fs.filter(function(f){return S.groups.indexOf(f.g)<0});if(other.length)h+='<h3>Khác</h3>'+other.map(frRow).join("");
  return h+'<div class="row2"><input placeholder="Tên nhóm mới" data-i="grpName"><button class="btn g" data-a="addGrp">+ Nhóm</button></div></div>'}
function frRow(f){return'<div class="li"><div><b>'+esc(f.n)+'</b>'+(f.demo?' <span class="tag">mẫu</span>':"")+'<small>HC '+(f.h==null?"?":f.h)+(f.note?' · '+esc(f.note):"")+'</small></div><button class="ic" data-a="editFr" data-x="'+f.id+'">✏️</button></div>'}
function vCaddie(){var cs=mine("caddies"),h='<div class="card"><div class="lh"><h2>Caddie</h2><button class="btn sm" data-a="editCd">+ Thêm</button></div><p class="mu small">Chỉ lưu thông tin công việc: tên/mã, sân, đánh giá, ghi chú.</p>';
  var all=mine("rounds"),ga=all.length?avg(all.map(over)):0;
  cs.forEach(function(c){var rr=all.filter(function(r){return r.cd==c.id}),a=rr.length?avg(rr.map(over)):null;h+='<div class="li"><div><b>'+esc(c.n)+'</b>'+(c.code?' #'+esc(c.code):"")+(c.demo?' <span class="tag">mẫu</span>':"")+'<small>'+"★".repeat(c.star||0)+"☆".repeat(5-(c.star||0))+(c.cid&&course(c.cid)?' · '+esc(course(c.cid).n):"")+(c.note?' · '+esc(c.note):"")+'<br>'+(rr.length?rr.length+' trận cùng, TB '+sgn(a)+' (chung '+sgn(ga)+')':'Chưa đi trận nào')+'</small></div><button class="ic" data-a="editCd" data-x="'+c.id+'">✏️</button></div>'});
  if(!cs.length)h+='<p class="mu">Chưa có caddie.</p>';return h+'</div>'}
function vBag(){var b=bag(),n=CLUBS.filter(function(c){return b[c[0]].on}).length,ac=S.acc[S.cur]||(S.acc[S.cur]={});
  var h='<div class="card"><h2>Túi gậy ('+n+'/14)</h2>'+(n>14?'<p class="bad">Quá 14 gậy – vi phạm luật.</p>':"")+'<p class="mu small">Nhập khoảng cách bay (carry) thật của sếp – dùng để gợi ý chọn gậy.</p>';
  CLUBS.forEach(function(c){var x=b[c[0]];h+='<div class="li"><label class="ck"><input type="checkbox" '+(x.on?"checked":"")+' data-c="bag.on|'+c[0]+'"> '+c[0]+'</label>'+(c[0]=="Putter"?"":'<span><input class="sn w" inputmode="numeric" value="'+x.d+'" data-c="bag.d|'+c[0]+'"> yd</span>')+'</div>'});
  h+='</div><div class="card"><h2>Phụ kiện</h2>'+ACC.map(function(a){return'<div class="li"><label class="ck"><input type="checkbox" '+(ac[a]?"checked":"")+' data-c="acc|'+esc(a)+'"> '+esc(a)+'</label></div>'}).join("")+'</div>';return h}
function vLearn(){var T=[["Chiến thuật sân (course management)","Mỗi lỗ quyết định một kế hoạch trước khi lên tee: điểm rơi an toàn, khoảng cách còn lại ưa thích (thường 90–110 yd). Với lỗ khó, chấp nhận bogey."],["Khoảng cách wedge","Đo carry thật của PW/GW/SW/LW, các gậy cách nhau đều 10–15 yd. Nhập ở Túi gậy để app gợi ý đúng."],["Routine putt","Đọc độ dốc từ phía thấp, chọn điểm nhắm, 2 lần vung thử, putt. Lặp lại cùng một nhịp mỗi lần."],["Nhịp swing","Tỷ lệ backswing:downswing khoảng 3:1 giúp chạm bóng ổn định. Tập với máy đếm nhịp."],["Chơi sân gió biển (Đồi Rồng, Vũ Yên)","Gió ngược: thêm 1–2 gậy, đánh bóng thấp, cầm gậy ngắn lại. Gió xuôi: bóng lăn xa, nhắm phía trước green."],["Sức khoẻ trên sân","Uống nước đều, khởi động kỹ, nghỉ đủ. Đây là gợi ý chung, không thay tư vấn y tế."]];
  return'<div class="card"><h2>📖 Cách dùng nhanh</h2><ol class="small"><li><b>Trận → Hôm nay:</b> chọn sân, bạn chơi, caddie → ghi điểm từng lỗ, xem tư vấn và hình lỗ.</li><li><b>Trận → Sắp tới:</b> thêm lịch, xem kế hoạch giờ ngủ/đến sân/khởi động.</li><li><b>Trận → Ghi bảng điểm:</b> nhập lại bảng điểm giấy.</li><li><b>Sân:</b> số liệu thật từng lỗ, ghi chú riêng cho sân/lỗ.</li><li><b>Mục khác:</b> bạn chơi, caddie, túi gậy, sao lưu.</li><li>Mọi mục đều sửa được bằng nút ✏️.</li></ol></div><div class="card"><h2>🎓 Chuyên đề</h2>'+T.map(function(x){return"<details><summary>"+x[0]+"</summary><p>"+x[1]+"</p></details>"}).join("")+'<p class="mu small">Nội dung mẫu; bản thật nên có HLV cập nhật định kỳ kèm nguồn.</p></div>'}
function fbList(){var f=(S.feedback||[]).filter(function(x){return x.pid==S.cur});if(!f.length)return'<p class="mu small">Chưa có.</p>';return f.slice(-5).reverse().map(function(x){return'<div class="li"><div>'+fdate(x.date)+' · trận '+RATE1[x.game-1][1]+' · app '+RATE2[x.app-1][1]+(x.tip?' · ☕ '+x.tip.toLocaleString("vi-VN")+"đ":"")+(x.txt?'<small>'+esc(x.txt)+'</small>':"")+'</div></div>'}).join("")}
function vData(){return'<div class="card"><h2>💾 Dữ liệu của sếp</h2><p>Mặc định mọi dữ liệu lưu <b>ngay trên máy này</b>, dùng được khi mất mạng.</p><h3>Đổi điện thoại</h3><ol class="small"><li>Máy cũ: bấm <b>Tải tệp sao lưu</b> (gửi tệp qua Zalo/email cho chính mình).</li><li>Máy mới: mở ứng dụng → mục này → <b>Khôi phục từ tệp</b>.</li></ol><button class="btn" data-a="exportFile">⬇️ Tải tệp sao lưu</button><button class="btn g" data-a="copyBackup">📋 Sao chép mã sao lưu</button><p class="mu small">Nếu không tải được tệp (một số trình xem chặn tải xuống), dùng “Sao chép mã” rồi dán vào Zalo/Ghi chú. Máy mới: dán mã vào ô dưới và bấm Khôi phục.</p><textarea data-i="restoreTxt" rows="3" placeholder="Dán mã sao lưu vào đây"></textarea><button class="btn g" data-a="restoreTxt">Khôi phục từ mã đã dán</button><label class="btn g">⬆️ Khôi phục từ tệp<input type="file" accept=".json,application/json" hidden data-f="importFile"></label><h3>Google Sheet (lưu lâu dài)</h3><p class="mu small">Sẽ có ở bản cài đặt chính thức: sếp đăng nhập tài khoản Google @phateco.com, ứng dụng ghi vào Google Sheet trong Drive của chính sếp. Chưa bật ở bản xem thử.</p><button class="btn g" disabled>Kết nối Google Sheet (sắp có)</button><h3>Đánh giá & góp ý đã nhận</h3>'+fbList()+'<button class="btn g" data-a="previewTip">Xem thử màn hình mời ủng hộ</button><h3>Khác</h3><button class="btn g" data-a="clearDemo">Xoá dữ liệu mẫu</button><button class="btn red" data-a="resetAll">Xoá toàn bộ & nạp lại mẫu</button></div>'}

/* ---------- FORM (sheet sửa thông tin) ---------- */
function form(title,fields,val,onSave,onDel){var h='<div class="sheet"><h2>'+esc(title)+'</h2>';fields.forEach(function(f){var v=val[f.k]==null?"":val[f.k];h+='<label>'+f.l;
  if(f.t=="select")h+='<select name="'+f.k+'">'+f.o.map(function(o){return'<option value="'+esc(o[0])+'"'+(o[0]==v?" selected":"")+'>'+esc(o[1])+'</option>'}).join("")+'</select>';
  else if(f.t=="multi")h+=(f.o.length>5?'<input class="srch2" placeholder="🔍 Tìm tên người chơi cùng…" oninput="var q=this.value.toLowerCase();[].forEach.call(this.nextElementSibling.children,function(c){c.style.display=c.textContent.toLowerCase().indexOf(q)<0?\'none\':\'\'})">':'')+'<div class="chips">'+f.o.map(function(o){return'<label class="chip'+(v.indexOf(o)>=0?" on":"")+'"><input type="checkbox" name="'+f.k+'" value="'+esc(o)+'"'+(v.indexOf(o)>=0?" checked":"")+' hidden onchange="this.parentNode.classList.toggle(\'on\',this.checked)">'+esc(o)+(f.k=="with"&&window.statTxt?'<small class="cs">'+esc(statTxt(o))+'</small>':'')+'</label>'}).join("")+'</div><div class="row2"><input class="addn" placeholder="Thêm tên mới" list="dlNames"><button type="button" class="btn g" data-a="formAddName" data-x="'+f.k+'">+ Thêm</button></div>';
  else if(f.t=="area")h+='<textarea name="'+f.k+'" rows="3">'+esc(v)+'</textarea>';
  else if(f.t=="photo")h+='<input type="file" accept="image/*" name="'+f.k+'">';
  else h+='<input name="'+f.k+'" type="'+(f.t||"text")+'"'+(f.t=="number"?' step="any" inputmode="decimal"':"")+' value="'+esc(v)+'">';h+='</label>'});
  h+='<div class="row2"><button class="btn g" data-a="closeSheet">Huỷ</button><button class="btn" id="fsave">Lưu</button></div>'+(onDel?'<button class="btn red" id="fdel">Xoá</button>':"")+'</div>';
  var m=$("#modal");m.innerHTML=h;m.className="on";
  $("#fsave").onclick=function(){var o={};fields.forEach(function(f){if(f.t=="multi"){o[f.k]=[].slice.call(m.querySelectorAll('input[name="'+f.k+'"]:checked')).map(function(x){return x.value})}else if(f.t=="photo"){}else{var el=m.querySelector('[name="'+f.k+'"]');o[f.k]=f.t=="number"?(el.value===""?null:+el.value):el.value.trim()}});
    var ph=fields.filter(function(f){return f.t=="photo"})[0],fi=ph&&m.querySelector('[name="'+ph.k+'"]').files[0];
    if(fi){shrink(fi,160,function(d){o[ph.k]=d;done()})}else done();function done(){if(onSave(o)!==false){closeSheet();render()}}};
  if(onDel)$("#fdel").onclick=function(){if($("#fdel").dataset.sure){onDel();closeSheet();render()}else{$("#fdel").dataset.sure=1;$("#fdel").textContent="Bấm lần nữa để xác nhận xoá"}}}
function fallbackCopy(t){var a=document.querySelector('[data-i="restoreTxt"]');if(a){a.value=t;a.select();toast("Đã đưa mã vào ô bên dưới – nhấn giữ để sao chép")}}
var CAP={};
function dataBlob(u){var p=u.split(","),bin=atob(p[1]),a=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:"image/jpeg"})}
function closeSheet(){$("#modal").className="";$("#modal").innerHTML=""}
function shrink(file,max,cb){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement("canvas");cv.width=im.width*k;cv.height=im.height*k;cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);cb(cv.toDataURL("image/jpeg",.8))};im.src=r.result};r.readAsDataURL(file)}

/* ---------- HÀNH ĐỘNG ---------- */
var A={
sub:function(x){var p=x.split("|");UI.sub[p[0]]=p[1];if(p[0]=="play")UI.plan=null;render()},
go:function(x){var p=x.split("|");UI.tab=p[0];if(p[1])UI.sub[p[0]]=p[1];UI.rid=null;render()},
clearDemo:function(){clearAllDemo();toast("Đã xoá toàn bộ dữ liệu mẫu");render()},
resetAll:function(x,b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Bấm lần nữa để xoá toàn bộ";return}localStorage.removeItem(KEY);seed();UI.tab="home";render()},
openHole:function(x){var p=x.split("|");UI.tab="course";UI.cid=p[0];UI.hole=+p[1];closeSheet();render();setTimeout(function(){var e=$("#hc");e&&e.scrollIntoView()},50)},
cHole:function(x){UI.hole=+x;render();setTimeout(function(){var e=$("#hc");e&&e.scrollIntoView()},30)},
tgPl:function(n){var d=UI.start;d.pl[n]=!d.pl[n];render()},
startLive:function(){var d=UI.start;S.live={id:uid("r"),pid:S.cur,date:today(),time:d.time,cid:d.cid,tee:d.tee,cd:d.cd,i:0,note:"",pl:[{n:(S.claimed||"Sếp"),me:1,s:Array(18).fill(null)}].concat(Object.keys(d.pl).filter(function(k){return d.pl[k]}).map(function(n){return{n:n,s:Array(18).fill(null)}}))};UI.start=null;var t=d.time.split(":"),dd=new Date();dd.setHours(+t[0],+t[1],0,0);S.focus={on:true,until:Math.max(Date.now()+30*60000,dd.getTime()+EST_MIN*60000)};toast("Đã bật chế độ tập trung – bấm 🎯 để tắt bất cứ lúc nào");render()},
adj:function(x){var p=x.split("|"),L=S.live,a=L.pl[+p[0]].s,par=course(L.cid).par[L.i];a[L.i]=a[L.i]==null?par:Math.max(1,a[L.i]+ +p[1]);render()},
liveHole:function(x){S.live.i=+x;render()},
finishLive:function(x,b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Bấm lần nữa để lưu";return}var L=S.live,c=course(L.cid);L.pl.forEach(function(p){p.s=p.s.map(function(v,i){return v==null?c.par[i]:v})});delete L.i;realize("rounds");S.rounds.push(L);S.live=null;S.focus={on:false,until:0};UI.tab="hist";render();rateSheet(L.id)},
openPlan:function(x){UI.tab="play";UI.sub.play="up";UI.plan=x;render();setTimeout(function(){var c=document.querySelectorAll(".card");c[c.length-1].scrollIntoView()},50)},
startFromUp:function(x){var u=S.upcoming.filter(function(v){return v.id==x})[0],pl={};(u.with||[]).forEach(function(n){pl[n]=true});UI.start={cid:u.cid,tee:u.tee||"W",time:u.time,cd:u.cd||"",pl:pl};UI.sub.play="live";UI.plan=null;render()},
editUp:function(x){var u=x?S.upcoming.filter(function(v){return v.id==x})[0]:{date:addDays(7),time:"06:30",cid:"SLS",tee:me().tee||"W",cd:"",with:[],note:""};
  form(x?"Sửa trận sắp tới":"Thêm trận sắp tới",[{k:"date",l:"Ngày",t:"date"},{k:"time",l:"Giờ tee",t:"time"},{k:"cid",l:"Sân",t:"select",o:courseOpts()},{k:"cd",l:"Caddie",t:"select",o:caddieOpts()},{k:"with",l:"Chơi cùng",t:"multi",o:mine("friends").map(function(f){return f.n})},{k:"note",l:"Ghi chú",t:"area"}],u,
  function(o){(o.with||[]).forEach(function(n){ensureFriend(n)});if(x){for(var k in o)u[k]=o[k];u.demo=false}else{realize("upcoming");o.id=uid("u");o.pid=S.cur;o.tee=me().tee||"W";S.upcoming.push(o)}},x?function(){S.upcoming=S.upcoming.filter(function(v){return v.id!=x});UI.plan=null}:null)},
openRound:function(x){UI.rid=x;render()},closeRound:function(){UI.rid=null;render()},
delRound:function(x,b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Bấm lần nữa để xoá";return}S.rounds=S.rounds.filter(function(r){return r.id!=UI.rid});UI.rid=null;render()},
scAdd:function(){var e=document.querySelector('[data-i="scName"]'),n=e.value.trim();if(n){UI.scan.pl.push({n:n,s:Array(18).fill(null)});render()}},
scSave:function(){var d=UI.scan,c=course(d.cid);if(!d.pl[0].s.some(function(v){return v!=null})){toast("Chưa nhập điểm nào");return}realize("rounds");S.rounds.push({id:uid("r"),pid:S.cur,date:d.date,time:d.time,cid:d.cid,tee:d.tee,cd:"",note:"",pl:d.pl.map(function(p,k){return{n:p.n,me:k==0?1:0,s:p.s.map(function(v,i){return v==null?c.par[i]:v})}})});UI.scan=null;UI.tab="hist";toast("Đã lưu trận");render()},
useProf:function(x){S.cur=x;UI.start=null;render();toast("Đang dùng hồ sơ "+me().name)},
editProf:function(x){var p=x?S.profiles.filter(function(v){return v.id==x})[0]:{name:"",hcp:20,goal:95,tee:"W"};
  form(x?"Sửa hồ sơ":"Thêm hồ sơ",[{k:"name",l:"Tên hiển thị"},{k:"hcp",l:"Handicap",t:"number"},{k:"goal",l:"Mục tiêu điểm/trận",t:"number"},{k:"tee",l:"Tee hay đánh",t:"select",o:[["W","Trắng"],["Blue","Xanh"],["Red","Đỏ"],["Gold","Vàng"]]},{k:"photo",l:"Ảnh đại diện",t:"photo"}],p,
  function(o){if(!o.name){toast("Cần nhập tên");return false}if(x){for(var k in o)if(k!="photo")p[k]=o[k];if(o.photo)p.photo=o.photo;p.demo=false}else{var np={id:uid("p"),photo:""};for(var k2 in o)np[k2]=o[k2];if(!np.photo)np.photo="";S.profiles.push(np);
    var dp=S.profiles.filter(function(v){return v.demo})[0];if(dp){S.profiles=S.profiles.filter(function(v){return!v.demo});["rounds","upcoming","friends","caddies"].forEach(function(c){S[c]=S[c].filter(function(v){return v.pid!=dp.id})})}S.cur=np.id}},
  x&&S.profiles.length>1?function(){S.profiles=S.profiles.filter(function(v){return v.id!=x});["rounds","upcoming","friends","caddies"].forEach(function(c){S[c]=S[c].filter(function(v){return v.pid!=x})});S.cur=S.profiles[0].id}:null)},
editFr:function(x){var f=x?S.friends.filter(function(v){return v.id==x})[0]:{n:"",g:S.groups[0],h:null,note:""};
  form(x?"Sửa bạn chơi":"Thêm bạn chơi / khách",[{k:"n",l:"Tên"},{k:"g",l:"Nhóm",t:"select",o:S.groups.map(function(g){return[g,g]})},{k:"h",l:"Handicap",t:"number"},{k:"note",l:"Ghi chú (lối chơi, sở thích)",t:"area"}],f,
  function(o){if(!o.n){toast("Cần nhập tên");return false}if(x){var old=f.n;for(var k in o)f[k]=o[k];f.demo=false;if(old!=o.n)S.rounds.forEach(function(r){r.pl.forEach(function(p){if(p.n==old)p.n=o.n})})}else{realize("friends");o.id=uid("f");o.pid=S.cur;S.friends.push(o)}},
  x?function(){S.friends=S.friends.filter(function(v){return v.id!=x})}:null)},
addGrp:function(){var e=document.querySelector('[data-i="grpName"]'),n=e.value.trim();if(n&&S.groups.indexOf(n)<0){S.groups.push(n);render()}},
editCd:function(x){var c=x?S.caddies.filter(function(v){return v.id==x})[0]:{n:"",code:"",cid:UI.cid,star:4,note:""};
  form(x?"Sửa caddie":"Thêm caddie",[{k:"n",l:"Tên caddie"},{k:"code",l:"Mã số"},{k:"cid",l:"Sân",t:"select",o:courseOpts()},{k:"star",l:"Đánh giá",t:"select",o:[[5,"★★★★★"],[4,"★★★★"],[3,"★★★"],[2,"★★"],[1,"★"]]},{k:"note",l:"Ghi chú công việc",t:"area"}],c,
  function(o){if(!o.n){toast("Cần nhập tên");return false}o.star=+o.star;if(x){for(var k in o)c[k]=o[k];c.demo=false}else{realize("caddies");o.id=uid("c");o.pid=S.cur;S.caddies.push(o)}},
  x?function(){S.caddies=S.caddies.filter(function(v){return v.id!=x})}:null)},
addCourse:function(){form("Thêm sân (nhập từ scorecard)",[{k:"n",l:"Tên sân"},{k:"area",l:"Địa điểm"},{k:"par",l:"Par 18 lỗ, cách nhau dấu phẩy"},{k:"y",l:"Yard 18 lỗ (tee trắng), dấu phẩy"},{k:"si",l:"Chỉ số khó 18 lỗ (không bắt buộc)"}],{},
  function(o){var par=o.par.split(/[ ,;]+/).map(Number),y=o.y.split(/[ ,;]+/).map(Number),si=o.si?o.si.split(/[ ,;]+/).map(Number):null;if(!o.n||par.length!=18||y.length!=18){toast("Cần tên + đủ 18 par và 18 yard");return false}
    var id=uid("C");S.customCourses[id]={n:o.n,club:o.n,area:o.area,par:par,y:y,si:si&&si.length==18?si:null,conf:"real",note:"Do người dùng nhập từ scorecard.",src:[]};UI.cid=id;UI.hole=0})},
closeSheet:closeSheet,
copyBackup:function(){var t=JSON.stringify(S);try{navigator.clipboard.writeText(t).then(function(){toast("Đã sao chép mã sao lưu")},function(){fallbackCopy(t)})}catch(e){fallbackCopy(t)}},
restoreTxt:function(){var v=document.querySelector('[data-i="restoreTxt"]').value;try{var d=JSON.parse(v);if(d.v!=2||!d.profiles)throw 0;S=d;render();toast("Đã khôi phục dữ liệu")}catch(e){toast("Mã không hợp lệ")}},
exportFile:function(){var t=JSON.stringify(S,null,1),fn="phateco-golf-saoluu-"+today()+".json";if(CAP.dl){CAP.dl.save({filename:fn,data:new Blob([t],{type:"application/json"})}).then(function(){toast("Đã lưu tệp sao lưu")},function(){toast("Chưa lưu được tệp – dùng Sao chép mã")})}else{try{var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=fn;document.body.appendChild(a);a.click();a.remove();toast("Đã tạo tệp sao lưu")}catch(e){fallbackCopy(t)}}},
aiRead:function(x,b){var d=UI.scan;if(!CAP.ai||!d.img)return;b.disabled=true;b.textContent="PHATECO Caddie đang đọc ảnh…";var names=Object.keys(allCourses()).map(function(k){return k+"="+allCourses()[k].n}).join("; ");
  CAP.ai.json("Đây là ảnh một bảng điểm golf (có thể viết tay, tiếng Việt). Hãy đọc và trả về DUY NHẤT JSON dạng {\"course\":mã sân đoán được hoặc null,\"date\":\"YYYY-MM-DD\" hoặc null,\"players\":[{\"name\":tên,\"scores\":[18 số gậy, null nếu không đọc được],\"unsure\":[chỉ số lỗ 0-17 đọc không chắc]}],\"unclear_names\":[tên viết tay không rõ]}. Danh sách mã sân: "+names+". Không bịa số: ô không rõ để null.",{images:[dataBlob(d.img)],modelTier:"complex"}).then(function(r){try{if(r.course&&course(r.course))d.cid=r.course;if(r.date&&/^\d{4}-\d\d-\d\d$/.test(r.date))d.date=r.date;d.pl=(r.players||[]).map(function(p,k){var sc=(p.scores||[]).slice(0,18).map(function(v){return v==null||isNaN(+v)?null:+v});while(sc.length<18)sc.push(null);return{n:String(p.name||("Người "+(k+1))).slice(0,40),me:k==0?1:0,s:sc,u:p.unsure||[]}});if(!d.pl.length)throw 0;d.ai="PHATECO Caddie đã đọc "+d.pl.length+" người chơi. Ô viền cam là chỗ chưa chắc – sếp kiểm tra rồi bấm Lưu."+((r.unclear_names||[]).length?" Tên chưa rõ: "+r.unclear_names.join(", "):"");render()}catch(e){d.ai="Không đọc được bảng điểm từ ảnh này – sếp nhập tay giúp em.";render()}},function(e){d.ai=e&&e.code=="not_granted"?"Chưa cho phép dùng PHATECO Caddie trên trang này.":"PHATECO Caddie chưa đọc được ảnh (lỗi "+(e&&e.code||"")+").";render()})},
aiHole:function(x,b){if(!CAP.ai)return;var p=x.split("|"),cid=p[0],i=+p[1],c=course(cid),m=me(),bg=bag(),hist=holeHistory(cid,i);b.disabled=true;b.textContent="Claude đang suy nghĩ…";
  var ctx={san:c.n,lo:i+1,par:c.par[i],yard_tee_trang:c.y[i],do_kho:c.si?c.si[i]:null,handicap:m.hcp,tui_gay:CLUBS.filter(function(k){return bg[k[0]].on}).map(function(k){return k[0]+" "+bg[k[0]].d+"yd"}),lich_su_tren_par:hist,ghi_chu_lo:S.notes[S.cur+"|"+cid+"|"+i]||"",ghi_chu_san:S.notes[S.cur+"|"+cid]||"",ghi_chu_nguon:c.note};
  CAP.ai("Bạn là PHATECO Caddie – caddie golf chuyên nghiệp, nói tiếng Việt, xưng em, gọi người chơi là sếp. Dựa trên dữ liệu sau, cho lời khuyên ngắn gọn (tối đa 6 gạch đầu dòng): chiến thuật, chọn gậy cụ thể theo túi gậy, điều cần tránh, một lưu ý kỹ thuật. Không bịa chi tiết địa hình (vị trí nước/bunker) vì không có dữ liệu – nếu cần thì nói sếp hỏi caddie tại sân. Dữ liệu: "+JSON.stringify(ctx),{modelTier:"default"}).then(function(r){var o=document.getElementById("aiOut");if(o){o.textContent=r.text;o.style.display="block"}b.textContent="Hỏi lại PHATECO Caddie";b.disabled=false},function(e){b.textContent=e&&e.code=="not_granted"?"Chưa cho phép dùng PHATECO Caddie":"PHATECO Caddie chưa trả lời được";b.disabled=false})},

};
/* thay đổi ô nhập */
function onChange(k,el){var v=el.type=="checkbox"?el.checked:el.value,p=k.split("|"),num=function(){return v===""?null:+v};
  if(k.indexOf("st.")==0){UI.start[k.slice(3)]=v;if(k=="st.cid")UI.start.tee="W";render();return}
  if(k.indexOf("sc.s")==0){UI.scan.pl[+p[1]].s[+p[2]]=num();render();return}
  if(k.indexOf("sc.")==0){UI.scan[k.slice(3)]=v;render();return}
  if(k.indexOf("rd.")==0){var r=S.rounds.filter(function(x){return x.id==UI.rid})[0];r.demo=false;if(p[0]=="rd.s")r.pl[+p[1]].s[+p[2]]=num();else r[k.slice(3)]=v;render();return}
  if(k=="cs.cid"){UI.cid=v;UI.hole=0;render();return}
  if(k=="note.c"){S.notes[S.cur+"|"+UI.cid]=v;save();toast("Đã lưu ghi chú");return}
  if(k=="note.h"){S.notes[S.cur+"|"+UI.cid+"|"+UI.hole]=v;save();toast("Đã lưu ghi chú");return}
  if(p[0]=="bag.on"){bag()[p[1]].on=v;render();return}if(p[0]=="bag.d"){bag()[p[1]].d=+v||0;save();return}
  if(p[0]=="acc"){(S.acc[S.cur]=S.acc[S.cur]||{})[p[1]]=v;save();return}}
function onFile(k,el){var f=el.files[0];if(!f)return;
  if(k=="scanImg"){shrink(f,1800,function(d){UI.scan.img=d;UI.scan.ai="";render()})}
  if(k=="importFile"){var r=new FileReader();r.onload=function(){try{var d=JSON.parse(r.result);if(d.v!=2||!d.profiles)throw 0;S=d;render();toast("Đã khôi phục dữ liệu")}catch(e){toast("Tệp không hợp lệ")}};r.readAsText(f)}}
document.addEventListener("click",function(e){var b=e.target.closest("[data-a]");if(b){e.preventDefault();A[b.dataset.a](b.dataset.x,b)}if(e.target.id=="modal")closeSheet()});
document.addEventListener("change",function(e){var t=e.target;if(t.dataset.c)onChange(t.dataset.c,t);if(t.dataset.f)onFile(t.dataset.f,t)});
document.addEventListener("input",function(e){if(e.target.dataset.i=="fsearch"){UI.fq=e.target.value;var p=e.target.selectionStart;render();var n=document.querySelector('[data-i="fsearch"]');n.focus();n.setSelectionRange(p,p)}});
document.addEventListener("DOMContentLoaded",function(){load();render();$("#focusBtn").onclick=function(){A.focusToggle()};
  document.querySelectorAll("#nav button").forEach(function(b){b.onclick=function(){UI.tab=b.dataset.t;UI.rid=null;if(b.dataset.t=="more")UI.sub.more="menu";render()}});
  if(window.claude&&claude.use){claude.use("downloads").then(function(d){CAP.dl=d}).catch(function(){});claude.use("sample").then(function(a){if(a&&a.limits){a.limits().then(function(l){if(l&&l.images){CAP.ai=a;render()}else{CAP.ai=a;render()}},function(){})}else if(a){CAP.ai=a;render()}}).catch(function(){})}
  $("#whoBtn").onclick=function(){UI.tab="more";UI.sub.more="prof";render()}});
