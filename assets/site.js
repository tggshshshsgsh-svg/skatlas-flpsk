(function(){
  "use strict";
  var root=document.documentElement;
  var body=document.body;
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var boot=document.getElementById("boot");
  var booted=false;
  try{ booted=!!sessionStorage.getItem("flpsk:boot"); }catch(err){ booted=false; }

  if(!boot){ body.classList.remove("is-booting"); }

  function ready(){
    body.classList.remove("is-booting");
    requestAnimationFrame(function(){ body.classList.add("ready"); });
  }

  var term=document.getElementById("term");
  function typeTerm(){
    if(!term) return;
    term.textContent="";
    var lines=[
      {t:"$ whoami",c:"cmd"},
      {t:"flpsk / índice independente",c:""},
      {t:"$ status --short",c:"cmd"},
      {t:"interface ....... ok",c:""},
      {t:"ferramentas ..... 242",c:""},
      {t:"módulos ......... 06 em breve",c:""},
      {t:"vol. ............. geoint",c:"warn"},
      {t:"$ _",c:"cmd"}
    ];
    if(reduce){
      lines.forEach(function(l){
        var d=document.createElement("div"); d.className="tline "+l.c; d.textContent=l.t; term.appendChild(d);
      });
      return;
    }
    var li=0;
    function nextLine(){
      if(li>=lines.length) return;
      var l=lines[li++];
      var d=document.createElement("div"); d.className="tline "+l.c;
      var s=document.createElement("span"); d.appendChild(s); term.appendChild(d);
      var i=0;
      (function tick(){
        if(i<l.t.length){ s.textContent+=l.t.charAt(i++); setTimeout(tick, l.c==="cmd"?26:11); }
        else { setTimeout(nextLine,95); }
      })();
    }
    setTimeout(nextLine,240);
  }

  function finishBoot(){
    if(!boot){ ready(); typeTerm(); return; }
    var count=document.getElementById("boot-count");
    var n=0;
    var timer=setInterval(function(){
      n=Math.min(100,n+Math.floor(4+Math.random()*9));
      if(count) count.textContent=(n<10?"0":"")+n;
      if(n>=100){
        clearInterval(timer);
        setTimeout(function(){
          boot.classList.add("done");
          try{ sessionStorage.setItem("flpsk:boot","1"); }catch(err){}
          ready();
          typeTerm();
          setTimeout(function(){ if(boot&&boot.parentNode) boot.parentNode.removeChild(boot); },1000);
        },340);
      }
    }, reduce?10:38);
  }

  if(booted||reduce||!boot){
    if(boot&&boot.parentNode) boot.parentNode.removeChild(boot);
    ready(); typeTerm();
  } else {
    finishBoot();
  }

  var header=document.getElementById("header");
  var progress=document.getElementById("progress");
  var ticking=false;
  function onScroll(){
    if(ticking) return;
    ticking=true;
    requestAnimationFrame(function(){
      var st=window.scrollY||root.scrollTop;
      if(header) header.classList.toggle("scrolled",st>12);
      var h=root.scrollHeight-window.innerHeight;
      if(progress) progress.style.transform="scaleX("+(h>0?Math.min(st/h,1):0)+")";
      ticking=false;
    });
  }
  window.addEventListener("scroll",onScroll,{passive:true});
  onScroll();

  if("IntersectionObserver" in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); }
      });
    },{rootMargin:"0px 0px -8% 0px",threshold:.12});
    document.querySelectorAll("[data-reveal]").forEach(function(el){ io.observe(el); });
  } else {
    document.querySelectorAll("[data-reveal]").forEach(function(el){ el.classList.add("in"); });
  }

  var menu=document.getElementById("menu");
  var openers=document.querySelectorAll("[data-open-menu]");
  var closeBtn=menu?menu.querySelector("[data-close-menu]"):null;
  var lastFocus=null;
  var inertTargets=[document.getElementById("header"),document.getElementById("conteudo"),document.querySelector(".site-footer")].filter(Boolean);

  function setInert(on){
    inertTargets.forEach(function(el){ if(on){ el.setAttribute("inert",""); } else { el.removeAttribute("inert"); } });
  }
  function openMenu(){
    if(!menu) return;
    lastFocus=document.activeElement;
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden","false");
    body.classList.add("locked");
    setInert(true);
    openers.forEach(function(b){ b.setAttribute("aria-expanded","true"); });
    setTimeout(function(){ if(closeBtn) closeBtn.focus(); },80);
  }
  function closeMenu(restore){
    if(!menu||!menu.classList.contains("is-open")) return;
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden","true");
    body.classList.remove("locked");
    setInert(false);
    openers.forEach(function(b){ b.setAttribute("aria-expanded","false"); });
    if(restore!==false && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  openers.forEach(function(b){ b.addEventListener("click",openMenu); });
  if(closeBtn) closeBtn.addEventListener("click",function(){ closeMenu(true); });
  document.querySelectorAll("[data-menu-link]").forEach(function(a){
    a.addEventListener("click",function(){ closeMenu(false); });
  });
  if(menu){
    menu.addEventListener("keydown",function(e){
      if(e.key!=="Tab") return;
      var f=Array.prototype.slice.call(menu.querySelectorAll('a[href],button:not([disabled])')).filter(function(el){ return el.offsetParent!==null; });
      if(!f.length) return;
      var first=f[0], last=f[f.length-1];
      if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
    });
  }
  document.addEventListener("keydown",function(e){
    var tag=(e.target.tagName||"").toLowerCase();
    var typing=tag==="input"||tag==="textarea"||e.target.isContentEditable;
    if(e.key==="Escape"){ closeMenu(true); }
    if(!typing && (e.key==="m"||e.key==="M") && !e.metaKey && !e.ctrlKey && !e.altKey){
      if(menu&&menu.classList.contains("is-open")) closeMenu(true); else openMenu();
    }
  });

  if(window.matchMedia("(pointer:coarse)").matches){
    document.querySelectorAll(".menu-foot .esc").forEach(function(el){ el.textContent="toque para fechar"; });
  }

  if(window.matchMedia("(pointer:fine)").matches && !reduce){
    document.querySelectorAll(".module").forEach(function(card){
      card.addEventListener("pointermove",function(e){
        var r=card.getBoundingClientRect();
        card.style.setProperty("--mx",((e.clientX-r.left)/r.width*100).toFixed(1)+"%");
        card.style.setProperty("--my",((e.clientY-r.top)/r.height*100).toFixed(1)+"%");
      });
    });
  }

  var clock=document.getElementById("clock");
  if(clock){
    var fmt=new Intl.DateTimeFormat("pt-BR",{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false,timeZone:"America/Sao_Paulo"});
    var tickClock=function(){ clock.textContent=fmt.format(new Date()); };
    tickClock(); setInterval(tickClock,1000);
  }
  var year=document.getElementById("year");
  if(year) year.textContent=String(new Date().getFullYear());

  /* ferramentas */
  var list=document.getElementById("tools-list");
  if(list && window.FLPSK_TOOLS){
    var tools=window.FLPSK_TOOLS;
    var cats=window.FLPSK_CATS||[];
    var input=document.getElementById("tools-search");
    var sel=document.getElementById("tools-cat");
    var countEl=document.getElementById("tools-count");
    var empty=document.getElementById("tools-empty");
    var moreWrap=document.getElementById("tools-more-wrap");
    var moreBtn=document.getElementById("tools-more");
    var PAGE=140, MORE=240;
    var filtered=tools, shown=0, painted=0, currentCat="all";
    var nf=function(n){ return n.toLocaleString("pt-BR"); };
    var fold=function(x){ return x.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(); };
    for(var i=0;i<tools.length;i++){var t=tools[i];t._h=fold(t.name+" "+t.url+" "+(t.d||"")+" "+t.cat);}

    function esc(s){ return String(s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]; }); }
    function markName(name,q){
      if(!q) return esc(name);
      var lower=name.toLowerCase(), i=lower.indexOf(q);
      if(i<0) return esc(name);
      return esc(name.slice(0,i))+"<mark>"+esc(name.slice(i,i+q.length))+"</mark>"+esc(name.slice(i+q.length));
    }
    function row(t,q){
      return '<li class="tool"><span class="tn">'+esc(t.n)+'</span>'+
        '<div class="tmain"><a class="tname" href="'+esc(t.url)+'" target="_blank" rel="noopener noreferrer">'+markName(t.name,q)+'</a>'+
        '<span class="tdesc">'+esc(t.d)+'</span></div>'+
        '<span class="tcat">'+esc(t.cat)+'</span>'+
        '<span class="tgo" aria-hidden="true">↗</span></li>';
    }
    function paint(q){
      var end=Math.min(shown,filtered.length), html="";
      for(;painted<end;painted++) html+=row(filtered[painted],q);
      if(html) list.insertAdjacentHTML("beforeend",html);
      moreWrap.hidden=shown>=filtered.length;
      empty.hidden=filtered.length>0;
      countEl.innerHTML="<b>"+nf(shown)+"</b> de "+nf(filtered.length)+" ferramentas";
    }
    function apply(){
      var q=(input&&input.value||"").trim(), ql=fold(q);
      filtered=!ql && currentCat==="all" ? tools : tools.filter(function(t){
        if(currentCat!=="all" && t.cat!==currentCat) return false;
        return !ql || t._h.indexOf(ql)>-1;
      });
      shown=Math.min(PAGE,filtered.length); painted=0;
      list.textContent="";
      paint(ql);
    }
    function buildSelect(){
      if(!sel) return;
      var html='<option value="all">todas as categorias ('+nf(tools.length)+')</option>';
      cats.forEach(function(c){ if(c.n) html+='<option value="'+esc(c.name)+'">'+esc(c.name)+' ('+nf(c.n)+')</option>'; });
      sel.innerHTML=html;
      sel.value="all";
      sel.addEventListener("change",function(){ currentCat=sel.value; apply(); });
    }
    var debounce=null;
    if(input) input.addEventListener("input",function(){
      clearTimeout(debounce);
      debounce=setTimeout(apply,120);
    });
    if(moreBtn) moreBtn.addEventListener("click",function(){
      shown=Math.min(shown+MORE,filtered.length);
      paint((input&&input.value||"").trim().toLowerCase());
    });
    buildSelect();
    if(sel){
      var want=null;
      try{ want=new URLSearchParams(location.search).get("cat"); }catch(e){}
      if(want && Array.prototype.some.call(sel.options,function(o){ return o.value===want; })){
        sel.value=want; currentCat=want;
      }
    }
    apply();
  }
})();
