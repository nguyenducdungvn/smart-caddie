/* ===== Smart Caddie – dịch giao diện sang tiếng Anh khi LANG = "en" =====
   Mã giao diện viết bằng tiếng Việt; lớp này dịch chữ hiển thị (text node, placeholder, title) bằng từ điển brand/en.tsv,
   thay cụm dài trước, chỉ thay khi cụm đứng riêng (không cắt giữa một từ). Dữ liệu người dùng nhập (ô nhập) không bị đổi. */
(function(){
  if(window.LANG!="en")return;
  var RAW=/*EN_TSV*/"";
  var M={},keys=[];
  RAW.split("\n").forEach(function(l){if(!l||l.charAt(0)=="#")return;var t=l.indexOf("\t");if(t<1)return;var k=l.slice(0,t).trim(),v=l.slice(t+1).trim();if(k&&k!=v&&!(k in M)){M[k]=v;keys.push(k)}});
  keys.sort(function(a,b){return b.length-a.length});
  var esc=function(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")};
  var RE=new RegExp(keys.map(esc).join("|"),"g");
  var W=/[0-9A-Za-zÀ-ÖØ-öø-ɏḀ-ỿ]/;
  var HAS_VI=/[À-ɏḀ-ỿ]/;
  function tr(s){if(!s||!HAS_VI.test(s))return s;var t=s.trim();if(M[t])return s.replace(t,function(){return M[t]});
    return s.replace(RE,function(m,off,all){var a=all.charAt(off-1),b=all.charAt(off+m.length);
      if(W.test(m.charAt(0))&&a&&W.test(a))return m;if(W.test(m.charAt(m.length-1))&&b&&W.test(b))return m;return M[m]})}
  window.trEN=tr;
  var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,NOSCRIPT:1};
  function attrs(el){["placeholder","title","aria-label"].forEach(function(a){var v=el.getAttribute&&el.getAttribute(a);if(v){var n=tr(v);if(n!=v)el.setAttribute(a,n)}})}
  function walk(n){if(!n)return;
    if(n.nodeType==3){var p=n.parentNode;if(p&&SKIP[p.nodeName])return;var v=n.nodeValue,x=tr(v);if(x!=v)n.nodeValue=x;return}
    if(n.nodeType!=1)return;attrs(n);if(SKIP[n.nodeName])return;
    var w=document.createTreeWalker(n,5,null),c;while((c=w.nextNode())){if(c.nodeType==1){attrs(c)}else{var pp=c.parentNode;if(pp&&SKIP[pp.nodeName])continue;var vv=c.nodeValue,xx=tr(vv);if(xx!=vv)c.nodeValue=xx}}}
  function start(){walk(document.body);document.title=tr(document.title);
    new MutationObserver(function(ms){ms.forEach(function(m){if(m.type=="characterData")walk(m.target);else if(m.type=="attributes")attrs(m.target);else for(var i=0;i<m.addedNodes.length;i++)walk(m.addedNodes[i])})})
      .observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["placeholder","title","aria-label"]})}
  if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
  /* toast và thông báo dài: dịch ngay khi gọi */
  if(window.toast){var _t=toast;toast=function(m){return _t(tr(String(m)))}}
})();
