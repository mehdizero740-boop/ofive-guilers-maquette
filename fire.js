// O'FIVE — flammes animées (WebGL) derrière les titres.
// Chaque <canvas class="of-fire"> reçoit un feu qui monte du bas
// et qui chauffe plus fort là où passe le doigt ou la souris.
(function () {
  var VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FRAG = [
    'precision mediump float;',
    'uniform vec2 r;uniform float t;uniform vec2 m;uniform float s;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    'return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}',
    'void main(){',
    ' vec2 uv=gl_FragCoord.xy/r;',
    ' vec2 p=vec2(uv.x*r.x/r.y,uv.y);',
    ' float q=fbm(p*2.6+vec2(0.,-t*1.3));',
    ' float f=fbm(p*vec2(3.2,1.9)+vec2(q*1.8,-t*2.1));',
    ' float heat=(1.-uv.y*1.35)*s;',
    ' vec2 d=(uv-m)*vec2(r.x/r.y,1.);',
    ' heat+=.55*exp(-dot(d,d)*9.);',
    ' float fire=clamp(f*1.7*heat-.42,0.,1.);',
    ' vec3 col=vec3(1.45,.38,.05)*fire+vec3(1.,.78,.25)*pow(fire,2.6)*1.6;',
    ' gl_FragColor=vec4(col,1.);',
    '}'
  ].join('\n');

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function start(canvas) {
    var gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false });
    if (!gl) { canvas.style.display = 'none'; return; }
    function sh(type, src) { var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { canvas.style.display = 'none'; return; }
    gl.useProgram(pr);
    var b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'),
        uM = gl.getUniformLocation(pr, 'm'), uS = gl.getUniformLocation(pr, 's');
    var strength = parseFloat(canvas.getAttribute('data-strength') || '1');
    var mouse = [0.5, -1], target = [0.5, -1], visible = true;
    var scale = 0.45; // rendu en basse résolution : léger et naturellement flou

    function resize() {
      var w = Math.max(1, Math.round(canvas.clientWidth * scale));
      var hgt = Math.max(1, Math.round(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== hgt) { canvas.width = w; canvas.height = hgt; gl.viewport(0, 0, w, hgt); }
    }
    function point(x, y) {
      var rc = canvas.getBoundingClientRect();
      target = [(x - rc.left) / rc.width, 1 - (y - rc.top) / rc.height];
    }
    window.addEventListener('pointermove', function (e) { point(e.clientX, e.clientY); }, { passive: true });
    window.addEventListener('touchmove', function (e) { if (e.touches[0]) point(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(canvas);
    }
    var t0 = performance.now();
    function frame(now) {
      if (visible) {
        resize();
        mouse[0] += (target[0] - mouse[0]) * 0.08;
        mouse[1] += (target[1] - mouse[1]) * 0.08;
        gl.uniform2f(uR, canvas.width, canvas.height);
        gl.uniform1f(uT, (now - t0) / 1000);
        gl.uniform2f(uM, mouse[0], mouse[1]);
        gl.uniform1f(uS, strength);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      if (!reduce) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function init() { Array.prototype.forEach.call(document.querySelectorAll('canvas.of-fire'), start); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
