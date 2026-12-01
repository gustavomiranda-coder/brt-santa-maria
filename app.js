(function () {
  'use strict';

  /* =========================================================
     Armazenamento (localStorage)
     ========================================================= */
  var CHAVE = 'brt_consulta_dados_v3';
  var TOTAL_BOXES = 8;     // Box 01 a Box 08
  var CAT_ESTACOES = 9;    // Categoria "Estações" (não é Box físico): a mesma linha pode ter um registro no Box e outro aqui
  var MAX_CATEGORIA = 9;   // valores válidos do campo box: 1 a 8 (Boxes) e 9 (Estações)

  /* Nomes exibidos junto ao número do Box */
  var NOMES_BOX = { 6: 'Taguatinga' };

  /* Aviso operacional: estações do corredor BRT Sul fora de operação (editar aqui quando reativarem) */
  var AVISO_ESTACOES = 'Atenção: Estações Santos Dumont e Periquito estão desativadas (off) no momento.';

  /* Base inicial real. Formato: [box, linha, destino, palavras-chave, observação (opcional)] */
  var BASE_INICIAL = [
    // Box 01 - Tronco Expressas e Paradoras (Plano Piloto)
    [1, '2301 (TR25)', 'Terminal BRT Santa Maria para Rodoviária do Plano Piloto (Expressa direta, sem paradas intermediárias)', 'tr25, rodoviaria, plano piloto, expressa, eixo, direta, sem paradas', 'Direta: não para nas estações intermediárias (Park Way, Catetinho ou Eixo Sul).'],
    [1, '2302 (TR26)', 'Terminal BRT Santa Maria para Rodoviária do Plano Piloto (Paradora: Park Way, Catetinho, Terminal Asa Sul e Eixo Sul)', 'tr26, rodoviaria, plano piloto, paradora, eixo sul, park way, estacao park way, catetinho, estacao catetinho, terminal asa sul, asa sul, metro, hospital, hospital de base, hbdf', AVISO_ESTACOES + ' Opera no eixo entre Santa Maria e Plano Piloto, com parada que atende as imediações do Hospital de Base'],

    // Estações (categoria do corredor BRT Sul). Duplicidade proposital: a mesma linha também está no Box de embarque.
    [9, '2302 (TR26)', 'Corredor BRT Sul: paradora 2302 (segue pelo Terminal Asa Sul e Eixo Sul até a Rodoviária do Plano Piloto)', 'estacoes, estacao, corredor, park way, estacao park way, catetinho, estacao catetinho, periquito, estacao periquito, santos dumont, estacao santos dumont, ativa, desativada, off', '✅ Estação Park Way (ATIVA)\n✅ Estação Catetinho (ATIVA)\n⛔ Estação Periquito (DESATIVADA / OFF)\n⛔ Estação Santos Dumont (DESATIVADA / OFF)'],
    [9, '2301 (TR25)', 'Corredor BRT Sul: expressa 2301 (direta até a Rodoviária do Plano Piloto)', 'estacoes, estacao, corredor, expressa, direta, tr25, park way, catetinho, periquito, santos dumont', 'Linha Expressa: passa direto pelas estações (não para em Park Way nem Catetinho; Periquito e Santos Dumont estão OFF).'],
    [9, '2303', 'Corredor BRT Sul: 2303 para a W3 Sul (com parada na Estação Park Way)', 'estacoes, estacao, corredor, estacao park way, park way, w3 sul, ativa', '✅ Estação Park Way (ATIVA)\nEmbarque no terminal: Box 02 (W3 Sul)'],
    // Referência / Integração Gama (ficam na categoria Estações; sem Box neste terminal)
    [9, '2202', 'Terminal BRT Gama para Rodoviária do Plano Piloto (Linha Troncal Gama)', 'gama, rodoviaria, 2202, brt gama, referencia, integracao', 'Referência / Integração Gama: linha com origem no Terminal BRT Gama.'],
    [9, '2205', 'Terminal BRT Gama para Plano Piloto (Opera a partir das 15h)', 'gama, 15h, tarde, 2205, brt gama, referencia, integracao', 'Referência / Integração Gama: opera a partir das 15h.'],

    // Box 02 - W3 Sul e W3 Norte
    [2, '2303', 'Terminal BRT Santa Maria para W3 Sul (com parada na Estação Park Way)', 'w3 sul, w3, sul, estacao park way, park way, hospital, clinicas, scs', 'Liga o Terminal BRT Santa Maria à W3 Sul / SCS, atendendo áreas próximas a clínicas e hospitais ao longo do eixo'],
    [2, '2306', 'Terminal BRT Santa Maria para W3 Norte (Semi-Expressa)', 'w3 norte, w3, norte, semi-expressa'],
    [2, '2308', 'Terminal BRT Santa Maria para W3 Norte', 'w3 norte, w3, norte'],

    // Box 03 - Circulares Santa Maria (Quadras 100/200 e Centro)
    [3, '3302', 'Terminal Santa Maria Sul (Av. Alagados 100/200) para Terminal BRT Santa Maria', 'santa maria sul, av alagados, 100, 200, circular'],
    [3, '3311 / 3312', 'Garagem Pioneira / Av. Alagados para BRT Santa Maria', 'garagem pioneira, av alagados, pioneira, circular'],
    [3, '3314', 'BRT Santa Maria para Av. Alagados (QR 100) / Porto Rico / Av. Santa Maria', 'av alagados, qr 100, porto rico, av santa maria, hospital, hrsm, hospital regional', 'Também atende a região do Hospital Regional de Santa Maria (HRSM)'],
    [3, '3316', 'Circular Av. Alagados (QDs 100/200) para BRT Santa Maria', 'circular, av alagados, 100, 200'],
    [3, '3320', 'Av. Alagados (QDs 208 a 218) para BRT Santa Maria', 'av alagados, 208, 218, circular'],

    // Box 04 - Conexão Gama
    [4, '020.2', 'Terminal Santa Maria (Santos Dumont / Av. Santa Maria) para Gama Leste/Oeste/Sul', 'santos dumont, av santa maria, gama leste, gama oeste, gama sul'],
    [4, '251.6', 'BRT Santa Maria para Santos Dumont / Av. Alagados para Rodoviária do Gama', 'santos dumont, av alagados, rodoviaria do gama, gama'],
    [4, '251.7', 'BRT Santa Maria para Av. Alagados para Gama (Setores Sul/Oeste) para Rodoviária do Gama', 'av alagados, gama sul, gama oeste, rodoviaria do gama'],
    [4, '251.8', 'BRT Santa Maria para Av. Alagados para Gama (Setor Leste / Centro / Bezerrão) para Rodoviária do Gama', 'av alagados, gama leste, centro, bezerrao, rodoviaria do gama'],
    [4, '251.9', 'BRT Santa Maria para Gama (Setor Leste / Central)', 'gama leste, gama central, gama'],
    [4, '271.3', 'BRT Santa Maria para Expansão / Porto Rico para Rodoviária do Gama', 'expansao, porto rico, rodoviaria do gama, gama'],
    [4, '3322', 'BRT Santa Maria para Total Ville para Polo JK / DF-290 para Rodoviária do Gama', 'total ville, polo jk, df-290, rodoviaria do gama'],
    [4, '3213', 'BRT Gama / Santa Maria Sul / HRSM (circular via Vila DVO) para BRT Gama', 'hospital, hrsm, hospital regional, vila dvo, gama, circular, santa maria sul, brt gama', 'Faz trajeto circular ligando o BRT Gama, Santa Maria Sul e o HRSM, passando pela Vila DVO e retornando ao BRT'],

    // Box 05 - Transversais / Interbairros
    [5, '255.2', 'Santa Maria (Av. Alagados) para Águas Claras (via Areal)', 'aguas claras, areal, av alagados'],
    [5, '260.3', 'Santa Maria para Taguacenter / P Norte / Terminal QNR (Ceilândia)', 'taguacenter, p norte, terminal qnr, ceilandia'],
    [5, '2304', 'Terminal BRT Santa Maria para Núcleo Bandeirante / Guará II - I', 'nucleo bandeirante, guara ii, guara i, guara'],
    [5, '2307', 'Terminal BRT Santa Maria para SIG (Setor de Indústrias Gráficas) até a Rodoviária do Plano Piloto', 'sig, setor de industrias graficas, setor grafico, rodoviaria, plano piloto'],
    [5, '2309', 'Terminal BRT Santa Maria para SIA / Cruzeiro / Sudoeste', 'sia, cruzeiro, sudoeste'],
    [5, '2310', 'Terminal BRT Santa Maria para SIA / SAAN', 'sia, saan'],
    [5, '2311', 'Terminal BRT Santa Maria para Park Way / Park Shopping', 'park way, park shopping'],

    // Box 06 - Taguatinga
    [6, '0.255', 'Terminal BRT Santa Maria para Taguatinga (Samdu / Comercial)', 'taguatinga, samdu, comercial'],

    // Box 07 - Circulares Santa Maria (Quadras 300/400, Porto Rico e Expansão)
    [7, '3301', 'Terminal Santa Maria Sul para Porto Rico / Av. Santa Maria para BRT Santa Maria', 'santa maria sul, porto rico, av santa maria'],
    [7, '3310', 'Garagem Pioneira / Porto Rico / Av. Santa Maria (QDs 300/400) para BRT Santa Maria', 'garagem pioneira, porto rico, av santa maria, 300, 400'],
    [7, '3313', 'Garagem Pioneira / DVO / Expansão para BRT Santa Maria', 'garagem pioneira, dvo, expansao'],
    [7, '3318', 'BRT Santa Maria para Expansão / Centro Olímpico', 'expansao, centro olimpico'],

    // Box 08 - Polo JK, DF-290, Total Ville e Condomínios
    [8, '3300', 'BRT Santa Maria para BR-040 / Polo JK', 'br-040, polo jk'],
    [8, '3303', 'BRT Santa Maria para Vila DVO para Av. Santa Maria', 'vila dvo, av santa maria'],
    [8, '3304', 'BRT Santa Maria para Residencial Santos Dumont (Comercial QR 216/316)', 'residencial santos dumont, comercial, qr 216, qr 316'],
    [8, '3305', 'BRT Santa Maria / Polo JK / DF-290 / Ultrabox (Balão do Novo Gama)', 'polo jk, df-290, ultrabox, supermercado, balao do novo gama, novo gama'],
    [8, '3306', 'BRT Santa Maria para Condomínio Total Ville', 'condominio total ville, total ville'],
    [8, '3307', 'BRT Santa Maria para Expansão / Total Ville', 'expansao, total ville'],
    [8, '3308', 'BRT Santa Maria para Av. Alagados / DF-290 / Porto Seco', 'av alagados, df-290, porto seco'],
    [8, '3309', 'BRT Santa Maria para Santos Dumont / Área Alfa / Córrego da Onça', 'santos dumont, area alfa, corrego da onca'],
    [8, '3315', 'BRT Santa Maria para Total Ville / Porto Rico / Av. Alagados', 'total ville, porto rico, av alagados, hospital, hrsm, hospital regional, emergencia', 'Passa ao lado/nas proximidades do Hospital Regional de Santa Maria (HRSM), permitindo acesso pela lateral e entrada de emergência'],
    [8, '3317', 'Garagem Pioneira / Av. Alagados / Porto Seco / DF-290 para BRT Santa Maria', 'garagem pioneira, av alagados, porto seco, df-290'],
    [8, '3321', 'Garagem Pioneira / DF-290 / Polo JK para BRT Santa Maria', 'garagem pioneira, df-290, polo jk']
  ];

  /* Versão antiga da linha 3305, usada só para a migração dos dados já salvos */
  var DESTINO_3305_ANTIGO = 'BRT Santa Maria para Polo JK / DF-290 (Balão do Novo Gama)';
  var DESTINO_3305_NOVO = 'BRT Santa Maria / Polo JK / DF-290 / Ultrabox (Balão do Novo Gama)';
  var PALAVRAS_3305_NOVAS = 'polo jk, df-290, ultrabox, supermercado, balao do novo gama, novo gama';

  /* Marca que o enriquecimento das linhas de hospitais já foi aplicado neste aparelho */
  var FLAG_HOSPITAIS = 'brt_migr_hospitais_v1';

  /* =========================================================
     Guias Rápidos: card de resumo exibido no topo dos resultados
     quando a busca contém algum dos gatilhos (sem acento/maiúscula).
     topicos: [número da linha, papel da linha]. O Box vem dos dados.
     ========================================================= */
  var GUIAS = [
    {
      id: 'estacoes-off',
      tipo: 'alerta',
      gatilhos: ['periquito', 'estacao santos dumont', 'estacao desativada', 'estacoes desativadas'],
      titulo: '⚠ Alerta: Estações desativadas (off)',
      resumo: 'Atenção: As estações Periquito e Santos Dumont do corredor BRT estão desativadas (off). As paradas ativas da linha 2302 (Box 01) são apenas Park Way, Catetinho, Terminal Asa Sul e Eixo Sul.',
      topicos: [
        ['2302', 'Paradora: só Park Way, Catetinho, Terminal Asa Sul e Eixo Sul'],
        ['2301', 'Expressa direta: não para nas estações intermediárias']
      ]
    },
    {
      id: 'hospitais',
      gatilhos: ['hospital', 'hrsm', 'hbdf', 'clinic', 'emergencia'],
      titulo: 'Guia Rápido: Hospitais (Santa Maria e Plano Piloto)',
      resumo: 'As linhas 3213, 3315 e 3314 atendem o Hospital Regional de Santa Maria (HRSM). Para hospitais no Plano Piloto, use a 2302 (Hospital de Base) ou 2303 (clínicas e hospitais da W3 Sul).',
      topicos: [
        ['3213', 'Circular HRSM / Vila DVO'],
        ['3315', 'Lateral e entrada de emergência do HRSM'],
        ['3314', 'Região do HRSM'],
        ['2302', 'Imediações do Hospital de Base'],
        ['2303', 'Clínicas e hospitais da W3 Sul']
      ]
    }
  ];

  function numeroBase(numero) { return String(numero).split(' ')[0]; }

  /* Junta palavras-chave sem repetir (ignora acento e maiúscula) */
  function mesclarPalavras(atual, novas) {
    var lista = String(atual || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    var vistos = {};
    lista.forEach(function (p) { vistos[semAcento(p)] = true; });
    String(novas || '').split(',').forEach(function (p) {
      p = p.trim();
      if (p && !vistos[semAcento(p)]) { vistos[semAcento(p)] = true; lista.push(p); }
    });
    return lista.join(', ');
  }

  function semAcento(t) {
    return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }

  /* Migração única: aplica observações/palavras-chave das linhas que têm observação
     na base inicial (hospitais) e cadastra a 3213 se ainda não existir.
     Observação que você já escreveu é preservada. */
  function migrarHospitais(d) {
    var mudou = false;
    BASE_INICIAL.forEach(function (r) {
      if (!r[4]) return;
      var base = numeroBase(r[1]);
      var achada = null;
      d.linhas.forEach(function (l) { if (!achada && numeroBase(l.numero) === base && (base === '3213' || l.box === r[0])) achada = l; });
      if (achada) {
        if (!achada.obs) { achada.obs = r[4]; mudou = true; }
        var m = mesclarPalavras(achada.palavras, r[3]).slice(0, 200);
        if (m !== achada.palavras) { achada.palavras = m; mudou = true; }
      } else if (base === '3213') {
        d.linhas.push({ id: novoId(), box: r[0], numero: r[1], destino: r[2], palavras: r[3], obs: r[4] });
        mudou = true;
      }
    });
    return mudou;
  }

  /* Migração das estações desativadas (2301 e 2302): só altera o que ainda estiver como no original;
     textos que você já editou são preservados. */
  var FLAG_ESTACOES = 'brt_migr_estacoes_v1';
  var ESTACOES_ANTIGO = {
    '2301': { destino: 'Terminal BRT Santa Maria para Rodoviária do Plano Piloto (Expressa)', obs: '' },
    '2302': {
      destino: 'Terminal BRT Santa Maria para Rodoviária do Plano Piloto (Paradora via Eixo Sul)',
      obs: 'Opera no eixo entre Santa Maria e Plano Piloto, com parada que atende as imediações do Hospital de Base'
    }
  };

  function migrarEstacoes(d) {
    var mudou = false;
    BASE_INICIAL.forEach(function (r) {
      var base = numeroBase(r[1]);
      var ant = ESTACOES_ANTIGO[base];
      if (!ant) return;
      d.linhas.forEach(function (l) {
        if (numeroBase(l.numero) !== base || l.box !== r[0]) return;
        if (l.destino === ant.destino) { l.destino = r[2]; mudou = true; }
        var m = mesclarPalavras(l.palavras, r[3]).slice(0, 200);
        if (m !== l.palavras) { l.palavras = m; mudou = true; }
        if (!l.obs || l.obs === ant.obs) {
          l.obs = r[4]; mudou = true;
        } else if (base === '2302' && semAcento(l.obs).indexOf('periquito') === -1) {
          l.obs = (AVISO_ESTACOES + ' ' + l.obs).slice(0, 300); mudou = true;
        }
      });
    });
    return mudou;
  }

  /* Migração da categoria Estações: acrescenta os registros em Estações que ainda não existem
     (uma única vez). Não mexe nos registros dos Boxes. */
  var FLAG_CAT_ESTACOES = 'brt_migr_cat_estacoes_v1';
  function migrarCategoriaEstacoes(d, somente) {
    var mudou = false;
    BASE_INICIAL.forEach(function (r) {
      if (r[0] !== CAT_ESTACOES) return;
      var base = numeroBase(r[1]);
      if (somente && somente.indexOf(base) === -1) return;
      var existe = d.linhas.some(function (l) { return l.box === CAT_ESTACOES && numeroBase(l.numero) === base; });
      if (!existe) {
        d.linhas.push({ id: novoId(), box: r[0], numero: r[1], destino: r[2], palavras: r[3], obs: r[4] || '' });
        mudou = true;
      }
    });
    return mudou;
  }

  /* Migração das regras operacionais (2303 com Park Way, 2307 até a Rodoviária, Estações 2303/2202/2205).
     Só altera o destino se ainda estiver como no original; as palavras-chave são acrescentadas. */
  var FLAG_OPERACIONAL = 'brt_migr_operacional_v3';
  var OPERACIONAL_ANTIGO = {
    '2303': { box: 2, destino: 'Terminal BRT Santa Maria para W3 Sul' },
    '2307': { box: 5, destino: 'Terminal BRT Santa Maria para SIG (Setor de Indústrias Gráficas)' }
  };

  function migrarLinhasOperacionais(d) {
    var mudou = false;
    BASE_INICIAL.forEach(function (r) {
      var base = numeroBase(r[1]);
      var ant = OPERACIONAL_ANTIGO[base];
      if (!ant || r[0] !== ant.box) return;
      d.linhas.forEach(function (l) {
        if (numeroBase(l.numero) !== base || l.box !== r[0]) return;
        if (l.destino === ant.destino) { l.destino = r[2]; mudou = true; }
        var m = mesclarPalavras(l.palavras, r[3]).slice(0, 200);
        if (m !== l.palavras) { l.palavras = m; mudou = true; }
      });
    });
    return mudou;
  }

  function dadosIniciais() {
    return {
      linhas: BASE_INICIAL.map(function (r) {
        return { id: novoId(), box: r[0], numero: r[1], destino: r[2], palavras: r[3], obs: r[4] || '' };
      })
    };
  }

  function novoId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function carregar() {
    try {
      var bruto = localStorage.getItem(CHAVE);
      if (bruto) {
        var limpo = normalizarDados(JSON.parse(bruto));
        if (limpo) {
          var d = { linhas: limpo.linhas };
          var migrou = false;
          d.linhas.forEach(function (l) {
            // Migração: a linha 0.255 (Taguatinga) saiu do Box 05 e foi para o Box 06
            if (l.numero === '0.255' && l.box === 5 && l.destino.indexOf('Taguatinga') !== -1) {
              l.box = 6;
              migrou = true;
            }
            // Migração: a linha 3305 ganhou a referência do Ultrabox.
            // Só atualiza se o destino ainda for exatamente o original (edições suas são preservadas).
            if (l.numero === '3305' && l.box === 8 && l.destino === DESTINO_3305_ANTIGO) {
              l.destino = DESTINO_3305_NOVO;
              l.palavras = PALAVRAS_3305_NOVAS;
              migrou = true;
            }
          });
          // Migração: observações e palavras-chave das linhas de hospitais (uma única vez)
          if (!localStorage.getItem(FLAG_HOSPITAIS)) {
            if (migrarHospitais(d)) migrou = true;
            localStorage.setItem(FLAG_HOSPITAIS, '1');
          }
          // Migração: estações Periquito e Santos Dumont desativadas (linhas 2301 e 2302)
          if (!localStorage.getItem(FLAG_ESTACOES)) {
            if (migrarEstacoes(d)) migrou = true;
            localStorage.setItem(FLAG_ESTACOES, '1');
          }
          // Migração: categoria Estações (registros duplicados das linhas 2302 e 2301)
          if (!localStorage.getItem(FLAG_CAT_ESTACOES)) {
            if (migrarCategoriaEstacoes(d)) migrou = true;
            localStorage.setItem(FLAG_CAT_ESTACOES, '1');
          }
          // Migração: 2303 (Park Way), 2307 (Rodoviária) e novos registros em Estações (2303, 2202, 2205)
          if (!localStorage.getItem(FLAG_OPERACIONAL)) {
            if (migrarLinhasOperacionais(d)) migrou = true;
            if (migrarCategoriaEstacoes(d, ['2303', '2202', '2205'])) migrou = true;
            localStorage.setItem(FLAG_OPERACIONAL, '1');
          }
          if (migrou) salvarDados(d);
          return d;
        }
      }
    } catch (e) { /* segue para a base inicial */ }
    var inicial = dadosIniciais();
    try { localStorage.setItem(FLAG_HOSPITAIS, '1'); localStorage.setItem(FLAG_ESTACOES, '1'); localStorage.setItem(FLAG_CAT_ESTACOES, '1'); localStorage.setItem(FLAG_OPERACIONAL, '1'); } catch (e) { /* ignora */ }
    salvarDados(inicial);
    return inicial;
  }

  function salvarDados(d) {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(d));
      return true;
    } catch (e) {
      mostrarToast('Não foi possível salvar no aparelho.', true);
      return false;
    }
  }

  /* Valida e normaliza dados (ao carregar e ao importar).
     Retorna null se o formato for inválido. Linhas com Box fora de 1 a 8
     ou sem número/destino são descartadas e contadas em "descartadas". */
  function normalizarDados(obj) {
    var listaBruta = Array.isArray(obj) ? obj : (obj && Array.isArray(obj.linhas) ? obj.linhas : null);
    if (!listaBruta) return null;

    var linhas = [];
    var usados = {};

    for (var i = 0; i < listaBruta.length; i++) {
      var it = listaBruta[i];
      if (!it || typeof it !== 'object') continue;
      var numero = String(it.numero == null ? '' : it.numero).trim();
      var destino = String(it.destino == null ? '' : it.destino).trim();
      var box = parseInt(it.box, 10);
      if (!numero || !destino || !(box >= 1) || box > MAX_CATEGORIA) continue;
      var id = String(it.id || '');
      if (!id || usados[id]) id = novoId();
      usados[id] = true;
      linhas.push({
        id: id,
        numero: numero.slice(0, 12),
        destino: destino.slice(0, 200),
        box: box,
        palavras: String(it.palavras == null ? '' : it.palavras).trim().slice(0, 200),
        obs: String(it.obs == null ? '' : it.obs).trim().slice(0, 300)
      });
    }

    return { linhas: linhas, descartadas: listaBruta.length - linhas.length };
  }

  /* =========================================================
     Estado
     ========================================================= */
  var dados = carregar();
  var boxSelecionado = null;   // número do Box (1 a 8) filtrado ou null
  var termoBusca = '';

  /* =========================================================
     Utilidades
     ========================================================= */
  function $(id) { return document.getElementById(id); }

  function normalizar(texto) {
    return String(texto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  function doisDigitos(n) { return n < 10 ? '0' + n : String(n); }

  /* "01" a "08" para Boxes; "Estações" para a categoria */
  function codigoBox(n) { return n === CAT_ESTACOES ? 'Estações' : doisDigitos(n); }

  /* "Box 06 – Taguatinga" (o nome só aparece nos Boxes que têm nome) */
  function rotuloBox(n) {
    if (n === CAT_ESTACOES) return 'Estações';
    return 'Box ' + doisDigitos(n) + (NOMES_BOX[n] ? ' – ' + NOMES_BOX[n] : '');
  }

  function ordenar(lista) {
    return lista.slice().sort(function (a, b) {
      return a.numero.localeCompare(b.numero, 'pt-BR', { numeric: true, sensitivity: 'base' }) || (a.box - b.box);
    });
  }

  function criar(tag, classe, texto) {
    var el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto != null) el.textContent = texto;
    return el;
  }

  /* Observação em várias linhas: ✅ = estação ativa (verde), ⛔ = desativada (vermelho) */
  function criarObs(classe, texto) {
    var caixa = criar('div', classe);
    String(texto).split('\n').forEach(function (linha) {
      linha = linha.trim();
      if (!linha) return;
      var cls = 'obs-linha' + (linha.indexOf('✅') === 0 ? ' ok' : (linha.indexOf('⛔') === 0 ? ' off' : ''));
      caixa.appendChild(criar('div', cls, linha));
    });
    return caixa;
  }

  var timerToast = null;
  function mostrarToast(msg, erro) {
    var t = $('toast');
    t.textContent = msg;
    t.className = 'toast' + (erro ? ' erro' : '');
    t.hidden = false;
    clearTimeout(timerToast);
    timerToast = setTimeout(function () { t.hidden = true; }, 2600);
  }

  /* =========================================================
     TELA 1: Consulta
     ========================================================= */
  function filtrarLinhas() {
    var tokens = normalizar(termoBusca).split(/\s+/).filter(Boolean);
    return ordenar(dados.linhas.filter(function (l) {
      if (boxSelecionado !== null && l.box !== boxSelecionado) return false;
      if (!tokens.length) return true;
      var palheiro = normalizar(l.numero + ' ' + l.destino + ' ' + l.palavras + ' ' + (l.obs || ''));
      for (var i = 0; i < tokens.length; i++) {
        if (palheiro.indexOf(tokens[i]) === -1) return false;
      }
      return true;
    }));
  }

  function renderGradeBoxes() {
    var grade = $('grade-boxes');
    grade.textContent = '';
    var contagem = {};
    dados.linhas.forEach(function (l) { contagem[l.box] = (contagem[l.box] || 0) + 1; });

    for (var n = 1; n <= MAX_CATEGORIA; n++) {
      (function (num) {
        var qtd = contagem[num] || 0;
        var btn = criar('button', 'box-btn' + (num === CAT_ESTACOES ? ' estacoes' : '') + (qtd === 0 ? ' vazio' : ''));
        btn.type = 'button';
        btn.setAttribute('aria-pressed', boxSelecionado === num ? 'true' : 'false');
        btn.setAttribute('aria-label', rotuloBox(num) + ', ' + qtd + ' linhas');
        btn.appendChild(criar('span', 'box-rotulo', num === CAT_ESTACOES ? 'Corredor' : 'Box'));
        btn.appendChild(criar('span', 'box-num', codigoBox(num)));
        if (NOMES_BOX[num]) btn.appendChild(criar('span', 'box-nome', NOMES_BOX[num]));
        if (qtd > 0) btn.appendChild(criar('span', 'box-qtd', String(qtd)));
        btn.addEventListener('click', function () {
          boxSelecionado = (boxSelecionado === num) ? null : num;
          renderConsulta();
        });
        grade.appendChild(btn);
      })(n);
    }
  }

  function encontrarGuias() {
    var q = normalizar(termoBusca);
    if (!q) return [];
    return GUIAS.filter(function (g) {
      return g.gatilhos.some(function (t) { return q.indexOf(t) !== -1; });
    });
  }

  function criarCardGuia(g) {
    var card = criar('article', 'guia' + (g.tipo === 'alerta' ? ' alerta' : ''));
    card.appendChild(criar('h3', 'guia-titulo', g.titulo));
    card.appendChild(criar('p', 'guia-resumo', g.resumo));
    var ul = criar('ul', 'guia-lista');
    g.topicos.forEach(function (t) {
      var li = criar('li', 'guia-item');
      li.appendChild(criar('span', 'guia-linha', t[0]));
      li.appendChild(criar('span', 'guia-papel', t[1]));
      dados.linhas.filter(function (l) { return numeroBase(l.numero) === t[0]; }).forEach(function (l) {
        if (l.box === CAT_ESTACOES && g.tipo !== 'alerta') return;   // guia de hospitais: só o Box de embarque
        li.appendChild(criar('span', 'guia-box', rotuloBox(l.box)));
      });
      ul.appendChild(li);
    });
    card.appendChild(ul);
    return card;
  }

  function renderResultados() {
    var lista = filtrarLinhas();
    var area = $('resultados');
    area.textContent = '';

    encontrarGuias().forEach(function (g) { area.appendChild(criarCardGuia(g)); });

    $('contador-resultados').textContent = lista.length === 1 ? '1 linha' : lista.length + ' linhas';

    if (!lista.length) {
      var msg = dados.linhas.length
        ? 'Nenhuma linha encontrada.'
        : 'Nenhuma linha cadastrada. Vá em Gerenciar para adicionar.';
      area.appendChild(criar('div', 'vazio-msg', msg));
      return;
    }

    var frag = document.createDocumentFragment();
    lista.forEach(function (l) {
      var card = criar('article', 'card');

      var ehEst = l.box === CAT_ESTACOES;
      var caixa = criar('div', 'card-box' + (ehEst ? ' estacoes' : ''));
      caixa.appendChild(criar('span', 'rot', ehEst ? 'Corredor' : 'Box'));
      caixa.appendChild(criar('span', 'num' + (ehEst ? ' txt' : ''), codigoBox(l.box)));
      if (NOMES_BOX[l.box]) caixa.appendChild(criar('span', 'nome', NOMES_BOX[l.box]));

      var info = criar('div', 'card-info');
      info.appendChild(criar('div', 'card-linha' + (l.numero.length > 6 ? ' longa' : ''), l.numero));
      info.appendChild(criar('div', 'card-destino', l.destino));
      if (l.obs) info.appendChild(criarObs('card-obs', l.obs));
      if (l.palavras) info.appendChild(criar('div', 'card-palavras', l.palavras));

      card.appendChild(caixa);
      card.appendChild(info);
      frag.appendChild(card);
    });
    area.appendChild(frag);
  }

  function renderFiltroAtivo() {
    var faixa = $('faixa-filtro');
    if (boxSelecionado !== null) {
      $('texto-filtro').textContent = 'Filtrando: ' + rotuloBox(boxSelecionado);
      faixa.hidden = false;
    } else {
      faixa.hidden = true;
    }
    $('btn-limpar-busca').hidden = termoBusca === '';
  }

  function renderConsulta() {
    renderFiltroAtivo();
    renderGradeBoxes();
    renderResultados();
  }

  /* =========================================================
     TELA 2: Gerenciamento
     ========================================================= */
  function preencherSelectBoxes(valorSelecionado) {
    var sel = $('campo-box');
    sel.textContent = '';
    var opVazia = criar('option', null, 'Escolha o Box…');
    opVazia.value = '';
    sel.appendChild(opVazia);
    for (var n = 1; n <= MAX_CATEGORIA; n++) {
      var op = criar('option', null, rotuloBox(n));
      op.value = String(n);
      sel.appendChild(op);
    }
    sel.value = valorSelecionado ? String(valorSelecionado) : '';
  }

  function limparFormulario() {
    $('campo-id').value = '';
    $('campo-numero').value = '';
    $('campo-destino').value = '';
    $('campo-palavras').value = '';
    $('campo-obs').value = '';
    preencherSelectBoxes('');
    $('titulo-form').textContent = 'Nova linha';
    $('btn-salvar').textContent = 'Salvar linha';
    $('btn-cancelar').hidden = true;
  }

  function editarLinha(id) {
    var l = dados.linhas.filter(function (x) { return x.id === id; })[0];
    if (!l) return;
    $('campo-id').value = l.id;
    $('campo-numero').value = l.numero;
    $('campo-destino').value = l.destino;
    $('campo-palavras').value = l.palavras;
    $('campo-obs').value = l.obs || '';
    preencherSelectBoxes(l.box);
    $('titulo-form').textContent = 'Editando linha ' + l.numero;
    $('btn-salvar').textContent = 'Atualizar linha';
    $('btn-cancelar').hidden = false;
    $('form-linha').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('campo-numero').focus();
  }

  function excluirLinha(id) {
    var l = dados.linhas.filter(function (x) { return x.id === id; })[0];
    if (!l) return;
    if (!confirm('Excluir a linha ' + l.numero + ' – ' + l.destino + '?')) return;
    dados.linhas = dados.linhas.filter(function (x) { return x.id !== id; });
    if (salvarDados(dados)) {
      if ($('campo-id').value === id) limparFormulario();
      renderTudo();
      mostrarToast('Linha excluída.');
    }
  }

  function temEstacoes(l) {
    return dados.linhas.some(function (x) {
      return x.box === CAT_ESTACOES && numeroBase(x.numero) === numeroBase(l.numero);
    });
  }

  /* Abre o formulário como NOVO registro na categoria Estações, copiando a linha.
     A linha original continua no seu Box. */
  function copiarParaEstacoes(id) {
    var l = dados.linhas.filter(function (x) { return x.id === id; })[0];
    if (!l) return;
    $('campo-id').value = '';
    $('campo-numero').value = l.numero;
    $('campo-destino').value = l.destino;
    $('campo-palavras').value = mesclarPalavras(l.palavras, 'estacoes, estacao').slice(0, 200);
    $('campo-obs').value = '';
    preencherSelectBoxes(CAT_ESTACOES);
    $('titulo-form').textContent = 'Nova linha em Estações (cópia da ' + l.numero + ')';
    $('btn-salvar').textContent = 'Salvar em Estações';
    $('btn-cancelar').hidden = false;
    $('form-linha').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('campo-obs').focus();
  }

  function renderListaCadastradas() {
    var lista = ordenar(dados.linhas);
    var area = $('lista-cadastradas');
    area.textContent = '';
    $('contador-cadastradas').textContent = 'Linhas cadastradas (' + lista.length + ')';

    if (!lista.length) {
      area.appendChild(criar('div', 'vazio-msg', 'Nenhuma linha cadastrada ainda.'));
      return;
    }

    var frag = document.createDocumentFragment();
    lista.forEach(function (l) {
      var item = criar('article', 'item-cad');

      var topo = criar('div', 'item-cad-topo');
      topo.appendChild(criar('span', 'item-cad-num', l.numero));
      topo.appendChild(criar('span', 'item-cad-box' + (l.box === CAT_ESTACOES ? ' estacoes' : ''), rotuloBox(l.box)));
      item.appendChild(topo);

      item.appendChild(criar('div', 'item-cad-destino', l.destino));
      if (l.obs) item.appendChild(criarObs('item-cad-obs', l.obs));
      if (l.palavras) item.appendChild(criar('div', 'item-cad-palavras', l.palavras));

      var botoes = criar('div', 'linha-botoes');
      var bEd = criar('button', 'btn btn-secundario', 'Editar');
      bEd.type = 'button';
      bEd.addEventListener('click', function () { editarLinha(l.id); });
      var bEx = criar('button', 'btn btn-perigo', 'Excluir');
      bEx.type = 'button';
      bEx.addEventListener('click', function () { excluirLinha(l.id); });
      botoes.appendChild(bEd);
      if (l.box !== CAT_ESTACOES && !temEstacoes(l)) {
        var bEst = criar('button', 'btn btn-secundario', '＋ Estações');
        bEst.type = 'button';
        bEst.addEventListener('click', function () { copiarParaEstacoes(l.id); });
        botoes.appendChild(bEst);
      }
      botoes.appendChild(bEx);
      item.appendChild(botoes);

      frag.appendChild(item);
    });
    area.appendChild(frag);
  }

  function aoEnviarFormulario(ev) {
    ev.preventDefault();
    var id = $('campo-id').value;
    var numero = $('campo-numero').value.trim();
    var destino = $('campo-destino').value.trim();
    var box = parseInt($('campo-box').value, 10);
    var palavras = $('campo-palavras').value.trim();
    var obs = $('campo-obs').value.trim();

    if (!numero) { mostrarToast('Informe o número da linha.', true); $('campo-numero').focus(); return; }
    if (!destino) { mostrarToast('Informe o destino.', true); $('campo-destino').focus(); return; }
    if (!(box >= 1 && box <= MAX_CATEGORIA)) { mostrarToast('Escolha o Box ou Estações.', true); $('campo-box').focus(); return; }

    if (id) {
      dados.linhas = dados.linhas.map(function (l) {
        return l.id === id ? { id: id, numero: numero, destino: destino, box: box, palavras: palavras, obs: obs } : l;
      });
    } else {
      dados.linhas.push({ id: novoId(), numero: numero, destino: destino, box: box, palavras: palavras, obs: obs });
    }

    if (salvarDados(dados)) {
      limparFormulario();
      renderTudo();
      mostrarToast(id ? 'Linha atualizada.' : 'Linha cadastrada.');
    }
  }

  /* ---------- Exportar / Importar ---------- */
  function exportarJSON() {
    var conteudo = JSON.stringify({
      app: 'brt-consulta',
      versao: 3,
      exportadoEm: new Date().toISOString(),
      linhas: dados.linhas
    }, null, 2);

    var blob = new Blob([conteudo], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var hoje = new Date();
    var nome = 'brt-backup-' + hoje.getFullYear() + '-' +
      doisDigitos(hoje.getMonth() + 1) + '-' + doisDigitos(hoje.getDate()) + '.json';

    var a = document.createElement('a');
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    mostrarToast('Backup exportado.');
  }

  function importarJSON(arquivo) {
    if (!arquivo) return;
    var leitor = new FileReader();
    leitor.onerror = function () { mostrarToast('Não foi possível ler o arquivo.', true); };
    leitor.onload = function () {
      var obj;
      try {
        obj = JSON.parse(String(leitor.result));
      } catch (e) {
        mostrarToast('Arquivo inválido: não é um JSON.', true);
        return;
      }
      var novo = normalizarDados(obj);
      if (!novo) {
        mostrarToast('Arquivo inválido: formato não reconhecido.', true);
        return;
      }
      var aviso = novo.descartadas
        ? ' (' + novo.descartadas + ' ignorada(s) por Box inválido ou dados incompletos)'
        : '';
      if (!confirm('Importar ' + novo.linhas.length + ' linha(s)' + aviso + '? Isso substitui TODOS os dados atuais.')) return;
      dados = { linhas: novo.linhas };
      boxSelecionado = null;
      if (salvarDados(dados)) {
        limparFormulario();
        renderTudo();
        mostrarToast('Backup importado.');
      }
    };
    leitor.readAsText(arquivo);
  }

  /* =========================================================
     Navegação entre telas
     ========================================================= */
  function irPara(idTela) {
    document.querySelectorAll('.tela').forEach(function (t) {
      t.classList.toggle('ativa', t.id === idTela);
    });
    document.querySelectorAll('.nav-btn').forEach(function (b) {
      b.classList.toggle('ativo', b.getAttribute('data-alvo') === idTela);
    });
    window.scrollTo(0, 0);
    if (idTela === 'tela-consulta') renderConsulta();
  }

  /* =========================================================
     Inteligência Artificial (opcional): Google Gemini
     Só roda quando você toca em "Perguntar à IA". Sem chave ou sem
     internet, a busca offline continua funcionando normalmente.
     A chave fica apenas no localStorage deste aparelho (nunca no código
     e nunca no backup).
     ========================================================= */
  var CHAVE_IA = 'brt_gemini_key';
  var MODELO_IA = 'gemini-2.5-flash';
  var URL_IA = 'https://generativelanguage.googleapis.com/v1beta/models/' + MODELO_IA + ':generateContent';

  var PROMPT_SISTEMA =
    'Você é o assistente operacional do Terminal BRT Santa Maria (DF). ' +
    'Você atende motoristas, fiscais e passageiros que precisam saber em qual Box embarcar. ' +
    'Responda SOMENTE com base nos dados JSON fornecidos (avisos operacionais, boxes, linhas, destinos, palavras-chave e observações). ' +
    'Regras: ' +
    '1) Seja ultra-curto e direto: no máximo 4 linhas curtas, sem introdução e sem despedida. ' +
    '2) Sempre destaque em negrito o **Número da Linha** e o **Box** (exemplo: **3315** no **Box 08**). ' +
    '3) Se houver mais de uma opção, liste no máximo 3, da mais indicada para a menos indicada. ' +
    '4) Você NÃO tem horários nem informações em tempo real: se perguntarem por "agora" ou por horário, avise isso em uma frase curta e mostre as linhas que atendem o destino. ' +
    '5) Se os dados não trouxerem a resposta, diga que não encontrou nos dados cadastrados. Nunca invente linhas, Boxes ou destinos. ' +
    '6) Considere sempre "avisos_operacionais": se a pergunta envolver uma estação desativada, avise isso primeiro e indique a alternativa ativa. ' +
    '7) Algumas linhas (ex.: 2301, 2302 e 2303) aparecem duas vezes de propósito: uma no Box numerado de embarque e outra na categoria "Estações", que NÃO é um Box físico e só informa as estações atendidas e se estão ativas ou desativadas. Para dizer onde embarcar, use sempre o Box numerado; use o registro "Estações" apenas para falar das estações. Na categoria "Estações" também há linhas de referência do Terminal BRT Gama (2202 e 2205), que não têm Box neste terminal: informe que são de referência / integração Gama e nunca invente um Box para elas. ' +
    '8) Responda em português do Brasil.';

  /* Avisos operacionais enviados à IA junto com os dados (editar aqui quando mudarem) */
  var AVISOS_OPERACIONAIS = [
    'As estações Santos Dumont e Periquito do corredor BRT Sul estão DESATIVADAS (off) no momento.',
    'Paradas ativas da linha 2302 (Box 01): apenas Park Way, Catetinho, Terminal Asa Sul (Metrô) e paradas do Eixo Sul até a Rodoviária do Plano Piloto.',
    'A linha 2301 (Box 01) é expressa e direta: não para nas estações intermediárias (Park Way, Catetinho ou Eixo Sul).',
    'Estações do corredor BRT Sul: Park Way (ATIVA), Catetinho (ATIVA), Periquito (DESATIVADA / OFF), Santos Dumont (DESATIVADA / OFF).',
    'As linhas 2301 e 2302 (Box 01) e 2303 (Box 02) aparecem duas vezes nos dados de propósito: no Box de embarque e na categoria "Estações" (informação das estações).',
    'A linha 2303 (Box 02, W3 Sul) também para na Estação Park Way (ATIVA). A linha 2307 (Box 05) segue do Terminal BRT Santa Maria ao SIG e até a Rodoviária do Plano Piloto.',
    'As linhas 2202 (Terminal BRT Gama para a Rodoviária do Plano Piloto) e 2205 (Terminal BRT Gama para o Plano Piloto, opera a partir das 15h) são linhas de REFERÊNCIA / integração Gama, registradas na categoria "Estações" e sem Box neste terminal.'
  ];

  var ctrlIA = null;

  function lerChaveIA() {
    try { return (localStorage.getItem(CHAVE_IA) || '').trim(); } catch (e) { return ''; }
  }

  /* Contexto obrigatório: boxes e linhas atualmente salvos */
  function contextoIA() {
    var boxes = [];
    for (var n = 1; n <= TOTAL_BOXES; n++) {
      boxes.push({ box: doisDigitos(n), nome: NOMES_BOX[n] || null });
    }
    boxes.push({ box: 'Estações', nome: 'Categoria (NÃO é Box físico): informa as estações do corredor BRT Sul atendidas pela linha e se estão ativas ou desativadas' });
    var linhas = ordenar(dados.linhas).map(function (l) {
      return {
        linha: l.numero,
        box: codigoBox(l.box),
        destino: l.destino,
        palavras_chave: l.palavras,
        observacao: l.obs || ''
      };
    });
    return JSON.stringify({ avisos_operacionais: AVISOS_OPERACIONAIS, boxes: boxes, linhas: linhas });
  }

  function textoDaResposta(corpo) {
    try {
      return corpo.candidates[0].content.parts
        .map(function (p) { return p.text || ''; }).join('').trim();
    } catch (e) { return ''; }
  }

  /* Mostra **negrito** sem usar innerHTML */
  function preencherFormatado(el, texto) {
    texto.split(/\n+/).forEach(function (linha) {
      linha = linha.trim().replace(/^[*-]\s+/, '• ');
      if (!linha) return;
      var p = criar('p', 'ia-linha');
      linha.split(/(\*\*[^*]+\*\*)/).forEach(function (parte) {
        if (/^\*\*[^*]+\*\*$/.test(parte)) {
          p.appendChild(criar('strong', null, parte.slice(2, -2)));
        } else if (parte) {
          p.appendChild(document.createTextNode(parte.replace(/\*/g, '')));
        }
      });
      el.appendChild(p);
    });
  }

  function fecharCardIA() {
    if (ctrlIA) { ctrlIA.abort(); ctrlIA = null; }
    $('card-ia').hidden = true;
  }

  /* estado: 'carregando' | 'resposta' | 'aviso' | 'erro' */
  function mostrarCardIA(estado, texto, opcoes) {
    opcoes = opcoes || {};
    var c = $('card-ia');
    c.textContent = '';
    c.className = 'card-ia ' + estado;
    c.hidden = false;

    var topo = criar('div', 'ia-topo');
    topo.appendChild(criar('span', 'ia-titulo',
      estado === 'resposta' ? '✨ RESPOSTA DA IA' : (estado === 'carregando' ? '✨ IA' : '⚠ AVISO')));
    var fechar = criar('button', 'btn-x-ia', '✕');
    fechar.type = 'button';
    fechar.setAttribute('aria-label', 'Fechar resposta da IA');
    fechar.addEventListener('click', fecharCardIA);
    topo.appendChild(fechar);
    c.appendChild(topo);

    if (opcoes.pergunta) c.appendChild(criar('div', 'ia-pergunta', 'Pergunta: ' + opcoes.pergunta));

    var corpo = criar('div', 'ia-corpo');
    if (estado === 'carregando') {
      var sp = criar('span', 'ia-spinner');
      sp.setAttribute('aria-hidden', 'true');
      corpo.appendChild(sp);
      corpo.appendChild(criar('span', 'ia-linha', 'Consultando IA...'));
    } else if (estado === 'resposta') {
      preencherFormatado(corpo, texto);
    } else {
      corpo.appendChild(criar('p', 'ia-linha', texto));
    }
    c.appendChild(corpo);

    if (opcoes.config) {
      var b = criar('button', 'btn btn-secundario', 'Abrir Configurações');
      b.type = 'button';
      b.addEventListener('click', function () {
        irPara('tela-gerenciar');
        $('cartao-ia').scrollIntoView({ block: 'start' });
        $('campo-chave-ia').focus();
      });
      c.appendChild(b);
    }
  }

  function mensagemErroHttp(status, corpo) {
    if (status === 400 || status === 401 || status === 403) {
      return 'A IA recusou a chave (código ' + status + '). Confira a chave em Gerenciar. A busca offline continua disponível.';
    }
    if (status === 429) {
      return 'Limite gratuito da IA atingido por agora. Tente de novo em instantes. A busca offline continua disponível.';
    }
    return 'A IA está indisponível no momento (código ' + status + '). Apenas a busca offline está disponível.';
  }

  function perguntarIA() {
    var pergunta = termoBusca.trim();
    if (!pergunta) {
      mostrarToast('Digite sua dúvida na barra de busca.', true);
      $('busca').focus();
      return;
    }
    window.scrollTo(0, 0);

    var chave = lerChaveIA();
    if (!chave) {
      mostrarCardIA('aviso',
        'A chave do Google Gemini ainda não foi cadastrada. Por enquanto, apenas a busca offline está disponível.',
        { config: true });
      return;
    }
    if (navigator.onLine === false) {
      mostrarCardIA('aviso', 'Sem internet no momento. Apenas a busca offline está disponível.');
      return;
    }

    if (ctrlIA) ctrlIA.abort();
    var ctrl = new AbortController();
    ctrlIA = ctrl;
    var estourou = false;
    var tempo = setTimeout(function () { estourou = true; ctrl.abort(); }, 25000);
    mostrarCardIA('carregando', '', { pergunta: pergunta });

    fetch(URL_IA, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
      signal: ctrl.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: PROMPT_SISTEMA }] },
        contents: [{
          role: 'user',
          parts: [{ text: 'DADOS DO TERMINAL (JSON):\n' + contextoIA() + '\n\nPERGUNTA:\n' + pergunta }]
        }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 500, thinkingConfig: { thinkingBudget: 0 } }
      })
    })
      .then(function (resp) {
        return resp.json().catch(function () { return null; }).then(function (corpo) {
          return { ok: resp.ok, status: resp.status, corpo: corpo };
        });
      })
      .then(function (r) {
        if (ctrlIA !== ctrl) return;
        if (!r.ok) { mostrarCardIA('erro', mensagemErroHttp(r.status, r.corpo), { pergunta: pergunta }); return; }
        var texto = textoDaResposta(r.corpo);
        if (!texto) {
          mostrarCardIA('aviso', 'A IA não devolveu resposta para essa pergunta. Tente reformular ou use a busca offline.', { pergunta: pergunta });
          return;
        }
        mostrarCardIA('resposta', texto, { pergunta: pergunta });
      })
      .catch(function () {
        if (ctrlIA !== ctrl) return;   // cancelada por nova pergunta ou fechada
        mostrarCardIA('aviso', estourou
          ? 'A IA demorou demais para responder. Apenas a busca offline está disponível no momento.'
          : 'Não consegui falar com a IA agora (sem internet ou conexão bloqueada). Apenas a busca offline está disponível.',
          { pergunta: pergunta });
      })
      .then(function () {
        clearTimeout(tempo);
        if (ctrlIA === ctrl) ctrlIA = null;
      });
  }

  function renderStatusChaveIA() {
    var k = lerChaveIA();
    $('status-chave-ia').textContent = k
      ? 'Chave salva neste aparelho (termina em ' + k.slice(-4) + ').'
      : 'Nenhuma chave salva.';
    $('btn-remover-chave').hidden = !k;
  }

  function salvarChaveIA() {
    var v = $('campo-chave-ia').value.trim();
    if (!v) { mostrarToast('Cole a chave da API primeiro.', true); $('campo-chave-ia').focus(); return; }
    if (/\s/.test(v)) { mostrarToast('A chave não pode ter espaços.', true); return; }
    try {
      localStorage.setItem(CHAVE_IA, v);
    } catch (e) {
      mostrarToast('Não foi possível salvar a chave.', true);
      return;
    }
    $('campo-chave-ia').value = '';
    renderStatusChaveIA();
    mostrarToast('Chave salva.');
  }

  function removerChaveIA() {
    if (!confirm('Remover a chave do Google Gemini deste aparelho?')) return;
    try { localStorage.removeItem(CHAVE_IA); } catch (e) { /* ignora */ }
    renderStatusChaveIA();
    mostrarToast('Chave removida.');
  }

  function iniciarIA() {
    $('btn-ia').addEventListener('click', perguntarIA);
    $('btn-salvar-chave').addEventListener('click', salvarChaveIA);
    $('btn-remover-chave').addEventListener('click', removerChaveIA);
    renderStatusChaveIA();
  }

  /* =========================================================
     Inicialização
     ========================================================= */
  function renderTudo() {
    renderConsulta();
    renderListaCadastradas();
  }

  function iniciar() {
    // Busca instantânea
    $('busca').addEventListener('input', function (e) {
      termoBusca = e.target.value;
      renderFiltroAtivo();
      renderResultados();
    });

    $('btn-limpar-busca').addEventListener('click', function () {
      termoBusca = '';
      $('busca').value = '';
      renderFiltroAtivo();
      renderResultados();
      $('busca').focus();
    });

    $('btn-limpar-box').addEventListener('click', function () {
      boxSelecionado = null;
      renderConsulta();
    });

    // Navegação
    document.querySelectorAll('.nav-btn').forEach(function (b) {
      b.addEventListener('click', function () { irPara(b.getAttribute('data-alvo')); });
    });

    // Formulário
    $('form-linha').addEventListener('submit', aoEnviarFormulario);
    $('btn-cancelar').addEventListener('click', limparFormulario);

    // Backup
    $('btn-exportar').addEventListener('click', exportarJSON);
    $('btn-importar').addEventListener('click', function () { $('arquivo-importar').click(); });
    $('arquivo-importar').addEventListener('change', function (e) {
      importarJSON(e.target.files[0]);
      e.target.value = '';
    });

    iniciarIA();
    limparFormulario();
    renderTudo();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }

  /* =========================================================
     Service Worker (offline)
     ========================================================= */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () { /* silencioso */ });
    });
  }
})();
