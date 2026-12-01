/* North.net — perfil e norths salvos no Supabase (etapa 2).
 *
 * Como funciona, em resumo:
 *  - Ao abrir o feed, preparar() confere o banco ANTES do script.js rodar.
 *    Na primeira vez, envia para o banco o que já existe neste navegador.
 *    Nas outras vezes, traz o perfil e os norths do banco para o navegador.
 *  - Depois disso, toda vez que o site salva o perfil ou os norths,
 *    a função gravar() do script.js chama sincronizar() para copiar a
 *    mudança para o banco.
 *  - Se uma sincronização falhar (internet caiu, por exemplo), o dado continua
 *    salvo no navegador, a conta fica marcada como "pendente" e o envio é
 *    refeito na próxima vez que você abrir o feed.
 */
(function () {
  "use strict";

  const CHAVE_PENDENTE = "northnetPendente";
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const LOTE = 10; // quantos norths vão por vez no envio inicial
  let pronto = false;
  let fila = Promise.resolve();
  let avisou = false;

  // ---------- utilidades ----------

  function idNovo() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = Array.from(b, function (x) { return x.toString(16).padStart(2, "0"); }).join("");
    return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join("-");
  }

  function ehObjeto(valor) {
    return Boolean(valor) && typeof valor === "object" && !Array.isArray(valor);
  }

  function traduzirErro(erro) {
    console.error("North.net (banco):", erro);
    const texto = String(erro && erro.message || "");
    const novo = new Error(texto);
    if (erro && (erro.code === "42P01" || erro.code === "PGRST205" ||
        /could not find the table|does not exist/i.test(texto))) {
      novo.northMensagem = "O banco do North ainda não foi preparado. Rode o arquivo north-perfis-norths.sql inteiro no SQL Editor do Supabase e recarregue a página.";
    } else if (/fetch|network/i.test(texto)) {
      novo.northMensagem = "Não foi possível conectar. Confira sua internet e tente novamente.";
    } else {
      novo.northMensagem = "Não foi possível sincronizar com o banco" +
        (erro && erro.code ? " (código " + erro.code + ")" : "") +
        ". Tente novamente; se continuar, confira o SQL e as políticas no Supabase.";
    }
    return novo;
  }

  function verificar(resultado) {
    if (resultado && resultado.error) throw traduzirErro(resultado.error);
    return resultado;
  }

  function lerLocal(chave) {
    const bruto = northAuth.armazenamento.getItem(chave);
    if (bruto === null) return null;
    try { return JSON.parse(bruto); } catch (_) { return null; }
  }

  function marcarPendente() {
    try { northAuth.armazenamento.setItem(CHAVE_PENDENTE, "1"); } catch (_) { /* sem espaço: segue */ }
  }

  // ---------- conversão entre o formato do site e o do banco ----------

  // Só os campos conhecidos vão para o banco; o resto fica só no navegador.
  function normalizarNorth(original) {
    const base = ehObjeto(original) ? original : {};
    const data = new Date(base.data);
    const id = UUID.test(String(base.id || "")) ? String(base.id).toLowerCase() : idNovo();
    return Object.assign({}, base, {
      id: id,
      texto: String(base.texto == null ? "" : base.texto).slice(0, 280),
      imagem: typeof base.imagem === "string" ? base.imagem : "",
      data: isNaN(data.getTime()) ? new Date().toISOString() : data.toISOString(),
      curtido: Boolean(base.curtido),
      curtidas: Math.max(0, Number(base.curtidas) || 0),
      comentarios: Array.isArray(base.comentarios) ? base.comentarios : []
    });
  }

  function paraLinha(uid, n) {
    return {
      id: n.id,
      user_id: uid,
      texto: n.texto,
      imagem: n.imagem,
      comentarios: n.comentarios,
      criado_em: n.data
    };
  }

  function doBanco(linha, curtidos) {
    const curtido = curtidos.has(linha.id);
    const data = new Date(linha.criado_em);
    return {
      id: linha.id,
      texto: linha.texto || "",
      imagem: linha.imagem || "",
      data: isNaN(data.getTime()) ? new Date().toISOString() : data.toISOString(),
      curtido: curtido,
      curtidas: curtido ? 1 : 0, // só você enxerga seus norths por enquanto
      comentarios: Array.isArray(linha.comentarios) ? linha.comentarios : []
    };
  }

  // ---------- leitura do banco ----------

  async function buscar(uid) {
    const c = northAuth.cliente;
    const r = await Promise.all([
      c.from("north_perfis").select("dados").eq("user_id", uid).maybeSingle(),
      c.from("norths").select("id, texto, imagem, comentarios, criado_em")
        .eq("user_id", uid).order("criado_em", { ascending: false }),
      c.from("north_curtidas").select("north_id").eq("user_id", uid),
      c.from("north_importacoes").select("user_id").eq("user_id", uid).maybeSingle()
    ]);
    r.forEach(verificar);
    const dados = r[0].data && r[0].data.dados;
    return {
      perfil: ehObjeto(dados) && Object.keys(dados).length ? dados : null,
      norths: r[1].data || [],
      curtidos: new Set((r[2].data || []).map(function (l) { return l.north_id; })),
      importado: Boolean(r[3].data)
    };
  }

  // ---------- envio completo (primeira vez e reenvio de pendências) ----------

  async function empurrarTudo(uid, perfil, posts, apagarSobras) {
    const c = northAuth.cliente;

    if (ehObjeto(perfil)) {
      verificar(await c.from("north_perfis").upsert(
        { user_id: uid, dados: perfil, atualizado_em: new Date().toISOString() },
        { onConflict: "user_id" }
      ));
    }

    for (let i = 0; i < posts.length; i += LOTE) {
      const lote = posts.slice(i, i + LOTE).map(function (n) { return paraLinha(uid, n); });
      verificar(await c.from("norths").upsert(lote, { onConflict: "id" }));
    }

    const ids = posts.map(function (n) { return n.id; });

    if (apagarSobras) {
      const atuais = verificar(await c.from("norths").select("id").eq("user_id", uid)).data || [];
      const sobras = atuais.map(function (l) { return l.id; })
        .filter(function (id) { return !ids.includes(id); });
      if (sobras.length) verificar(await c.from("norths").delete().in("id", sobras));
    }

    const querem = new Set(posts.filter(function (n) { return n.curtido; })
      .map(function (n) { return n.id; }));
    const tem = new Set((verificar(await c.from("north_curtidas").select("north_id")
      .eq("user_id", uid)).data || []).map(function (l) { return l.north_id; }));
    const faltam = Array.from(querem).filter(function (id) { return !tem.has(id); });
    const sobram = Array.from(tem).filter(function (id) { return !querem.has(id) && ids.includes(id); });
    if (faltam.length) {
      verificar(await c.from("north_curtidas").upsert(
        faltam.map(function (id) { return { north_id: id, user_id: uid }; }),
        { onConflict: "north_id,user_id", ignoreDuplicates: true }
      ));
    }
    if (sobram.length) {
      verificar(await c.from("north_curtidas").delete().eq("user_id", uid).in("north_id", sobram));
    }
  }

  // ---------- sincronização de uma mudança ----------

  async function aplicarMudanca(chave, antes, depois) {
    const uid = northAuth.usuario.id;
    const c = northAuth.cliente;

    if (chave === "meuPerfil") {
      if (!ehObjeto(depois)) return;
      verificar(await c.from("north_perfis").upsert(
        { user_id: uid, dados: depois, atualizado_em: new Date().toISOString() },
        { onConflict: "user_id" }
      ));
      return;
    }

    // chave === "meusPosts": compara a lista antiga com a nova, pelo id de cada north.
    const antigos = new Map();
    (Array.isArray(antes) ? antes : []).forEach(function (n) {
      if (n && n.id) antigos.set(String(n.id), n);
    });
    const lista = Array.isArray(depois) ? depois : [];
    const atuais = new Map();
    let semId = false;
    lista.forEach(function (n) {
      if (n && n.id) atuais.set(String(n.id), n); else semId = true;
    });
    if (semId) marcarPendente(); // será corrigido no próximo carregamento

    const removidos = Array.from(antigos.keys()).filter(function (id) { return !atuais.has(id); });
    if (removidos.length) verificar(await c.from("norths").delete().in("id", removidos));

    const mudou = [];
    atuais.forEach(function (n, id) {
      const a = antigos.get(id);
      if (!a || JSON.stringify([a.texto, a.imagem, a.comentarios || []]) !==
                JSON.stringify([n.texto, n.imagem, n.comentarios || []])) {
        mudou.push(paraLinha(uid, normalizarNorth(n)));
      }
    });
    if (mudou.length) verificar(await c.from("norths").upsert(mudou, { onConflict: "id" }));

    const curtir = [];
    const descurtir = [];
    atuais.forEach(function (n, id) {
      const antes = Boolean(antigos.get(id) && antigos.get(id).curtido);
      if (Boolean(n.curtido) && !antes) curtir.push({ north_id: id, user_id: uid });
      if (!n.curtido && antes) descurtir.push(id);
    });
    if (curtir.length) {
      verificar(await c.from("north_curtidas").upsert(curtir,
        { onConflict: "north_id,user_id", ignoreDuplicates: true }));
    }
    if (descurtir.length) {
      verificar(await c.from("north_curtidas").delete().eq("user_id", uid).in("north_id", descurtir));
    }
  }

  // Chamada pela função gravar() do script.js depois que o navegador já salvou.
  function sincronizar(chave, antes, depois) {
    if (!pronto || (chave !== "meuPerfil" && chave !== "meusPosts")) return;
    fila = fila
      .then(function () { return aplicarMudanca(chave, antes, depois); })
      .then(function () { avisou = false; }, function (erro) {
        console.error("North.net: falha ao enviar para o banco", erro);
        marcarPendente();
        if (!avisou) {
          avisou = true;
          alert("Não foi possível salvar na nuvem agora. Sua alteração continua salva neste navegador e será enviada na próxima vez que você abrir o feed.");
        }
      });
  }

  // ---------- preparação antes do feed abrir ----------

  async function preparar() {
    const uid = northAuth.usuario.id;
    const c = northAuth.cliente;
    const dados = northAuth.armazenamento;

    const estado = await buscar(uid);
    const pendente = dados.getItem(CHAVE_PENDENTE) === "1";
    const perfilLocal = lerLocal("meuPerfil");
    const postsBrutos = lerLocal("meusPosts");
    const postsLocais = Array.isArray(postsBrutos) ? postsBrutos : [];

    // Envia o que está no navegador quando: é a primeira vez, houve falha antes,
    // ou o banco está vazio mas o navegador tem dados (nunca apaga por engano).
    const precisaEnviar = !estado.importado || pendente ||
      (postsLocais.length > 0 && estado.norths.length === 0) ||
      (ehObjeto(perfilLocal) && !estado.perfil);

    if (precisaEnviar) {
      const posts = postsLocais.map(normalizarNorth);
      // Guarda os ids no navegador ANTES de enviar, para nunca duplicar um north.
      if (postsBrutos !== null) {
        const novo = JSON.stringify(posts);
        if (novo !== dados.getItem("meusPosts")) dados.setItem("meusPosts", novo);
      }
      await empurrarTudo(uid, ehObjeto(perfilLocal) ? perfilLocal : null, posts,
        estado.importado && posts.length > 0);
      if (!estado.importado) {
        verificar(await c.from("north_importacoes").upsert({
          user_id: uid,
          perfil: ehObjeto(perfilLocal),
          quantidade_norths: posts.length
        }, { onConflict: "user_id" }));
      }
      dados.removeItem(CHAVE_PENDENTE);
    } else {
      if (estado.perfil) dados.setItem("meuPerfil", JSON.stringify(estado.perfil));
      dados.setItem("meusPosts", JSON.stringify(
        estado.norths.map(function (l) { return doBanco(l, estado.curtidos); })
      ));
    }
    pronto = true;
  }

  window.northBanco = { preparar: preparar, sincronizar: sincronizar, idNovo: idNovo };
})();
