(function(){
  // scroll reveal with staggered children
  var root=document.documentElement;
  if(root.classList.contains('js-reveal')){
    document.querySelectorAll('[data-reveal-group]').forEach(function(g){
      Array.prototype.forEach.call(g.children,function(c,i){c.style.setProperty('--reveal-delay',Math.min(i*80,480)+'ms');});
    });
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target);}});},{threshold:.1,rootMargin:'0px 0px -40px 0px'});
    document.querySelectorAll('[data-reveal],[data-reveal-group]').forEach(function(el){
      if(el.dataset.reveal==='now'||el.dataset.revealGroup==='now')el.classList.add('is-in');else io.observe(el);
    });
  }
  // nav shadow + scrollspy
  var nav=document.getElementById('nav');
  addEventListener('scroll',function(){nav.classList.toggle('scrolled',scrollY>8);},{passive:true});
  var links=[].slice.call(document.querySelectorAll('.nav-link'));
  var spy=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(l){l.classList.toggle('active',l.getAttribute('href')==='#'+e.target.id);});}});},{rootMargin:'-50% 0px -50% 0px'});
  links.forEach(function(l){var s=document.querySelector(l.getAttribute('href'));if(s)spy.observe(s);});
  // live monitor demo
  var sites=[['shop.example.com',182],['api.example.com',64],['blog.example.org',241],['status.example.net',97]];
  var ul=document.getElementById('rows');
  var rows=sites.map(function(s,r){
    var li=document.createElement('li');li.className='row';
    li.innerHTML='<i class="dot"></i><span class="name">'+s[0]+'</span><span class="ticks"></span><span class="ms"></span>';
    var t=li.querySelector('.ticks');
    for(var i=0;i<28;i++){var b=document.createElement('i');b.style.animationDelay=(i*18+r*90+300)+'ms';t.appendChild(b);}
    ul.appendChild(li);return {li:li,t:t,ms:li.querySelector('.ms'),base:s[1]};
  });
  function tick(r,down){
    var f=r.t.firstElementChild;if(f)r.t.removeChild(f);
    var b=document.createElement('i');if(down)b.className='bad';b.style.animationDelay='0s';r.t.appendChild(b);
    r.li.classList.toggle('down',down);
    r.ms.textContent=down?'timeout':Math.round(r.base+(Math.random()-.5)*40)+' ms';
    r.li.classList.remove('flash-on');void r.li.offsetWidth;r.li.classList.add('flash-on');
  }
  rows.forEach(function(r){r.ms.textContent=r.base+' ms';});
  var n=0;
  setInterval(function(){n++;rows.forEach(function(r,i){setTimeout(function(){tick(r,i===2&&n%6===0);},i*180);});},1800);
})();
