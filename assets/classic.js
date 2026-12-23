/* jk-ar 숨은 페이지(원본 배치): 원본 Squarespace 스크립트 대신 */
(function () {
  var d = document;
  /* 게시판 다음 쪽 (?offset=) */
  var m = location.search.match(/[?&]offset=(\d+)/);
  if (m) d.querySelectorAll('.cl-pages').forEach(function (box) {
    var hit = box.querySelector('[data-offset="' + m[1] + '"]');
    if (!hit) return;
    [].forEach.call(box.children, function (c) { if (c === hit) c.removeAttribute('hidden'); else c.setAttribute('hidden', ''); });
  });
  /* 크게 보기 */
  var lb = d.createElement('div'); lb.className = 'cl-lb'; lb.innerHTML = '<img alt="">'; d.body.appendChild(lb);
  lb.addEventListener('click', function () { lb.classList.remove('on'); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.classList.remove('on'); });
  d.querySelectorAll('[data-lb]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      var src = el.tagName === 'A' && /\/assets\//.test(el.getAttribute('href') || '') ? el.getAttribute('href') : ((el.querySelector('img') || {}).src);
      if (!src) return; e.preventDefault(); lb.querySelector('img').src = src; lb.classList.add('on');
    });
  });
  /* 영상: 가운데 재생 단추 */
  d.querySelectorAll('.cl-video').forEach(function (b) {
    var v = b.querySelector('video'); if (!v || v.autoplay) return;
    v.controls = false;
    var p = d.createElement('button'); p.type = 'button'; p.className = 'cl-play'; p.setAttribute('aria-label', 'Play'); b.appendChild(p);
    p.addEventListener('click', function () { v.play(); });
    v.addEventListener('play', function () { p.style.display = 'none'; v.controls = true; });
  });
  /* 슬라이드쇼 */
  d.querySelectorAll('.sqs-gallery-block-slideshow').forEach(function (c) {
    var slides = [].slice.call(c.querySelectorAll('.sqs-gallery > .slide'));
    if (!slides.length) return;
    var thumbs = [].slice.call(c.querySelectorAll('.sqs-gallery-thumbnails img')), cur = 0;
    function show(i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, j) { s.classList.toggle('on', j === cur); });
      thumbs.forEach(function (t, j) { t.classList.toggle('on', j === cur); });
    }
    thumbs.forEach(function (t, j) { t.addEventListener('click', function () { show(j); }); });
    slides.forEach(function (s) { s.addEventListener('click', function () { show(cur + 1); }); });
    var p = c.querySelector('.sqs-gallery-controls .previous'), n = c.querySelector('.sqs-gallery-controls .next');
    if (p) p.addEventListener('click', function () { show(cur - 1); });
    if (n) n.addEventListener('click', function () { show(cur + 1); });
    show(0);
  });
  /* 갤러리 섹션: 격자 */
  var props = function (g) { try { return JSON.parse(g.getAttribute('data-props') || '{}'); } catch (e) { return {}; } };
  var grids = [].slice.call(d.querySelectorAll('.gallery-grid--layout-grid'));
  var masons = [].slice.call(d.querySelectorAll('.gallery-masonry'));
  function layout() {
    var W = innerWidth;
    grids.forEach(function (g) {
      var p = props(g), w = g.querySelector('.gallery-grid-wrapper'); if (!w) return;
      var cols = W <= 768 ? Math.min(2, p.numColumns || 3) : (p.numColumns || 3), gap = (p.gutter || 0) * 0.05 + 'vw';
      w.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)'; w.style.columnGap = gap; w.style.rowGap = gap;
    });
    /* 벽돌쌓기(masonry): 가장 짧은 칸에 차례로 */
    masons.forEach(function (g) {
      var p = props(g), w = g.querySelector('.gallery-masonry-wrapper'); if (!w) return;
      var cols = W <= 576 ? 2 : W <= 768 ? 3 : W <= 992 ? 4 : (p.numColumns || 3);
      var cs = getComputedStyle(w), pad = 0, iw = w.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var gut = p.gutter || 0, cw = (iw - gut * (cols - 1)) / cols, hs = [];
      for (var i = 0; i < cols; i++) hs.push(0);
      [].forEach.call(w.querySelectorAll('.gallery-masonry-item'), function (it) {
        var im = it.querySelector('img'), dim = ((im && im.getAttribute('data-image-dimensions')) || '1x1').split('x');
        var h = cw * dim[1] / dim[0], k = hs.indexOf(Math.min.apply(null, hs));
        it.style.width = cw + 'px'; it.querySelector('.gallery-masonry-item-wrapper').style.height = h + 'px';
        it.style.transform = 'translate3d(' + (pad + k * (cw + gut)) + 'px,' + hs[k] + 'px,0)';
        hs[k] += h + gut;
      });
      w.style.height = Math.max.apply(null, hs) - (gut || 0) + 'px';
    });
  }
  layout(); layout(); addEventListener('resize', layout);
  if (window.ResizeObserver) { var lw = 0; new ResizeObserver(function () { var n = d.documentElement.clientWidth; if (n !== lw) { lw = n; layout(); } }).observe(d.body); }

  /* 가로 띠(slider) */
  d.querySelectorAll('.sqs-gallery-block-slider').forEach(function (c) {
    var g = c.querySelector('.sqs-gallery'); if (!g) return;
    var imgs = [].slice.call(g.querySelectorAll(':scope > img'));
    var w = d.createElement('div'); w.className = 'sqs-wrapper'; g.appendChild(w);
    imgs.forEach(function (im) {
      var dim = (im.getAttribute('data-image-dimensions') || '').split('x');
      if (dim.length === 2) im.style.aspectRatio = dim[0] + ' / ' + dim[1];
      im.loading = 'eager'; w.appendChild(im);
    });
    var blk = c.closest('.sqs-block'), align = blk && blk.getAttribute('data-align') || 'center', cur = 0;
    function go(i) {
      cur = Math.max(0, Math.min(imgs.length - 1, i));
      var x = imgs[cur].offsetLeft;
      if (align === 'center') x = x - (g.clientWidth - imgs[cur].offsetWidth) / 2;
      w.style.transform = 'translateX(' + (-x) + 'px)';
      imgs.forEach(function (im, j) { im.classList.toggle('sqs-active-slide', j === cur); });
    }
    var p = c.querySelector('.sqs-gallery-controls .previous'), n = c.querySelector('.sqs-gallery-controls .next');
    if (p) p.addEventListener('click', function () { go(cur - 1); });
    if (n) n.addEventListener('click', function () { go(cur + 1); });
    addEventListener('resize', function () { go(cur); });
    go(0);
  });
})();
