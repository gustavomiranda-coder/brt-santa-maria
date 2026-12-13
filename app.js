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

  /* Texto do aviso antigo de estações desativadas. Usado só para limpar dados já salvos no aparelho. */
  var AVISO_ESTACOES_ANTIGO = 'Atenção: Estações Santos Dumont e Periquito estão desativadas (off) no momento.';

  /* Base inicial real. Formato: [box, linha, destino, palavras-chave, observação (opcional), local no Maps (opcional)] */
  var BASE_INICIAL = [
    // Box 01 - Tronco Expressas e Paradoras (Plano Piloto)
    [1, '2301 (TR25)', 'Terminal BRT Santa Maria para Rodoviária do Plano Piloto (Expressa direta, sem paradas intermediárias)', 'tr25, rodoviaria, plano piloto, expressa, eixo, direta, sem paradas', 'Direta: não para nas estações intermediárias (Park Way, Catetinho ou Eixo Sul).'],
    [1, '2302 (TR26)', 'Terminal BRT Santa Maria para Rodoviária do Plano Piloto (Paradora: Estação Santos Dumont, Estação Park Way, Estação Periquito, Estação Catetinho, Terminal Asa Sul e Eixo Sul)', 'tr26, rodoviaria, plano piloto, paradora, eixo sul, estacao santos dumont, estacao park way, estacao periquito, estacao catetinho, terminal asa sul, metro, hospital, hospital de base, hbdf', 'Opera no eixo entre Santa Maria e Plano Piloto, com parada que atende as imediações do Hospital de Base'],

    // Estações (categoria do corredor BRT Sul). Duplicidade proposital: a mesma linha também está no Box de embarque.
    [9, '2302 (TR26)', 'Corredor BRT Sul: paradora 2302 (segue pelo Terminal Asa Sul e Eixo Sul até a Rodoviária do Plano Piloto)', 'estacoes, estacao, corredor, estacao santos dumont, estacao park way, estacao periquito, estacao catetinho, terminal asa sul, eixo sul, paradora', '• Estação Santos Dumont\n• Estação Park Way\n• Estação Periquito\n• Estação Catetinho\n• Terminal Asa Sul\n• Paradas do Eixo Sul'],
    [9, '2301 (TR25)', 'Corredor BRT Sul: expressa 2301 (direta até a Rodoviária do Plano Piloto)', 'estacoes, estacao, corredor, expressa, direta, tr25', 'Linha Expressa: não para nas estações intermediárias.'],
    [9, '2303', 'Corredor BRT Sul: 2303 para a W3 Sul (com parada na Estação Park Way)', 'estacoes, estacao, corredor, estacao park way, w3 sul', 'Atende a Estação Park Way.', 'Estação Park Way'],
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

    // Box 06 - Taguatinga e W3 Expresso
    [6, '0.255', 'Terminal BRT Santa Maria para Taguatinga (Samdu / Comercial)', 'taguatinga, samdu, comercial'],
    [6, 'W3 Expresso', 'Terminal BRT Santa Maria para o Plano Piloto (W3 Expresso)', 'w3, expresso, w3 expresso, plano piloto, 15h, a partir das 15h', 'A partir das 15h'],

    // Box 07 - Circulares Santa Maria (Quadras 300/400, Porto Rico e Expansão)
    [7, '3301', 'Terminal Santa Maria Sul para Porto Rico / Av. Santa Maria para BRT Santa Maria', 'santa maria sul, porto rico, av santa maria'],
    [7, '3310', 'Garagem Pioneira / Porto Rico / Av. Santa Maria (QDs 300/400) para BRT Santa Maria', 'garagem pioneira, porto rico, av santa maria, 300, 400'],
    [7, '3313', 'Garagem Pioneira / DVO / Expansão para BRT Santa Maria', 'garagem pioneira, dvo, expansao'],
    [7, '3318', 'BRT Santa Maria para Expansão / Centro Olímpico', 'expansao, centro olimpico'],

    // Box 08 - Polo JK, DF-290, Total Ville e Condomínios
    [8, '3300', 'BRT Santa Maria para BR-040 / Polo JK', 'br-040, polo jk'],
    [8, '3303', 'BRT Santa Maria para Vila DVO para Av. Santa Maria', 'vila dvo, av santa maria'],
    [8, '3304', 'BRT Santa Maria para Residencial Santos Dumont (Comercial QR 216/316)', 'residencial santos dumont, comercial, qr 216, qr 316'],
    [8, '3305', 'BRT Santa Maria / Polo JK / DF-290 / Ultrabox (Balão do Novo Gama)', 'polo jk, df-290, ultrabox, supermercado, balao do novo gama, novo gama', '', 'Balão do Novo Gama'],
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
      if (!p || vistos[semAcento(p)]) return;
      if (lista.concat([p]).join(', ').length > 200) return;   // nunca corta uma palavra-chave no meio
      vistos[semAcento(p)] = true;
      lista.push(p);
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
        d.linhas.push({ id: novoId(), box: r[0], numero: r[1], destino: r[2], palavras: r[3], obs: r[4], mapa: r[5] || '' });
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
        d.linhas.push({ id: novoId(), box: r[0], numero: r[1], destino: r[2], palavras: r[3], obs: r[4] || '', mapa: r[5] || '' });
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

  /* Migração: remove avisos e marcações de ATIVA / DESATIVADA / OFF das estações.
     Só substitui textos que ainda estão idênticos ao que o app tinha; o que você editou é mantido
     (apenas o aviso antigo e as palavras de status são retirados). */
  var FLAG_SEM_STATUS = 'brt_migr_sem_status_v4';
  var OBS_2302_ANTIGA_ESTACOES = '✅ Estação Park Way (ATIVA)\n✅ Estação Catetinho (ATIVA)\n⛔ Estação Periquito (DESATIVADA / OFF)\n⛔ Estação Santos Dumont (DESATIVADA / OFF)';
  var SEM_STATUS_ANTIGO = {
    '2302|1': {
      destino: 'Terminal BRT Santa Maria para Rodoviária do Plano Piloto (Paradora: Park Way, Catetinho, Terminal Asa Sul e Eixo Sul)',
      palavras: 'tr26, rodoviaria, plano piloto, paradora, eixo sul, park way, estacao park way, catetinho, estacao catetinho, terminal asa sul, asa sul, metro, hospital, hospital de base, hbdf',
      obs: AVISO_ESTACOES_ANTIGO + ' Opera no eixo entre Santa Maria e Plano Piloto, com parada que atende as imediações do Hospital de Base'
    },
    '2302|9': {
      palavras: 'estacoes, estacao, corredor, park way, estacao park way, catetinho, estacao catetinho, periquito, estacao periquito, santos dumont, estacao santos dumont, ativa, desativada, off',
      obs: OBS_2302_ANTIGA_ESTACOES
    },
    '2301|9': {
      palavras: 'estacoes, estacao, corredor, expressa, direta, tr25, park way, catetinho, periquito, santos dumont',
      obs: 'Linha Expressa: passa direto pelas estações (não para em Park Way nem Catetinho; Periquito e Santos Dumont estão OFF).'
    },
    '2303|9': {
      palavras: 'estacoes, estacao, corredor, estacao park way, park way, w3 sul, ativa',
      obs: '✅ Estação Park Way (ATIVA)\nEmbarque no terminal: Box 02 (W3 Sul)'
    }
  };

  function limparStatus(palavras) {
    var status = ['ativa', 'desativada', 'off', 'estacao desativada'];
    return String(palavras || '').split(',').map(function (p) { return p.trim(); })
      .filter(function (p) { return p && status.indexOf(semAcento(p)) === -1; }).join(', ');
  }

  function migrarSemStatus(d) {
    var mudou = false;
    BASE_INICIAL.forEach(function (r) {
      var base = numeroBase(r[1]);
      var ant = SEM_STATUS_ANTIGO[base + '|' + r[0]];
      if (!ant) return;
      d.linhas.forEach(function (l) {
        if (numeroBase(l.numero) !== base || l.box !== r[0]) return;
        if (ant.destino && l.destino === ant.destino) { l.destino = r[2]; mudou = true; }
        var pal = (l.palavras === ant.palavras) ? r[3] : mesclarPalavras(limparStatus(l.palavras), r[3]);
        if (pal !== l.palavras) { l.palavras = pal; mudou = true; }
        var obs = l.obs || '';
        if (obs === ant.obs) {
          obs = r[4] || '';
        } else if (obs.indexOf(AVISO_ESTACOES_ANTIGO) !== -1) {
          obs = obs.replace(AVISO_ESTACOES_ANTIGO, '').replace(/\s+/g, ' ').trim();
        }
        if (obs !== (l.obs || '')) { l.obs = obs; mudou = true; }
      });
    });
    return mudou;
  }

  /* Migração: acrescenta o W3 Expresso (Box 06) aos dados já salvos, uma única vez.
     Se você apagar ou editar essa linha depois, ela não é recriada nem alterada. */
  var FLAG_W3_EXPRESSO = 'brt_migr_w3_expresso_v1';
  function migrarW3Expresso(d) {
    var mudou = false;
    BASE_INICIAL.forEach(function (r) {
      if (r[0] !== 6 || semAcento(r[1]) !== 'w3 expresso') return;
      var existe = d.linhas.some(function (l) { return semAcento(l.numero) === 'w3 expresso'; });
      if (!existe) {
        d.linhas.push({ id: novoId(), box: r[0], numero: r[1], destino: r[2], palavras: r[3], obs: r[4] || '', mapa: r[5] || '' });
        mudou = true;
      }
    });
    return mudou;
  }

  /* Migração: aplica o "Local no Mapa" definido na base inicial às linhas salvas que ainda não têm um. */
  var FLAG_MAPA = 'brt_migr_mapa_v1';
  function migrarMapa(d) {
    var mudou = false;
    BASE_INICIAL.forEach(function (r) {
      if (!r[5]) return;
      d.linhas.forEach(function (l) {
        if (l.box === r[0] && semAcento(l.numero) === semAcento(r[1]) && !l.mapa) { l.mapa = r[5]; mudou = true; }
      });
    });
    return mudou;
  }

  function dadosIniciais() {
    return {
      linhas: BASE_INICIAL.map(function (r) {
        return { id: novoId(), box: r[0], numero: r[1], destino: r[2], palavras: r[3], obs: r[4] || '', mapa: r[5] || '' };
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
          // Migração: remove os avisos/etiquetas de estação ativa ou desativada
          if (!localStorage.getItem(FLAG_SEM_STATUS)) {
            if (migrarSemStatus(d)) migrou = true;
            localStorage.setItem(FLAG_SEM_STATUS, '1');
          }
          // Migração: W3 Expresso no Box 06
          if (!localStorage.getItem(FLAG_W3_EXPRESSO)) {
            if (migrarW3Expresso(d)) migrou = true;
            localStorage.setItem(FLAG_W3_EXPRESSO, '1');
          }
          // Migração: "Local no Mapa" das linhas que precisam de um ponto específico
          if (!localStorage.getItem(FLAG_MAPA)) {
            if (migrarMapa(d)) migrou = true;
            localStorage.setItem(FLAG_MAPA, '1');
          }
          if (migrou) salvarDados(d);
          return d;
        }
      }
    } catch (e) { /* segue para a base inicial */ }
    var inicial = dadosIniciais();
    try { localStorage.setItem(FLAG_HOSPITAIS, '1'); localStorage.setItem(FLAG_ESTACOES, '1'); localStorage.setItem(FLAG_CAT_ESTACOES, '1'); localStorage.setItem(FLAG_OPERACIONAL, '1'); localStorage.setItem(FLAG_SEM_STATUS, '1'); localStorage.setItem(FLAG_W3_EXPRESSO, '1'); localStorage.setItem(FLAG_MAPA, '1'); } catch (e) { /* ignora */ }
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
        obs: String(it.obs == null ? '' : it.obs).trim().slice(0, 300),
        mapa: String(it.mapa == null ? '' : it.mapa).trim().slice(0, 80)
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

  /* Observação em várias linhas (uma por linha) */
  function criarObs(classe, texto) {
    var caixa = criar('div', classe);
    String(texto).split('\n').forEach(function (linha) {
      linha = linha.trim();
      if (!linha) return;
      caixa.appendChild(criar('div', 'obs-linha', linha));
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

  /* =========================================================
     Google Maps por link universal (sem chave de API).
     Abre direções em transporte público até o destino final da linha, ou até o
     "Local no Mapa" cadastrado. O restante do app continua 100% offline.
     ========================================================= */
  var URL_MAPS = 'https://www.google.com/maps/dir/?api=1&destination=';

  function destinoParaMapa(l) {
    if (l.mapa) return l.mapa;
    var t = String(l.destino || '');
    var iPara = t.lastIndexOf(' para ');
    var iAte = t.lastIndexOf(' até ');
    var i = Math.max(iPara, iAte);
    if (i >= 0) t = t.slice(i + (i === iAte ? 5 : 6));          // fica só com o que vem depois do último "para" / "até"
    t = t.replace(/\([^)]*\)/g, ' ').replace(/[()]/g, ' ');       // tira observações entre parênteses
    t = t.replace(/^\s*(a|o|as|os)\s+/i, '');                     // artigo inicial ("a Rodoviária" -> "Rodoviária")
    t = t.split(/\s*\/\s*/)[0];                                   // várias paradas: usa a primeira
    t = t.replace(/\s+/g, ' ').trim();
    if (/^BRT\s/i.test(t)) t = 'Terminal ' + t;                   // "BRT Santa Maria" -> "Terminal BRT Santa Maria"
    return t || String(l.destino || '').trim();
  }

  function urlMaps(l) {
    return URL_MAPS + encodeURIComponent(destinoParaMapa(l) + ' DF').replace(/%20/g, '+') + '&travelmode=transit';
  }

  function criarBotaoMaps(l) {
    var alvo = destinoParaMapa(l);
    var a = criar('a', 'btn-maps', 'Ver no Mapa');
    a.href = urlMaps(l);
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.title = 'Mapa: transporte público até ' + alvo;
    a.setAttribute('aria-label', 'Ver no mapa (Google Maps), transporte público até ' + alvo);
    a.addEventListener('click', function (ev) {
      if (navigator.onLine === false) {
        ev.preventDefault();
        mostrarToast('Sem internet: o Google Maps precisa de conexão.', true);
      }
    });
    return a;
  }

  function encontrarGuias() {
    var q = normalizar(termoBusca);
    if (!q) return [];
    return GUIAS.filter(function (g) {
      return g.gatilhos.some(function (t) { return q.indexOf(t) !== -1; });
    });
  }

  function criarCardGuia(g) {
    var card = criar('article', 'guia');
    card.appendChild(criar('h3', 'guia-titulo', g.titulo));
    card.appendChild(criar('p', 'guia-resumo', g.resumo));
    var ul = criar('ul', 'guia-lista');
    g.topicos.forEach(function (t) {
      var li = criar('li', 'guia-item');
      li.appendChild(criar('span', 'guia-linha', t[0]));
      li.appendChild(criar('span', 'guia-papel', t[1]));
      dados.linhas.filter(function (l) { return numeroBase(l.numero) === t[0]; }).forEach(function (l) {
        if (l.box === CAT_ESTACOES) return;   // só o Box de embarque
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
      info.appendChild(criarBotaoMaps(l));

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
    $('campo-mapa').value = '';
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
    $('campo-mapa').value = l.mapa || '';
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
    $('campo-mapa').value = l.mapa || '';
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
    var mapa = $('campo-mapa').value.trim();

    if (!numero) { mostrarToast('Informe o número da linha.', true); $('campo-numero').focus(); return; }
    if (!destino) { mostrarToast('Informe o destino.', true); $('campo-destino').focus(); return; }
    if (!(box >= 1 && box <= MAX_CATEGORIA)) { mostrarToast('Escolha o Box ou Estações.', true); $('campo-box').focus(); return; }

    if (id) {
      dados.linhas = dados.linhas.map(function (l) {
        return l.id === id ? { id: id, numero: numero, destino: destino, box: box, palavras: palavras, obs: obs, mapa: mapa } : l;
      });
    } else {
      dados.linhas.push({ id: novoId(), numero: numero, destino: destino, box: box, palavras: palavras, obs: obs, mapa: mapa });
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
    if (idTela === 'tela-notas') renderNotas();
    if (idTela === 'tela-chat') renderChat();
  }

  /* =========================================================
     Inteligência Artificial (opcional): Google Gemini
     Só roda quando você toca em "Perguntar à IA". Sem chave ou sem
     internet, a busca offline continua funcionando normalmente.
     A chave fica apenas no localStorage deste aparelho (nunca no código
     e nunca no backup).
     ========================================================= */
  var CHAVE_IA = 'brt_gemini_key';
  /* Modelo principal: gemini-flash-latest. Só se ele responder 404 nesta conta, tenta os próximos antes de mostrar erro. */
  var MODELOS_IA = ['gemini-flash-latest', 'gemini-2.5-flash', 'gemini-2.0-flash'];
  var modeloIAOk = null;   // último modelo que respondeu (nas próximas perguntas começa por ele)

  /* A chave NÃO vai na URL: segue no cabeçalho X-goog-api-key */
  function urlIA(modelo) {
    return 'https://generativelanguage.googleapis.com/v1beta/models/' + modelo + ':generateContent';
  }

  /* Remove a chave de qualquer texto de diagnóstico (a URL da chamada leva ?key=...) */
  function semChave(txt, chave) {
    var t = String(txt == null ? '' : txt);
    if (chave) t = t.split(chave).join('***');
    return t.replace(/key=[^&\s"']+/g, 'key=***');
  }

  /* Resumo técnico de uma falha (rede, bloqueio, tempo esgotado ou erro inesperado no app) */
  function descreverErroRede(err, chave) {
    var nome = (err && err.name) || 'Erro';
    var msg = semChave((err && err.message) || err || '', chave).slice(0, 120);
    var tipo = nome === 'AbortError'
      ? 'tempo esgotado ou cancelado'
      : (/failed to fetch|load failed|networkerror|network request failed|refused|blocked/i.test(msg)
          ? 'falha de rede ou bloqueio (internet, CORS, extensão ou rede do aparelho)'
          : 'erro inesperado no app');
    return tipo + ' [' + nome + ': ' + msg + ']';
  }

  /* Chama o Gemini. base = { systemInstruction, contents, generationConfig }.
     thinkingConfig só vai para o gemini-2.5 (nos outros modelos ele é omitido para a API não recusar). */
  function chamarGemini(chave, base, signal) {
    var ordem = modeloIAOk
      ? [modeloIAOk].concat(MODELOS_IA.filter(function (m) { return m !== modeloIAOk; }))
      : MODELOS_IA.slice();

    function tentar(i) {
      var modelo = ordem[i];
      var gc = {};
      Object.keys(base.generationConfig).forEach(function (k) { gc[k] = base.generationConfig[k]; });
      if (/^gemini-2\.5/.test(modelo)) {
        gc.thinkingConfig = { thinkingBudget: 0 };
      } else {
        gc.maxOutputTokens = 1500;   // o alias "latest" pode "pensar" antes de responder; sem margem a resposta viria vazia
      }
      return fetch(urlIA(modelo), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-goog-api-key': chave.trim()
        },
        signal: signal,
        body: JSON.stringify({ systemInstruction: base.systemInstruction, contents: base.contents, generationConfig: gc })
      }).then(function (resp) {
        return resp.json().catch(function () { return null; }).then(function (corpo) {
          if (resp.ok) modeloIAOk = modelo;
          else console.warn('[Gemini] HTTP ' + resp.status + ' no modelo ' + modelo + ': ' +
            semChave((corpo && corpo.error && corpo.error.message) || 'sem detalhe', chave));
          if (resp.status === 404 && i + 1 < ordem.length) return tentar(i + 1);   // modelo indisponível: tenta o próximo
          return { ok: resp.ok, status: resp.status, corpo: corpo, modelo: modelo };
        });
      });
    }
    return tentar(0);
  }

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
    '6) Considere sempre "avisos_operacionais" ao responder. ' +
    '7) Algumas linhas (ex.: 2301, 2302 e 2303) aparecem duas vezes de propósito: uma no Box numerado de embarque e outra na categoria "Estações", que NÃO é um Box físico e só informa as estações atendidas. Para dizer onde embarcar, use sempre o Box numerado; use o registro "Estações" apenas para falar das estações. Na categoria "Estações" também há linhas de referência do Terminal BRT Gama (2202 e 2205), que não têm Box neste terminal: informe que são de referência / integração Gama e nunca invente um Box para elas. ' +
    '8) Responda em português do Brasil.';

  /* Avisos operacionais enviados à IA junto com os dados (editar aqui quando mudarem) */
  var AVISOS_OPERACIONAIS = [
    'A linha 2302 (Box 01, paradora) atende: Estação Santos Dumont, Estação Park Way, Estação Periquito, Estação Catetinho, Terminal Asa Sul e paradas do Eixo Sul até a Rodoviária do Plano Piloto.',
    'A linha 2301 (Box 01) é expressa e direta: não para nas estações intermediárias.',
    'As linhas 2301 e 2302 (Box 01) e 2303 (Box 02) aparecem duas vezes nos dados de propósito: no Box de embarque e na categoria "Estações" (informação das estações).',
    'A linha 2303 (Box 02, W3 Sul) também para na Estação Park Way. A linha 2307 (Box 05) segue do Terminal BRT Santa Maria ao SIG e até a Rodoviária do Plano Piloto.',
    'As linhas 2202 (Terminal BRT Gama para a Rodoviária do Plano Piloto) e 2205 (Terminal BRT Gama para o Plano Piloto, opera a partir das 15h) são linhas de REFERÊNCIA / integração Gama, registradas na categoria "Estações" e sem Box neste terminal.'
  ];

  var ctrlIA = null;

  /* Chave colada no celular costuma vir com espaço, quebra de linha ou aspas: tudo isso é removido */
  function limparChave(v) {
    return String(v || '').trim().replace(/^["'“”‘’<]+|["'“”‘’>]+$/g, '').replace(/[^\x21-\x7E]/g, '');
  }

  function lerChaveIA() {
    try { return limparChave(localStorage.getItem(CHAVE_IA)); } catch (e) { return ''; }
  }

  /* Contexto obrigatório: boxes e linhas atualmente salvos */
  function contextoIA() {
    var boxes = [];
    for (var n = 1; n <= TOTAL_BOXES; n++) {
      boxes.push({ box: doisDigitos(n), nome: NOMES_BOX[n] || null });
    }
    boxes.push({ box: 'Estações', nome: 'Categoria (NÃO é Box físico): informa as estações do corredor BRT Sul atendidas pela linha' });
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

  function detalheErroIA(corpo) {
    try {
      var m = corpo && corpo.error && corpo.error.message;
      return m ? ' Detalhe: ' + String(m).slice(0, 140) : '';
    } catch (e) { return ''; }
  }

  function mensagemErroHttp(status, corpo) {
    var det = detalheErroIA(corpo);
    if (status === 404) {
      return 'A IA não encontrou o modelo para esta chave (código 404). Já tentei: ' + MODELOS_IA.join(', ') + '. Confira a chave em Gerenciar ou tente mais tarde. A busca offline continua disponível.' + det;
    }
    if (status === 400 || status === 401 || status === 403) {
      return 'A IA recusou a chave (código ' + status + '). Confira a chave em Gerenciar. A busca offline continua disponível.' + det;
    }
    if (status === 429) {
      return 'Limite gratuito da IA atingido por agora. Tente de novo em instantes. A busca offline continua disponível.';
    }
    return 'A IA está indisponível no momento (código ' + status + '). Apenas a busca offline está disponível.' + det;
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

    chamarGemini(chave, {
      systemInstruction: { parts: [{ text: PROMPT_SISTEMA }] },
      contents: [{
        role: 'user',
        parts: [{ text: 'DADOS DO TERMINAL (JSON):\n' + contextoIA() + '\n\nPERGUNTA:\n' + pergunta }]
      }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 500 }
    }, ctrl.signal)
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
      .catch(function (err) {
        if (ctrlIA !== ctrl) return;   // cancelada por nova pergunta ou fechada
        var det = descreverErroRede(err, chave);
        console.error('[Gemini] falha: ' + det);
        mostrarCardIA('aviso', (estourou
          ? 'A IA demorou demais para responder. Apenas a busca offline está disponível no momento.'
          : 'Não consegui falar com a IA agora (sem internet ou conexão bloqueada). Apenas a busca offline está disponível.') +
          ' Detalhe técnico: ' + det,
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
    var v = limparChave($('campo-chave-ia').value);
    if (!v) { mostrarToast('Cole a chave da API primeiro.', true); $('campo-chave-ia').focus(); return; }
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
     Bloco de Notas (100% offline)
     Chaves próprias no localStorage, separadas da base de linhas:
       piupiu_notas           -> lista de notas
       piupiu_notas_rascunho  -> texto digitado e ainda não salvo
     ========================================================= */
  var CHAVE_NOTAS = 'piupiu_notas';
  var CHAVE_RASCUNHO_NOTA = 'piupiu_notas_rascunho';
  var CHAVE_LIXEIRA = 'piupiu_notas_lixeira';
  var notas = [];       // notas ativas
  var lixeira = [];     // notas excluídas (ficam na Lixeira até restaurar ou apagar de vez)

  function carregarListaNotas(chave) {
    try {
      var bruto = localStorage.getItem(chave);
      var lista = bruto ? JSON.parse(bruto) : [];
      if (!Array.isArray(lista)) return [];
      var usados = {};
      return lista.filter(function (n) {
        return n && typeof n === 'object' && String(n.texto == null ? '' : n.texto).trim();
      }).map(function (n) {
        var criada = Number(n.criadaEm) || Date.now();
        var id = String(n.id || '');
        if (!id || usados[id]) id = novoId();
        usados[id] = true;
        var obj = {
          id: id,
          titulo: String(n.titulo == null ? '' : n.titulo).slice(0, 60),
          texto: String(n.texto).slice(0, 2000),
          criadaEm: criada,
          editadaEm: Number(n.editadaEm) || criada
        };
        if (chave === CHAVE_LIXEIRA) obj.excluidaEm = Number(n.excluidaEm) || Date.now();
        return obj;
      });
    } catch (e) { return []; }
  }

  function gravarLista(chave, lista) {
    try {
      localStorage.setItem(chave, JSON.stringify(lista));
      return true;
    } catch (e) {
      mostrarToast('Não foi possível salvar no aparelho.', true);
      return false;
    }
  }
  function salvarNotas() { return gravarLista(CHAVE_NOTAS, notas); }
  function salvarLixeira() { return gravarLista(CHAVE_LIXEIRA, lixeira); }

  /* 05/12/2026 14:32 */
  function dataHora(ms) {
    var d = new Date(ms);
    return doisDigitos(d.getDate()) + '/' + doisDigitos(d.getMonth() + 1) + '/' + d.getFullYear() +
      ' ' + doisDigitos(d.getHours()) + ':' + doisDigitos(d.getMinutes());
  }

  /* Rascunho: o que foi digitado e ainda não salvo não se perde ao fechar o app */
  function lerRascunhoNota() {
    try {
      var r = JSON.parse(localStorage.getItem(CHAVE_RASCUNHO_NOTA) || 'null');
      if (r && typeof r === 'object') return { titulo: String(r.titulo || ''), texto: String(r.texto || '') };
    } catch (e) { /* ignora */ }
    return { titulo: '', texto: '' };
  }

  function guardarRascunhoNota() {
    if ($('campo-nota-id').value) return;   // editando uma nota existente: não mexe no rascunho
    var t = $('campo-nota-titulo').value;
    var x = $('campo-nota-texto').value;
    try {
      if (t.trim() || x.trim()) localStorage.setItem(CHAVE_RASCUNHO_NOTA, JSON.stringify({ titulo: t, texto: x }));
      else localStorage.removeItem(CHAVE_RASCUNHO_NOTA);
    } catch (e) { /* ignora */ }
  }

  function limparFormularioNota() {
    var r = lerRascunhoNota();
    $('campo-nota-id').value = '';
    $('campo-nota-titulo').value = r.titulo;
    $('campo-nota-texto').value = r.texto;
    $('titulo-form-nota').textContent = 'Nova nota';
    $('btn-salvar-nota').textContent = 'Salvar nota';
    $('btn-cancelar-nota').hidden = true;
  }

  function aoEnviarNota(ev) {
    ev.preventDefault();
    var id = $('campo-nota-id').value;
    var titulo = $('campo-nota-titulo').value.trim();
    var texto = $('campo-nota-texto').value.trim();
    if (!texto) {
      mostrarToast('Escreva a anotação antes de salvar.', true);
      $('campo-nota-texto').focus();
      return;
    }
    var agora = Date.now();
    if (id) {
      notas.forEach(function (n) {
        if (n.id === id && (n.titulo !== titulo || n.texto !== texto)) {
          n.titulo = titulo;
          n.texto = texto;
          n.editadaEm = agora;
        }
      });
    } else {
      notas.push({ id: novoId(), titulo: titulo, texto: texto, criadaEm: agora, editadaEm: agora });
      try { localStorage.removeItem(CHAVE_RASCUNHO_NOTA); } catch (e) { /* ignora */ }
    }
    if (salvarNotas()) {
      limparFormularioNota();
      renderNotas();
      mostrarToast(id ? 'Nota atualizada.' : 'Nota salva.');
    }
  }

  function editarNota(id) {
    var n = notas.filter(function (x) { return x.id === id; })[0];
    if (!n) return;
    $('campo-nota-id').value = n.id;
    $('campo-nota-titulo').value = n.titulo;
    $('campo-nota-texto').value = n.texto;
    $('titulo-form-nota').textContent = 'Editando nota';
    $('btn-salvar-nota').textContent = 'Atualizar nota';
    $('btn-cancelar-nota').hidden = false;
    $('form-nota').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('campo-nota-texto').focus();
  }

  /* ---- Lixeira (100% offline) ----
     "Excluir" move a nota para a Lixeira (chave piupiu_notas_lixeira). Dela é possível restaurar,
     excluir permanentemente ou esvaziar. Ações irreversíveis pedem um segundo toque no próprio botão. */
  var visaoNotas = 'ativas';
  var confirmandoLimpar = false, timerLimpar = null;
  var idApagando = null, timerApagando = null;
  var confirmandoEsvaziar = false, timerEsvaziar = null;

  /* Troca as duas listas de uma vez e grava as duas chaves; se falhar, volta ao estado anterior */
  function aplicarListas(novasNotas, novaLixeira, lixeiraPrimeiro) {
    var antesN = notas, antesL = lixeira;
    notas = novasNotas;
    lixeira = novaLixeira;
    var ok = lixeiraPrimeiro ? (salvarLixeira() && salvarNotas()) : (salvarNotas() && salvarLixeira());
    if (!ok) { notas = antesN; lixeira = antesL; }
    return ok;
  }

  function moverParaLixeira(ids) {
    var movidas = notas.filter(function (n) { return ids.indexOf(n.id) !== -1; });
    if (!movidas.length) return false;
    var agora = Date.now();
    var novaLixeira = lixeira.concat(movidas.map(function (n) {
      return { id: n.id, titulo: n.titulo, texto: n.texto, criadaEm: n.criadaEm, editadaEm: n.editadaEm, excluidaEm: agora };
    }));
    var restantes = notas.filter(function (n) { return ids.indexOf(n.id) === -1; });
    return aplicarListas(restantes, novaLixeira, true);   // grava a Lixeira primeiro: a nota nunca fica sem cópia
  }

  function excluirNota(id) {
    var editando = $('campo-nota-id').value === id;
    if (!moverParaLixeira([id])) return;
    if (editando) limparFormularioNota();
    renderNotas();
    mostrarToast('Nota movida para a Lixeira.');
  }

  function restaurarNota(id) {
    var n = lixeira.filter(function (x) { return x.id === id; })[0];
    if (!n) return;
    var volta = { id: n.id, titulo: n.titulo, texto: n.texto, criadaEm: n.criadaEm, editadaEm: n.editadaEm };
    var novasNotas = notas.filter(function (x) { return x.id !== id; }).concat([volta]);
    if (aplicarListas(novasNotas, lixeira.filter(function (x) { return x.id !== id; }), false)) {
      renderNotas();
      mostrarToast('Nota restaurada.');
    }
  }

  /* Excluir permanentemente: 1º toque pede confirmação no botão, 2º apaga de vez */
  function apagarDeVez(id) {
    if (idApagando !== id) {
      idApagando = id;
      clearTimeout(timerApagando);
      timerApagando = setTimeout(function () { idApagando = null; renderLixeira(); }, 4000);
      renderLixeira();
      return;
    }
    clearTimeout(timerApagando);
    idApagando = null;
    if (aplicarListas(notas, lixeira.filter(function (x) { return x.id !== id; }), false)) {
      renderNotas();
      mostrarToast('Nota excluída permanentemente.');
    } else {
      renderLixeira();
    }
  }

  function atualizarBotaoEsvaziar() {
    var b = $('btn-esvaziar-lixeira');
    var total = lixeira.length;
    if (!total) confirmandoEsvaziar = false;
    b.hidden = !total;
    b.className = 'btn-limpar-tudo' + (confirmandoEsvaziar ? ' confirmando' : '');
    b.textContent = confirmandoEsvaziar
      ? 'Toque de novo para apagar ' + (total === 1 ? 'a nota' : 'as ' + total + ' notas') + ' de vez'
      : 'Esvaziar lixeira';
  }

  function esvaziarLixeira() {
    if (!lixeira.length) return;
    if (!confirmandoEsvaziar) {
      confirmandoEsvaziar = true;
      atualizarBotaoEsvaziar();
      clearTimeout(timerEsvaziar);
      timerEsvaziar = setTimeout(function () { confirmandoEsvaziar = false; atualizarBotaoEsvaziar(); }, 5000);
      return;
    }
    clearTimeout(timerEsvaziar);
    confirmandoEsvaziar = false;
    var qtd = lixeira.length;
    if (aplicarListas(notas, [], false)) {
      renderNotas();
      mostrarToast(qtd === 1 ? 'Lixeira esvaziada (1 nota apagada).' : 'Lixeira esvaziada (' + qtd + ' notas apagadas).');
    } else {
      atualizarBotaoEsvaziar();
    }
  }

  /* "Limpar tudo" (aba Notas): move TODAS as notas ativas para a Lixeira. 1º toque confirma, 2º move. */
  function atualizarBotaoLimpar() {
    var b = $('btn-limpar-notas');
    var total = notas.length;
    if (!total) confirmandoLimpar = false;
    b.hidden = !total;
    b.className = 'btn-limpar-tudo' + (confirmandoLimpar ? ' confirmando' : '');
    b.textContent = confirmandoLimpar
      ? 'Toque de novo para mover ' + (total === 1 ? 'a nota' : 'as ' + total + ' notas') + ' para a Lixeira'
      : 'Limpar tudo';
  }

  function limparTudoNotas() {
    if (!notas.length) return;
    if (!confirmandoLimpar) {
      confirmandoLimpar = true;
      atualizarBotaoLimpar();
      clearTimeout(timerLimpar);
      timerLimpar = setTimeout(function () { confirmandoLimpar = false; atualizarBotaoLimpar(); }, 5000);
      return;
    }
    clearTimeout(timerLimpar);
    confirmandoLimpar = false;
    var qtd = notas.length;
    var editando = !!$('campo-nota-id').value;
    if (!moverParaLixeira(notas.map(function (n) { return n.id; }))) { atualizarBotaoLimpar(); return; }
    if (editando) limparFormularioNota();
    renderNotas();
    mostrarToast(qtd === 1 ? '1 nota movida para a Lixeira.' : qtd + ' notas movidas para a Lixeira.');
  }

  /* Copia para a área de transferência (com plano B para navegadores sem a API moderna) */
  function copiarTexto(texto) {
    var legado = function () {
      return new Promise(function (resolve, reject) {
        var ta = document.createElement('textarea');
        ta.value = texto;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        document.body.removeChild(ta);
        if (ok) resolve(); else reject(new Error('copy'));
      });
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(texto).catch(legado);
    }
    return legado();
  }

  function copiarNota(id) {
    var n = notas.filter(function (x) { return x.id === id; })[0];
    if (!n) return;
    copiarTexto((n.titulo ? n.titulo + '\n' : '') + n.texto)
      .then(function () { mostrarToast('Nota copiada.'); })
      .catch(function () { mostrarToast('Não foi possível copiar. Selecione o texto e copie manualmente.', true); });
  }

  function renderAtivas() {
    var lista = notas.slice().sort(function (a, b) { return b.editadaEm - a.editadaEm; });
    var area = $('lista-notas');
    area.textContent = '';
    $('contador-notas').textContent = 'Minhas notas (' + lista.length + ')';
    atualizarBotaoLimpar();

    if (!lista.length) {
      area.appendChild(criar('div', 'vazio-msg', 'Nenhuma nota ainda. Escreva a primeira acima.'));
      return;
    }

    var frag = document.createDocumentFragment();
    lista.forEach(function (n) {
      var card = criar('article', 'nota');
      if (n.titulo) card.appendChild(criar('h3', 'nota-titulo', n.titulo));
      card.appendChild(criar('div', 'nota-texto', n.texto));

      var meta = 'Criada em ' + dataHora(n.criadaEm);
      if (n.editadaEm > n.criadaEm) meta += ' · Editada em ' + dataHora(n.editadaEm);
      card.appendChild(criar('div', 'nota-meta', meta));

      var botoes = criar('div', 'linha-botoes');
      var bCop = criar('button', 'btn btn-primario', 'Copiar');
      bCop.type = 'button';
      bCop.setAttribute('aria-label', 'Copiar nota');
      bCop.addEventListener('click', function () { copiarNota(n.id); });
      var bEd = criar('button', 'btn btn-secundario', 'Editar');
      bEd.type = 'button';
      bEd.addEventListener('click', function () { editarNota(n.id); });
      var bEx = criar('button', 'btn btn-perigo', '🗑 Excluir');
      bEx.type = 'button';
      bEx.setAttribute('aria-label', 'Mover nota para a Lixeira');
      bEx.addEventListener('click', function () { excluirNota(n.id); });
      botoes.appendChild(bCop);
      botoes.appendChild(bEd);
      botoes.appendChild(bEx);
      card.appendChild(botoes);

      frag.appendChild(card);
    });
    area.appendChild(frag);
  }

  function renderLixeira() {
    var itens = lixeira.slice().sort(function (a, b) { return b.excluidaEm - a.excluidaEm; });
    var area = $('lista-lixeira');
    area.textContent = '';
    $('contador-lixeira').textContent = 'Lixeira (' + itens.length + ')';
    atualizarBotaoEsvaziar();

    if (!itens.length) {
      area.appendChild(criar('div', 'vazio-msg', 'A lixeira está vazia.'));
      return;
    }

    var frag = document.createDocumentFragment();
    itens.forEach(function (n) {
      var card = criar('article', 'nota nota-lixeira');
      if (n.titulo) card.appendChild(criar('h3', 'nota-titulo', n.titulo));
      card.appendChild(criar('div', 'nota-texto', n.texto));
      card.appendChild(criar('div', 'nota-meta', 'Criada em ' + dataHora(n.criadaEm) + ' · Excluída em ' + dataHora(n.excluidaEm)));

      var botoes = criar('div', 'linha-botoes');
      var bRes = criar('button', 'btn btn-primario', '↩ Restaurar');
      bRes.type = 'button';
      bRes.addEventListener('click', function () { restaurarNota(n.id); });
      var confirmando = idApagando === n.id;
      var bDel = criar('button', 'btn btn-perigo' + (confirmando ? ' confirmando-apagar' : ''),
        confirmando ? 'Toque de novo para confirmar' : '🗑 Excluir permanentemente');
      bDel.type = 'button';
      bDel.addEventListener('click', function () { apagarDeVez(n.id); });
      botoes.appendChild(bRes);
      botoes.appendChild(bDel);
      card.appendChild(botoes);
      frag.appendChild(card);
    });
    area.appendChild(frag);
  }

  function atualizarAbas() {
    $('aba-ativas').textContent = 'Notas (' + notas.length + ')';
    $('aba-lixeira').textContent = '🗑 Lixeira (' + lixeira.length + ')';
  }

  function renderNotas() {
    renderAtivas();
    renderLixeira();
    atualizarAbas();
  }

  function mostrarVisao(v) {
    visaoNotas = v;
    $('painel-ativas').hidden = v !== 'ativas';
    $('painel-lixeira').hidden = v !== 'lixeira';
    $('aba-ativas').className = 'aba-nota' + (v === 'ativas' ? ' ativa' : '');
    $('aba-lixeira').className = 'aba-nota' + (v === 'lixeira' ? ' ativa' : '');
    $('aba-ativas').setAttribute('aria-selected', v === 'ativas' ? 'true' : 'false');
    $('aba-lixeira').setAttribute('aria-selected', v === 'lixeira' ? 'true' : 'false');
    window.scrollTo(0, 0);
  }

  function iniciarNotas() {
    notas = carregarListaNotas(CHAVE_NOTAS);
    lixeira = carregarListaNotas(CHAVE_LIXEIRA).filter(function (x) {
      return !notas.some(function (n) { return n.id === x.id; });   // nunca duplica uma nota ativa
    });
    $('form-nota').addEventListener('submit', aoEnviarNota);
    $('btn-cancelar-nota').addEventListener('click', limparFormularioNota);
    $('btn-limpar-notas').addEventListener('click', limparTudoNotas);
    $('btn-esvaziar-lixeira').addEventListener('click', esvaziarLixeira);
    $('aba-ativas').addEventListener('click', function () { mostrarVisao('ativas'); });
    $('aba-lixeira').addEventListener('click', function () { mostrarVisao('lixeira'); });
    $('campo-nota-titulo').addEventListener('input', guardarRascunhoNota);
    $('campo-nota-texto').addEventListener('input', guardarRascunhoNota);
    limparFormularioNota();   // também restaura um rascunho não salvo
    mostrarVisao('ativas');
    renderNotas();
  }

  /* =========================================================
     Chat IA (Google Gemini)
     Usa a mesma chave do cartão "Inteligência Artificial" em Gerenciar (localStorage, nunca no código).
     A cada pergunta envia: instruções + dados atuais (linhas, Boxes, Estações, horários) + histórico recente.
     Sem chave ou sem internet, só o chat é afetado; o resto do app segue 100% offline.
     ========================================================= */
  var CHAVE_CHAT = 'piupiu_chat';
  var MAX_CHAT_SALVO = 40;     // mensagens guardadas no aparelho
  var MAX_CHAT_ENVIADO = 10;   // mensagens recentes enviadas à IA como histórico
  var SUGESTOES_CHAT = [
    'Qual box vai para Taguatinga?',
    'Qual linha para no Park Way?',
    'W3 Expresso no Box 06',
    'Quais linhas vão para o Gama?'
  ];
  var PROMPT_CHAT = PROMPT_SISTEMA +
    ' Você está em um chat: use o histórico recente para entender perguntas de acompanhamento. ' +
    'Quando houver horário ou frequência nos dados (ex.: "A partir das 15h"), informe-o junto com a linha e o Box ou Estação; ' +
    'se não constar nos dados, não invente horários.';

  var chatMsgs = [];       // { papel: 'user'|'assistant'|'aviso'|'erro'|'digitando', texto, quando, config? }
  var enviandoChat = false;
  var ctrlChat = null;

  function carregarChat() {
    try {
      var l = JSON.parse(localStorage.getItem(CHAVE_CHAT) || '[]');
      if (!Array.isArray(l)) return [];
      return l.filter(function (m) {
        return m && (m.papel === 'user' || m.papel === 'assistant') && String(m.texto || '').trim();
      }).map(function (m) {
        return { papel: m.papel, texto: String(m.texto).slice(0, 4000), quando: Number(m.quando) || 0 };
      }).slice(-MAX_CHAT_SALVO);
    } catch (e) { return []; }
  }

  /* Só perguntas e respostas ficam salvas; avisos e "consultando" são temporários */
  function salvarChat() {
    var l = chatMsgs.filter(function (m) { return m.papel === 'user' || m.papel === 'assistant'; })
      .slice(-MAX_CHAT_SALVO)
      .map(function (m) { return { papel: m.papel, texto: m.texto, quando: m.quando }; });
    try { localStorage.setItem(CHAVE_CHAT, JSON.stringify(l)); } catch (e) { /* ignora */ }
  }

  function horaMsg(ms) {
    var d = new Date(ms);
    return doisDigitos(d.getHours()) + ':' + doisDigitos(d.getMinutes());
  }

  /* Histórico no formato do Gemini: começa no usuário e alterna usuário/modelo */
  function historicoParaApi() {
    var base = chatMsgs.filter(function (m) { return m.papel === 'user' || m.papel === 'assistant'; })
      .slice(-MAX_CHAT_ENVIADO);
    var out = [];
    base.forEach(function (m) {
      var role = m.papel === 'user' ? 'user' : 'model';
      var ult = out[out.length - 1];
      if (ult && ult.role === role) ult.parts[0].text += '\n' + m.texto;
      else out.push({ role: role, parts: [{ text: m.texto }] });
    });
    while (out.length && out[0].role !== 'user') out.shift();
    return out;
  }

  function criarBalao(m) {
    var linha = criar('div', 'balao-linha ' + m.papel);
    var b = criar('div', 'balao ' + m.papel);
    if (m.papel === 'digitando') {
      var sp = criar('span', 'ia-spinner');
      sp.setAttribute('aria-hidden', 'true');
      b.appendChild(sp);
      b.appendChild(criar('span', 'balao-texto', 'Consultando IA...'));
    } else if (m.papel === 'assistant') {
      preencherFormatado(b, m.texto);
    } else {
      b.appendChild(criar('p', 'balao-texto', m.texto));
    }
    if (m.quando && (m.papel === 'user' || m.papel === 'assistant')) {
      b.appendChild(criar('div', 'balao-hora', horaMsg(m.quando)));
    }
    if (m.config) {
      var btn = criar('button', 'btn btn-secundario', 'Abrir Configurações');
      btn.type = 'button';
      btn.addEventListener('click', function () {
        irPara('tela-gerenciar');
        $('cartao-ia').scrollIntoView({ block: 'start' });
        $('campo-chave-ia').focus();
      });
      b.appendChild(btn);
    }
    linha.appendChild(b);
    return linha;
  }

  function renderChat() {
    var area = $('chat-msgs');
    area.textContent = '';
    if (!chatMsgs.length) {
      area.appendChild(criarBalao({
        papel: 'assistant',
        texto: 'Olá! Pergunte sobre **linhas**, **Boxes** e **Estações** do terminal. Respondo com base nos dados salvos neste aparelho.'
      }));
    }
    chatMsgs.forEach(function (m) { area.appendChild(criarBalao(m)); });
    $('btn-limpar-chat').hidden = !chatMsgs.length;
    // só rola quando a aba do chat está aberta (não mexe na rolagem das outras telas)
    if (String($('tela-chat').className).indexOf('ativa') !== -1) window.scrollTo(0, document.body.scrollHeight);
  }

  function atualizarEstadoChat() {
    $('btn-enviar-chat').disabled = enviandoChat;
  }

  function avisoChat(papel, texto, config) {
    chatMsgs.push({ papel: papel, texto: texto, quando: 0, config: !!config });
    renderChat();
  }

  function enviarChat(textoOpc) {
    if (enviandoChat) return;
    var campo = $('campo-chat');
    var pergunta = String(textoOpc != null ? textoOpc : campo.value).trim();
    if (!pergunta) return;

    // avisos antigos saem da conversa a cada nova tentativa
    chatMsgs = chatMsgs.filter(function (m) { return m.papel !== 'aviso' && m.papel !== 'erro'; });

    var chave = lerChaveIA();
    if (!chave) {
      campo.value = pergunta;   // não perde o que foi digitado
      avisoChat('aviso', 'Para usar o Chat IA, cadastre sua chave do Google Gemini na aba Gerenciar (cartão Inteligência Artificial). A busca offline continua disponível.', true);
      return;
    }
    if (navigator.onLine === false) {
      campo.value = pergunta;
      avisoChat('aviso', 'Sem internet no momento. O Chat IA precisa de internet. A busca, as Notas e os demais recursos continuam funcionando offline.');
      return;
    }

    campo.value = '';
    chatMsgs.push({ papel: 'user', texto: pergunta, quando: Date.now() });
    salvarChat();
    var digitando = { papel: 'digitando', texto: '', quando: 0 };
    chatMsgs.push(digitando);
    enviandoChat = true;
    atualizarEstadoChat();
    renderChat();

    var ctrl = new AbortController();
    ctrlChat = ctrl;
    var estourou = false;
    var tempo = setTimeout(function () { estourou = true; ctrl.abort(); }, 25000);
    var tirarDigitando = function () { chatMsgs = chatMsgs.filter(function (m) { return m !== digitando; }); };

    chamarGemini(chave, {
      systemInstruction: { parts: [{ text: PROMPT_CHAT + '\n\nDADOS DO TERMINAL (JSON):\n' + contextoIA() }] },
      contents: historicoParaApi(),
      generationConfig: { temperature: 0.2, maxOutputTokens: 500 }
    }, ctrl.signal)
      .then(function (r) {
        if (ctrlChat !== ctrl) return;
        tirarDigitando();
        if (!r.ok) { chatMsgs.push({ papel: 'erro', texto: mensagemErroHttp(r.status, r.corpo), quando: 0 }); return; }
        var texto = textoDaResposta(r.corpo);
        if (!texto) {
          chatMsgs.push({ papel: 'aviso', texto: 'A IA não devolveu resposta para essa pergunta. Tente reformular ou use a busca offline.', quando: 0 });
          return;
        }
        chatMsgs.push({ papel: 'assistant', texto: texto, quando: Date.now() });
        salvarChat();
      })
      .catch(function (err) {
        if (ctrlChat !== ctrl) return;   // conversa limpa durante a consulta
        tirarDigitando();
        var det = descreverErroRede(err, chave);
        console.error('[Gemini] falha: ' + det);
        chatMsgs.push({
          papel: 'aviso',
          texto: (estourou
            ? 'A IA demorou demais para responder. O chat precisa de internet; os demais recursos continuam offline.'
            : 'Não consegui falar com a IA agora (sem internet ou conexão bloqueada). Os demais recursos continuam funcionando offline.') +
            ' Detalhe técnico: ' + det,
          quando: 0
        });
      })
      .then(function () {
        clearTimeout(tempo);
        if (ctrlChat !== ctrl) return;
        ctrlChat = null;
        enviandoChat = false;
        atualizarEstadoChat();
        renderChat();
      });
  }

  function limparChat() {
    if (ctrlChat) { ctrlChat.abort(); ctrlChat = null; }
    enviandoChat = false;
    chatMsgs = [];
    try { localStorage.removeItem(CHAVE_CHAT); } catch (e) { /* ignora */ }
    atualizarEstadoChat();
    renderChat();
    mostrarToast('Conversa limpa.');
  }

  function iniciarChat() {
    chatMsgs = carregarChat();
    var caixa = $('chat-sugestoes');
    SUGESTOES_CHAT.forEach(function (s) {
      var b = criar('button', 'chip-chat', s);
      b.type = 'button';
      b.addEventListener('click', function () { enviarChat(s); });
      caixa.appendChild(b);
    });
    $('form-chat').addEventListener('submit', function (ev) { ev.preventDefault(); enviarChat(); });
    $('btn-limpar-chat').addEventListener('click', limparChat);
    atualizarEstadoChat();
    renderChat();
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
    iniciarNotas();
    iniciarChat();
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
