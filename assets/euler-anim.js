/* Animação do desafio de Euler: n² + n + 41, de n = 0 até n = 40.
   Usada na página web (canvas) e na realidade aumentada (textura sobre o selo). */
(function (root) {
  var LAST = 40;
  var C = {
    navy: '#161c52', navy2: '#222a7a', gold: '#d4af5a', white: '#ffffff',
    soft: '#aab2e6', coral: '#ff6b5e', faint: 'rgba(170,178,230,0.28)'
  };
  var SERIF = 'Georgia, "Times New Roman", serif';
  var SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

  function val(n) { return n * n + n + 41; }
  function isPrime(v) {
    if (v < 2) return false;
    for (var d = 2; d * d <= v; d++) if (v % d === 0) return false;
    return true;
  }

  // instantes (ms) em que cada n aparece; a animação acelera e depois desacelera perto do fim
  var T = [], acc = 700;
  for (var n = 0; n <= LAST; n++) {
    T.push(acc);
    var dur = n < 6 ? 750 : n < 12 ? 380 : n < 34 ? 170 : n < 39 ? 520 : n === 39 ? 1000 : 0;
    acc += dur;
  }
  var T_PAUSE = 1000;                  // n = 40 aparece e fica "pensando"
  var T_BREAK = T[LAST] + T_PAUSE;     // mostra que quebrou
  var T_MSG = T_BREAK + 1800;          // mensagem final
  var TOTAL = T_MSG + 6000;            // tempo até recomeçar (modo AR)

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function text(ctx, s, x, y, size, color, font, weight) {
    ctx.font = (weight || '') + ' ' + size + 'px ' + (font || SERIF);
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s, x, y);
  }
  function check(ctx, cx, cy, s, color) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(cx - s * 0.5, cy); ctx.lineTo(cx - s * 0.12, cy + s * 0.38); ctx.lineTo(cx + s * 0.55, cy - s * 0.42); ctx.stroke(); ctx.restore();
  }
  function cross(ctx, cx, cy, s, color) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - s * 0.42, cy - s * 0.42); ctx.lineTo(cx + s * 0.42, cy + s * 0.42);
    ctx.moveTo(cx + s * 0.42, cy - s * 0.42); ctx.lineTo(cx - s * 0.42, cy + s * 0.42); ctx.stroke(); ctx.restore();
  }

  // ícone + texto, o conjunto centralizado em x = 400
  function iconText(ctx, s, y, size, color, icon) {
    ctx.font = 'bold ' + size + 'px ' + SERIF;
    var tw = ctx.measureText(s).width, total = 56 + tw, x0 = 400 - total / 2;
    icon(x0 + 20);
    ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(s, x0 + 56, y);
  }

  // desenha o quadro no instante `time` (ms desde o começo). Espaço virtual de 800 x 800.
  function draw(ctx, w, h, time, opts) {
    opts = opts || {};
    var S = Math.min(w, h) / 800;
    ctx.save();
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = opts.panel ? 'rgba(22,28,82,1)' : C.navy;
    if (opts.panel) { rr(ctx, 0, 0, w, h, 30 * S); ctx.fill(); } else { ctx.fillRect(0, 0, w, h); }
    ctx.translate((w - 800 * S) / 2, (h - 800 * S) / 2);
    ctx.scale(S, S);

    var cur = -1;
    for (var i = 0; i <= LAST; i++) if (time >= T[i]) cur = i;
    var broke = time >= T_BREAK;
    var showMsg = time >= T_MSG;

    // título
    text(ctx, 'n² + n + 41', 400, 66, 58, C.gold, SERIF, 'bold');
    text(ctx, 'será que dá sempre um número primo?', 400, 118, 26, C.soft, SANS);

    // n e conta
    if (cur < 0) {
      text(ctx, 'vamos testar…', 400, 280, 64, C.white, SERIF, 'italic');
    } else {
      var v = val(cur);
      text(ctx, 'n = ' + cur, 400, 235, 104, C.white, SERIF, 'bold');
      text(ctx, cur + '² + ' + cur + ' + 41 = ' + v, 400, 345, 52, C.white, SERIF);
      if (cur < LAST) {
        iconText(ctx, 'primo', 440, 50, C.gold, function (x) { check(ctx, x, 440, 40, C.gold); });
      } else if (!broke) {
        text(ctx, '…será que é primo?', 400, 440, 44, C.soft, SERIF, 'italic');
      } else {
        iconText(ctx, 'não é primo: 1681 = 41 × 41', 440, 42, C.coral, function (x) { cross(ctx, x, 440, 40, C.coral); });
      }
    }

    // grade com os 41 casos
    var perRow = [14, 14, 13], idx = 0, size = 46, gap = 6;
    for (var r = 0; r < 3; r++) {
      var rowW = perRow[r] * (size + gap) - gap, x0 = (800 - rowW) / 2, y0 = 505 + r * (size + gap);
      for (var c = 0; c < perRow[r]; c++, idx++) {
        var x = x0 + c * (size + gap), done = idx <= cur, last = idx === LAST;
        var pop = 0;
        if (done && idx === cur) pop = Math.max(0, 1 - (time - T[idx]) / 220) * 5;
        if (done && !(last && broke)) {
          ctx.fillStyle = C.gold; rr(ctx, x - pop, y0 - pop, size + 2 * pop, size + 2 * pop, 8); ctx.fill();
          text(ctx, String(idx), x + size / 2, y0 + size / 2 + 1, 19, C.navy, SANS, 'bold');
        } else if (done && last && broke) {
          ctx.fillStyle = C.coral; rr(ctx, x, y0, size, size, 8); ctx.fill();
          text(ctx, String(idx), x + size / 2, y0 + size / 2 + 1, 19, C.navy, SANS, 'bold');
        } else {
          ctx.strokeStyle = C.faint; ctx.lineWidth = 2; rr(ctx, x, y0, size, size, 8); ctx.stroke();
          text(ctx, String(idx), x + size / 2, y0 + size / 2 + 1, 19, C.faint, SANS);
        }
      }
    }

    // rodapé
    if (showMsg) {
      text(ctx, 'Um único contraexemplo basta: a afirmação é falsa.', 400, 748, 28, C.gold, SERIF, 'italic');
    } else if (cur >= 0 && !(cur === LAST && broke)) {
      text(ctx, 'acertos seguidos: ' + (cur + (cur < LAST ? 1 : 0)), 400, 748, 28, C.soft, SANS);
    } else if (cur === LAST && broke) {
      text(ctx, '40 acertos seguidos… e então falhou.', 400, 748, 28, C.soft, SANS);
    }
    ctx.restore();
  }

  // monta a animação em um <canvas> (página web)
  function mount(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext('2d'), t0 = performance.now(), raf = 0, running = true;
    function frame(now) {
      var t = now - t0;
      draw(ctx, canvas.width, canvas.height, Math.min(t, T_MSG + 1), opts);
      if (t < T_MSG + 400 && running) raf = requestAnimationFrame(frame);
      else if (running) draw(ctx, canvas.width, canvas.height, T_MSG + 1, opts);
    }
    raf = requestAnimationFrame(frame);
    return {
      restart: function () { cancelAnimationFrame(raf); running = true; t0 = performance.now(); raf = requestAnimationFrame(frame); },
      stop: function () { running = false; cancelAnimationFrame(raf); }
    };
  }

  root.EulerAnim = { draw: draw, mount: mount, TOTAL: TOTAL, val: val, isPrime: isPrime };
})(window);
