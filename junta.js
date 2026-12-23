/* "Que idade tens?" e "Junta-te" */
(function () {
	var SEC = [
		{ id: 'lobitos', nome: 'Lobitos', um: 'Lobito', de: 6, ate: 9, idade: '6 aos 10 anos', cor: '#FFC100', tinta: '#0F2A1C', un: 'Alcateia', na: 'na Alcateia', pat: 'São Francisco de Assis', lema: 'Da melhor vontade', ef: 672, img: 'img/Seccoes_Lobito-2048x2048-1-475d96.png', claro: false },
		{ id: 'exploradores', nome: 'Exploradores', um: 'Explorador', de: 10, ate: 13, idade: '10 aos 14 anos', cor: '#72B52C', tinta: '#0F2A1C', un: 'Expedição', na: 'na Expedição', pat: 'São Tiago Maior', lema: '', ef: 677, img: 'img/Seccoes_Explorador-2048x2048-1-c9abee.png', claro: false },
		{ id: 'pioneiros', nome: 'Pioneiros', um: 'Pioneiro', de: 14, ate: 17, idade: '14 aos 18 anos', cor: '#1C98D2', tinta: '#0F2A1C', un: 'Comunidade', na: 'na Comunidade', pat: 'São Pedro', lema: 'Saber, Querer e Agir', ef: 498, img: 'img/Seccoes_Pioneiros-2048x2048-1-1a421a.png', claro: false },
		{ id: 'caminheiros', nome: 'Caminheiros', um: 'Caminheiro', de: 18, ate: 22, idade: '18 aos 22 anos', cor: '#C6161C', tinta: '#FFFFFF', un: 'Clã', na: 'no Clã', pat: 'São Paulo', lema: '', ef: 314, img: 'img/Seccoes_Caminheiros-2048x2048-1-07c5f9.png', claro: true },
		{ id: 'dirigentes', nome: 'Dirigentes', um: 'Dirigente', de: 23, ate: 99, idade: 'a partir dos 18 anos', cor: '#185234', tinta: '#FFFFFF', un: 'agrupamento', na: 'num agrupamento', pat: '', lema: '', ef: 653, img: '', claro: true }
	];
	var secDe = function (idade) { return SEC.filter(function (s) { return idade >= s.de && idade <= s.ate; })[0]; };

	/* ---------- Que idade tens? ---------- */
	var bloco = document.getElementById('idade');
	if (bloco) {
		var r = bloco.querySelector('input[type=range]');
		var num = bloco.querySelector('[data-idade-num]');
		var alvo = {
			nome: bloco.querySelector('[data-s-nome]'), na: bloco.querySelector('[data-s-na]'), pat: bloco.querySelector('[data-s-pat]'),
			lema: bloco.querySelector('[data-s-lema]'), ef: bloco.querySelector('[data-s-ef]'), img: bloco.querySelector('[data-s-img]'),
			ir: bloco.querySelector('[data-s-ir]'), quero: bloco.querySelector('[data-s-quero]')
		};
		var atual = null;
		var mostra = function () {
			var v = +r.value, s = secDe(v);
			num.textContent = v > 22 ? '23+' : v;
			r.setAttribute('aria-valuetext', (v > 22 ? 'mais de 22' : v) + ' anos, ' + s.nome);
			bloco.style.setProperty('--cor', s.cor);
			bloco.style.setProperty('--tinta', s.tinta);
			bloco.classList.toggle('idade--claro', s.claro);
			r.style.setProperty('--p', ((v - 6) / 17 * 100) + '%');
			if (s === atual) return;
			atual = s;
			alvo.nome.textContent = s.nome;
			alvo.na.textContent = s.id === 'dirigentes' ? 'Acompanhas crianças e jovens como dirigente voluntário, num dos agrupamentos do Núcleo.' : 'Vives o escutismo ' + s.na + ', dos ' + s.idade + '.';
			alvo.pat.textContent = s.pat ? 'Patrono: ' + s.pat : '';
			alvo.lema.textContent = s.lema ? '«' + s.lema + '»' : '';
			alvo.ef.textContent = s.ef + ' ' + s.nome.toLowerCase() + ' no Núcleo, em 2026';
			alvo.ir.textContent = 'Conhecer os ' + s.nome;
			alvo.ir.href = s.id === 'dirigentes' ? 'quem-somos.html' : s.id + '.html';
			alvo.quero.textContent = s.id === 'dirigentes' ? 'Quero ser dirigente' : 'Quero ser ' + s.um;
			if (s.img) { alvo.img.src = s.img; alvo.img.hidden = false; } else { alvo.img.hidden = true; }
			alvo.img.classList.remove('salta'); void alvo.img.offsetWidth; alvo.img.classList.add('salta');
		};
		r.addEventListener('input', mostra);
		alvo.quero.addEventListener('click', function () {
			var s = document.getElementById('j-idade');
			if (s) { s.value = r.value; s.dispatchEvent(new Event('change')); }
		});
		mostra();
	}

	/* ---------- Junta-te ---------- */
	var f = document.getElementById('junta-form');
	var fonte = document.getElementById('dados-fogo');
	if (!f || !fonte) return;
	var ags = JSON.parse(fonte.textContent);
	var sIdade = document.getElementById('j-idade'), sFreg = document.getElementById('j-freguesia');
	var res = document.getElementById('junta-resultado'), geo = document.getElementById('j-geo');
	var escolhido = null;

	var desenha = function () {
		var v = sIdade.value, a = escolhido;
		if (!v || !a) { res.hidden = true; return; }
		var s = secDe(+v);
		var adulto = s.id === 'dirigentes';
		var assunto = adulto ? 'Quero ser dirigente no Agrupamento ' + a.n : 'Inscrição nos ' + s.nome + ' (' + v + ' anos), Agrupamento ' + a.n;
		var corpo = adulto
			? 'Olá,\n\nGostaria de saber como posso ajudar como dirigente no Agrupamento ' + a.n + ' (' + a.l + ').\n\nObrigado.'
			: 'Olá,\n\nGostaria de saber como fazer a inscrição nos ' + s.nome + ' do Agrupamento ' + a.n + ' (' + a.l + '). A idade é ' + v + ' anos.\n\nObrigado.';
		res.style.setProperty('--cor', s.cor);
		res.style.setProperty('--tinta', s.tinta);
		res.innerHTML =
			'<p class="junta__passo-n">3</p>' +
			'<div class="junta__res-texto">' +
			'<p class="junta__res-rot">' + (adulto ? 'Podes ajudar como dirigente em' : 'O teu lugar é nos ' + s.nome + ', em') + '</p>' +
			'<h3 class="junta__res-titulo">' + a.l + '</h3>' +
			'<p>Agrupamento ' + a.n + (a.km ? ', a ' + a.km + ' km de ti' : '') + '. Quem te recebe é ' + a.ca + ', Chefe de Agrupamento.</p>' +
			'<p class="junta__acoes"><a class="botao botao--escuro" href="mailto:' + a.e + '?subject=' + encodeURIComponent(assunto) + '&body=' + encodeURIComponent(corpo) + '">Escrever ao Chefe de Agrupamento</a>' +
			'<a class="ligacao" href="agrupamentos.html#q=' + encodeURIComponent(a.l) + '">Ver no mapa</a></p>' +
			'<p class="junta__email">Ou escreve para <strong>' + a.e + '</strong>. O email já vai com o assunto e uma mensagem escrita.</p>' +
			'</div>';
		res.hidden = false;
	};
	sIdade.addEventListener('change', desenha);
	sFreg.addEventListener('change', function () {
		escolhido = ags.filter(function (a) { return a.n === sFreg.value; })[0] || null;
		desenha();
	});
	if (geo) geo.addEventListener('click', function () {
		if (!navigator.geolocation) { geo.textContent = 'Este browser não permite'; return; }
		geo.disabled = true; geo.textContent = 'A procurar…';
		navigator.geolocation.getCurrentPosition(function (p) {
			var la = p.coords.latitude, lo = p.coords.longitude, rad = Math.PI / 180;
			var d = function (a) { var x = (a.lng - lo) * Math.cos(la * rad), y = a.lat - la; return Math.sqrt(x * x + y * y) * 111.2; };
			var perto = ags.filter(function (a) { return a.lat; }).sort(function (a, b) { return d(a) - d(b); })[0];
			perto.km = d(perto) < 10 ? d(perto).toFixed(1).replace('.', ',') : Math.round(d(perto));
			sFreg.value = perto.n; escolhido = perto; desenha();
			geo.disabled = false; geo.textContent = 'Usar a minha localização';
		}, function () { geo.disabled = false; geo.textContent = 'Não foi possível. Escolhe a freguesia.'; }, { timeout: 10000 });
	});
})();
