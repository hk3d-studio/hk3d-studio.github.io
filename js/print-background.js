(function () {
  'use strict';
  var canvas = document.getElementById('printBackground');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) { canvas.hidden = true; return; }
  var hero = canvas.parentElement, button = document.getElementById('printMotion');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var paused = reduced.matches, visible = true, frame = 0, time = 5, last = 0;
  var w = 0, h = 0, scale = 1;
  function resize() {
    w = hero.clientWidth; h = hero.clientHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.min(w / 1050, h / 590);
    draw();
  }
  function project(x, y, z) {
    return [w * (w < 720 ? 0.56 : 0.73) + (x - y) * scale * 0.86,
      h * (w < 720 ? 0.86 : 0.81) + (x + y) * scale * 0.34 - z * scale];
  }
  function line(points, color, width) {
    ctx.beginPath(); points.forEach(function (p, i) {
      var xy = project(p[0], p[1], p[2]);
      if (!i) ctx.moveTo(xy[0], xy[1]); else ctx.lineTo(xy[0], xy[1]);
    }); ctx.strokeStyle = color; ctx.lineWidth = width || 1; ctx.stroke();
  }
  function perimeter(t, z) {
    var p = [[-158,-108,z],[158,-108,z],[158,108,z],[-158,108,z],[-158,-108,z]];
    var f = Math.min(3.99999, t * 4), i = Math.floor(f), k = f - i;
    var tip = [p[i][0] + (p[i+1][0]-p[i][0])*k,
      p[i][1] + (p[i+1][1]-p[i][1])*k,z];
    return { points: p.slice(0,i+1).concat([tip]), tip: tip };
  }
  function draw() {
    ctx.clearRect(0,0,w,h);
    for (var i=-360;i<=360;i+=40) {
      line([[i,-280,0],[i,280,0]], 'rgba(127,150,136,.16)');
      line([[-360,i*0.75,0],[360,i*0.75,0]], 'rgba(127,150,136,.16)');
    }
    line([[-360,-280,0],[360,-280,0],[360,280,0],[-360,280,0],[-360,-280,0]], 'rgba(153,175,255,.30)',1.4);
    var phase = time % 19, progress = Math.min(phase / 15,1);
    var layer = Math.min(38, Math.floor(progress*39));
    for (i=0;i<layer;i++) {
      line(perimeter(1,10+i*4).points,'rgba(153,175,255,'+(0.18+i/100)+')',1);
    }
    var z=10+layer*4, path=perimeter(progress === 1 ? 1 : (progress*39)%1,z);
    line(path.points,'#a5b8ff',2.5);
    var tip=path.tip;
    if (progress<1) {
      line([[tip[0],tip[1],z+16],[tip[0],tip[1],z+75]],'rgba(153,175,255,.65)',3);
      line([[tip[0]-16,tip[1],z+76],[tip[0]+16,tip[1],z+76],[tip[0]+16,tip[1],z+103],[tip[0]-16,tip[1],z+103],[tip[0]-16,tip[1],z+76]],'#a5b8ff',2);
      line([[-340,tip[1],z+105],[340,tip[1],z+105]],'rgba(153,175,255,.16)');
      var pt=project(tip[0],tip[1],z);
      ctx.fillStyle='#e9edff';ctx.beginPath();ctx.arc(pt[0],pt[1],3,0,Math.PI*2);ctx.fill();
    }
    canvas.dataset.layer=String(layer);
    canvas.dataset.progress=progress.toFixed(3);
  }
  function schedule() { if (!frame && !paused && visible && !document.hidden) frame=requestAnimationFrame(tick); }
  function tick(now) {
    frame=0;
    if (paused || !visible || document.hidden) {last=0;return;}
    if (!last || now-last>=33) {
      time+=last ? Math.min((now-last)/1000,0.10) : 0;
      last=now;draw();
    }
    schedule();
  }
  function state() {
    button.setAttribute('aria-pressed',String(paused));
    button.setAttribute('aria-label',paused?'播放背景動畫':'暫停背景動畫');
    /* Lucide play / pause */
    var svgOpen = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
    button.innerHTML = paused
      ? svgOpen + '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/></svg>'
      : svgOpen + '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/></svg>';
    canvas.dataset.paused=String(paused);
    if (paused && frame) {cancelAnimationFrame(frame);frame=0;}
    last=0;schedule();
  }
  button.addEventListener('click',function(){paused=!paused;state();});
  reduced.addEventListener('change',function(e){paused=e.matches;state();draw();});
  document.addEventListener('visibilitychange',function(){last=0;schedule();});
  if ('IntersectionObserver' in window) new IntersectionObserver(function(entries){visible=entries[0].isIntersecting;last=0;schedule();}).observe(hero);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(hero);
  else window.addEventListener('resize',resize);
  resize();state();
})();
