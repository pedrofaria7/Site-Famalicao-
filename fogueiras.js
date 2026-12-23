/* As fogueiras de Famalicão — mapa noturno dos agrupamentos */
(function () {
	var sec = document.getElementById('fogueiras');
	var cv = sec && sec.querySelector('.fogo__mapa');
	var fonte = document.getElementById('dados-fogo');
	if (!cv || !fonte) return;
	var dados = JSON.parse(fonte.textContent).filter(function (d) { return d.lat; });
	var SEDE = { lat: 41.4078, lng: -8.5199, l: 'Sede do Núcleo' };
	var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var ctx = cv.getContext('2d');
	var info = sec.querySelector('.fogo__info');
	var W, H, dpr, pts = [], sede, arestas = [], t0 = performance.now(), ativo = null, visivel = true, sobreRato = null;

	// Árvore mínima: cada fogueira liga-se às vizinhas por um trilho
	function arvore(nos) {
		var dentro = [0], fora = nos.map(function (_, i) { return i; }).slice(1), res = [];
		var d2 = function (a, b) { var x = (a.lng - b.lng) * Math.cos(41.4 * Math.PI / 180), y = a.lat - b.lat; return x * x + y * y; };
		while (fora.length) {
			var melhor = null;
			dentro.forEach(function (i) { fora.forEach(function (j) { var d = d2(nos[i], nos[j]); if (!melhor || d < melhor[2]) melhor = [i, j, d]; }); });
			res.push([melhor[0], melhor[1]]);
			dentro.push(melhor[1]);
			fora.splice(fora.indexOf(melhor[1]), 1);
		}
		return res;
	}
	var nos = [SEDE].concat(dados);
	arestas = arvore(nos);

	function mede() {
		dpr = Math.min(window.devicePixelRatio || 1, 2);
		var r = cv.getBoundingClientRect();
		W = r.width; H = r.height;
		cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		// projeção: área do mapa à direita no computador, inteira no telemóvel
		var largo = W > 900;
		var area = largo ? { x: W * 0.44, y: H * 0.1, w: W * 0.52, h: H * 0.8 } : { x: W * 0.06, y: H * 0.04, w: W * 0.88, h: H * 0.92 };
		var la = nos.map(function (n) { return n.lat; }), lo = nos.map(function (n) { return n.lng; });
		var lat0 = Math.min.apply(0, la), lat1 = Math.max.apply(0, la), lng0 = Math.min.apply(0, lo), lng1 = Math.max.apply(0, lo);
		var k = Math.cos(41.4 * Math.PI / 180);
		var sx = area.w / ((lng1 - lng0) * k), sy = area.h / (lat1 - lat0), s = Math.min(sx, sy);
		var ox = area.x + (area.w - (lng1 - lng0) * k * s) / 2, oy = area.y + (area.h - (lat1 - lat0) * s) / 2;
		var proj = function (n) { return { x: ox + (n.lng - lng0) * k * s, y: oy + (lat1 - n.lat) * s }; };
		sede = proj(SEDE);
		var dmax = 0;
		pts = dados.map(function (d) {
			var p = proj(d);
			p.d = d; p.dist = Math.hypot(p.x - sede.x, p.y - sede.y); dmax = Math.max(dmax, p.dist);
			p.fase = Math.random() * 6.28;
			return p;
		});
		pts.forEach(function (p) { p.acende = 300 + (p.dist / dmax) * 1500; });
		pts.unshift(Object.assign(sede, { sede: true, d: SEDE, acende: 150, fase: 0 }));
		desenhaFundo();
	}

	// Fundo: papel de mapa noturno, com quadrícula de pontos e rosa-dos-ventos
	var fundo = document.createElement('canvas'), fctx = fundo.getContext('2d');
	function desenhaFundo() {
		fundo.width = cv.width; fundo.height = cv.height;
		fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		fctx.clearRect(0, 0, W, H);
		fctx.fillStyle = 'rgba(246,239,226,.07)';
		for (var x = 12; x < W; x += 28) for (var y = 12; y < H; y += 28) { fctx.beginPath(); fctx.arc(x, y, .9, 0, 6.28); fctx.fill(); }
		// curvas de nível suaves à volta da sede
		fctx.strokeStyle = 'rgba(246,239,226,.06)'; fctx.lineWidth = 1;
		for (var r = 60; r < Math.max(W, H); r += 70) {
			fctx.beginPath();
			for (var a = 0; a <= 6.3; a += .05) {
				var rr = r * (1 + .08 * Math.sin(a * 3 + r * .01) + .05 * Math.cos(a * 5 - r * .02));
				var px = sede.x + Math.cos(a) * rr * 1.25, py = sede.y + Math.sin(a) * rr;
				a === 0 ? fctx.moveTo(px, py) : fctx.lineTo(px, py);
			}
			fctx.stroke();
		}
		// rosa-dos-ventos
		var cx = W - 64, cy = H - 70;
		fctx.save(); fctx.translate(cx, cy); fctx.strokeStyle = 'rgba(246,239,226,.35)'; fctx.fillStyle = 'rgba(246,239,226,.35)';
		fctx.beginPath(); fctx.arc(0, 0, 22, 0, 6.28); fctx.stroke();
		fctx.beginPath(); fctx.moveTo(0, -30); fctx.lineTo(5, 0); fctx.lineTo(0, 6); fctx.lineTo(-5, 0); fctx.closePath(); fctx.fill();
		fctx.font = '700 12px Montserrat, sans-serif'; fctx.textAlign = 'center'; fctx.fillText('N', 0, -36);
		fctx.restore();
	}

	function chama(x, y, t, esc, brilho) {
		var f = 1 + .12 * Math.sin(t * 9.1) + .08 * Math.sin(t * 13.7 + 1.3);
		var h = 15 * esc * f, w = 6.5 * esc;
		// clarão
		var g = ctx.createRadialGradient(x, y - h * .35, 0, x, y - h * .35, 30 * esc * brilho);
		g.addColorStop(0, 'rgba(255,193,0,' + (.42 * brilho) + ')');
		g.addColorStop(.45, 'rgba(240,138,36,' + (.16 * brilho) + ')');
		g.addColorStop(1, 'rgba(240,138,36,0)');
		ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - h * .35, 30 * esc * brilho, 0, 6.28); ctx.fill();
		// lenha
		ctx.strokeStyle = 'rgba(120,80,40,.9)'; ctx.lineWidth = 2 * esc; ctx.lineCap = 'round';
		ctx.beginPath(); ctx.moveTo(x - 6 * esc, y + 2 * esc); ctx.lineTo(x + 6 * esc, y - 1 * esc); ctx.moveTo(x + 6 * esc, y + 2 * esc); ctx.lineTo(x - 6 * esc, y - 1 * esc); ctx.stroke();
		// três línguas de fogo
		var camada = function (cor, k, dx) {
			ctx.fillStyle = cor; ctx.beginPath();
			var hh = h * k, ww = w * k, sw = Math.sin(t * 7 + dx) * 1.2 * esc;
			ctx.moveTo(x - ww, y);
			ctx.bezierCurveTo(x - ww, y - hh * .5, x + sw - ww * .2, y - hh * .75, x + sw, y - hh);
			ctx.bezierCurveTo(x + sw + ww * .2, y - hh * .75, x + ww, y - hh * .5, x + ww, y);
			ctx.closePath(); ctx.fill();
		};
		camada('#F08A24', 1, 0); camada('#FFC100', .7, 1.7); camada('#FFF3CC', .38, 3.1);
	}

	function frame(agora) {
		if (!visivel) { requestAnimationFrame(frame); return; }
		var e = reduz ? 1e5 : agora - t0, t = agora / 1000;
		ctx.clearRect(0, 0, W, H);
		ctx.drawImage(fundo, 0, 0, W, H);
		// trilhos
		ctx.setLineDash([2, 7]); ctx.lineCap = 'round';
		arestas.forEach(function (a) {
			var p = pts[a[0]], q = pts[a[1]];
			var k = Math.max(0, Math.min(1, (e - Math.max(p.acende, q.acende) + 200) / 600));
			if (!k) return;
			var on = ativo && (ativo === p || ativo === q);
			ctx.strokeStyle = on ? 'rgba(255,193,0,.85)' : 'rgba(246,239,226,' + (.28 * k) + ')';
			ctx.lineWidth = on ? 2 : 1.4;
			ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k); ctx.stroke();
		});
		ctx.setLineDash([]);
		// fogueiras
		pts.forEach(function (p) {
			var k = Math.max(0, Math.min(1, (e - p.acende) / 450));
			if (!k) return;
			var esc = (p.sede ? 1.5 : 1) * (p === ativo ? 1.5 : 1) * (W < 600 ? .8 : 1) * (.4 + .6 * k);
			chama(p.x, p.y, reduz ? 0 : t + p.fase, esc, k * (p === ativo ? 1.4 : 1));
			if (p.sede) {
				ctx.strokeStyle = 'rgba(255,193,0,.6)'; ctx.lineWidth = 1.5;
				ctx.beginPath(); ctx.arc(p.x, p.y - 6, 22 + Math.sin(t * 2) * 2, 0, 6.28); ctx.stroke();
			}
		});
		requestAnimationFrame(frame);
	}

	function perto(mx, my) {
		var m = null, md = 26;
		pts.forEach(function (p) { var d = Math.hypot(p.x - mx, p.y - (my + 6)); if (d < md) { md = d; m = p; } });
		return m;
	}
	function mostra(p) {
		ativo = p;
		if (!p) { info.hidden = true; cv.style.cursor = ''; return; }
		var d = p.d;
		info.innerHTML = p.sede
			? '<strong>Sede do Núcleo</strong><span>Vila Nova de Famalicão</span>'
			: '<strong>' + d.l + '</strong><span>Agrupamento ' + d.n + '</span><a href="agrupamentos.html#q=' + encodeURIComponent(d.l) + '">Conhecer este agrupamento</a>';
		info.hidden = false;
		var r = cv.getBoundingClientRect(), sr = sec.getBoundingClientRect();
		var x = p.x + (r.left - sr.left), y = p.y + (r.top - sr.top);
		var iw = info.offsetWidth;
		info.style.left = Math.max(12, Math.min(sr.width - iw - 12, x - iw / 2)) + 'px';
		info.style.top = Math.max(12, y - info.offsetHeight - 34) + 'px';
		cv.style.cursor = 'pointer';
	}
	cv.addEventListener('pointermove', function (ev) {
		if (ev.pointerType !== 'mouse') return;
		var r = cv.getBoundingClientRect(); var p = perto(ev.clientX - r.left, ev.clientY - r.top);
		if (p !== ativo) mostra(p);
	});
	cv.addEventListener('pointerleave', function () { if (sobreRato) return; mostra(null); });
	info.addEventListener('pointerenter', function () { sobreRato = true; });
	info.addEventListener('pointerleave', function () { sobreRato = false; mostra(null); });
	cv.addEventListener('click', function (ev) {
		var r = cv.getBoundingClientRect(); var p = perto(ev.clientX - r.left, ev.clientY - r.top);
		if (p && p === ativo && ev.pointerType === 'mouse' && !p.sede) { location.href = 'agrupamentos.html#q=' + encodeURIComponent(p.d.l); return; }
		mostra(p);
	});

	// Ciclo: ao fim da abertura, ir mostrando fogueiras ao acaso até o utilizador mexer
	var passeio = !reduz, ultimo = 0;
	['pointermove', 'touchstart', 'keydown'].forEach(function (ev) { sec.addEventListener(ev, function () { passeio = false; }, { passive: true }); });
	setInterval(function () {
		if (!passeio || !visivel || performance.now() - t0 < 2600) return;
		var i; do { i = 1 + Math.floor(Math.random() * (pts.length - 1)); } while (i === ultimo);
		ultimo = i; mostra(pts[i]);
	}, 2800);

	if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; }).observe(sec);
	var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { mede(); if (ativo) mostra(null); }, 150); });
	mede();
	if (document.fonts && document.fonts.ready) document.fonts.ready.then(desenhaFundo);
	requestAnimationFrame(frame);
})();
