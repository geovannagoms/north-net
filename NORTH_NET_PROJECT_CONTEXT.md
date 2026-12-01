# NORTH.NET — contexto atualizado para continuidade

**Atualização:** 19/10/2026  
**Responsável pelo projeto:** Geovanna / gomes  
**Stack:** HTML, CSS e JavaScript puro; Supabase Auth; migração dos demais dados em andamento.  
**Objetivo deste arquivo:** permitir que outra pessoa ou outra IA continue o North.net sem reiniciar o projeto, desfazer decisões ou confundir código entregue com funcionalidade já confirmada no ambiente real.

> Leia primeiro o resumo e as pendências. Este documento consolida a conversa de desenvolvimento, os pacotes de código entregues e os contextos de 17/10. Ele substitui o contexto de 23/09, que ainda tratava grupos e chat como etapas futuras. O código atual do repositório e o estado real do Supabase devem ser conferidos antes de qualquer alteração.

## 1. Resumo para retomar o trabalho

- O North.net é uma rede social autoral nostálgica, com identidade de internet dos anos 2000/início dos anos 2010. As referências registradas incluem Orkut, iCarly.com e Instagram antigo.
- A base visual atual é desktop, com três colunas. A adaptação para celular é uma etapa necessária, ainda pendente de revisão completa.
- Existem um portal com aparência de laptop e uma aplicação social em `feed-social/`.
- O login deixou de ser uma comparação de usuário e senha em localStorage e passou a utilizar Supabase Auth. Os contextos de 17/10 descrevem autenticação e sessão como funcionais.
- Perfil, norths, memories, grupos, chat, guestbook, temas e preferências tiveram origem em armazenamento local. A separação dos dados locais por conta foi implementada na atualização de autenticação.
- Uma segunda atualização foi preparada para salvar textos de perfil e norths no PostgreSQL do Supabase. Ela inclui quatro tabelas, regras de acesso, funções SQL e um módulo `north-banco.js`.
- Essa segunda atualização passou por testes locais, mas a aplicação completa no projeto real ainda não foi confirmada nesta conversa.
- O último erro SQL confirmado foi `42P01: relation "public.north_perfis" does not exist`. A consulta enviada pela usuária começava no meio do script: faltavam a função de validação e a criação de três tabelas. O SQL completo foi reenviado. Não houve confirmação posterior de sucesso.
- Fotos e as demais áreas ainda dependem do navegador nesta etapa. Não presumir que Storage, chat entre pessoas reais ou feed compartilhado já estejam prontos.
- Há Git/GitHub no fluxo de trabalho. A URL exata do repositório e um endereço de produção não foram informados nas fontes usadas nesta atualização.

**Primeiro trabalho ao retomar:** conferir os arquivos atuais e o estado das quatro tabelas no Supabase; resolver/validar a instalação da etapa 2 antes de ampliar a migração.

## 2. Como interpretar os status deste documento

| Status | Significado |
| --- | --- |
| Confirmado em relato/contexto | A usuária ou um contexto posterior descreveu esse funcionamento. Não significa que houve nova auditoria do repositório em 19/10. |
| Implementado na base entregue | Há código correspondente nos arquivos fornecidos durante o desenvolvimento. A instalação exata no notebook precisa ser comparada com o projeto atual. |
| Entregue, aplicação a confirmar | Código e instruções existem, mas falta comprovação de execução no ambiente real. |
| Planejado/pendente | Ainda precisa ser implementado, integrado ou validado. |

Este documento não é uma cópia integral do site. Deve acompanhar os HTML, CSS, JavaScript, SQL e arquivos de mídia atuais.

## 3. Produto e decisões que devem ser preservadas

O North.net deve transmitir a sensação de possuir um espaço pessoal na internet. Perfis, personalização, comunidades e pequenos recursos sociais são parte central da proposta. Evitar transformar o projeto numa rede social genérica ou num feed exclusivamente algorítmico.

Elementos de identidade:

- Nome: **North.net**; publicações chamadas **norths**.
- Slogan usado no layout: **your space. your north.**
- Tipografia conhecida: Fredoka e Inter, carregadas pelo Google Fonts.
- Cores de base: azul-marinho, creme, azul claro, lilás e tons suaves.
- A marca fixa “North.net” na capa do portal é intencional. Deve continuar visível mesmo com uma capa personalizada.
- O grupo deve parecer uma comunidade com identidade própria, página, informações, painel e membros; o chat é um recurso dentro dele.
- O desenvolvimento atual parte do computador. A versão móvel deverá reorganizar o layout preservando a identidade, sem restaurar automaticamente o antigo conceito de aplicativo com navegação inferior.
- Não introduzir React, Next.js, bundler ou outra stack sem uma decisão explícita da usuária.

## 4. Estrutura do projeto e execução

Estrutura consolidada das fontes e entregas:

| Caminho | Função |
| --- | --- |
| `north-auth.js` | Módulo compartilhado de autenticação e armazenamento local por conta. Fica na raiz. |
| `north-net-portal/login.html` | Cadastro, login e recuperação de senha. |
| `north-net-portal/login.css` | Estilo do login. |
| `north-net-portal/login.js` | Eventos e fluxos de autenticação. |
| `north-net-portal/index.html` | Portal com moldura de laptop, capa, marca e links. |
| `north-net-portal/style.css` | Estilo do portal. |
| `north-net-portal/script.js` | Capa personalizada, remoção da capa e saída da conta. |
| `feed-social/index.html` | Aplicação social e suas views/modais. |
| `feed-social/style.css` | Layout, temas e componentes do feed. |
| `feed-social/script.js` | Lógica das áreas sociais, renderização e regras locais de mídia. |
| `feed-social/north-banco.js` | Novo na etapa 2: integração de perfil/norths com o banco. Instalação a confirmar. |
| `Minha Estante/` | Projeto separado de estante de livros, pausado segundo o contexto de 17/10. |
| `north-perfis-norths.sql` | Script da etapa 2 para executar no SQL Editor; não é um script de navegador. |
| `NORTH_NET_PROJECT_CONTEXT.md` | Este documento de continuidade. |

Os contextos de 17/10 omitiram `north-auth.js` da árvore de pastas, mas o próprio texto e a entrega de autenticação dependem desse arquivo. Não removê-lo por causa dessa omissão.

Para executar:

1. Abrir no VS Code a pasta raiz que contém portal, feed e `north-auth.js`.
2. Servir a pasta inteira pelo Live Server.
3. Abrir `north-net-portal/login.html` por HTTP/HTTPS.
4. Entrar e acessar o Feed pelo portal.

Não usar `file://`. Manter portal e feed na mesma origem. `localhost`, `127.0.0.1` e portas diferentes têm armazenamentos distintos; trocar o endereço pode fazer os dados locais parecerem ausentes.

**Hospedagem:** desenvolvimento local com Live Server é o ambiente documentado. Ter um repositório no GitHub não comprova que GitHub Pages ou outra hospedagem estejam configurados.

## 5. Interface e navegação

### Composição principal

- Header com marca, slogan, home, explore, signals, settings, logout e busca.
- Sidebar esquerda: NORTH is yours, quick north, who's online?, north.fm e memories.
- Centro: perfil, mood, estatísticas, about me, top friends, ícones e norths.
- Sidebar direita: playlist e grupos.
- Guestbook abaixo da área principal.
- Views internas para listas completas, grupos, membros, chat, settings e telas “em breve”.

As views usam elementos `.view-pagina`, geralmente controlados por uma classe `.show`, escondendo a área principal e o guestbook. Não há roteamento completo de aplicação com histórico/URL por seção.

### Mudanças solicitadas e presentes na base entregue

| Área | Decisão/comportamento |
| --- | --- |
| Norths | Manter apenas “norths”; remover Lines e o botão Reposts. |
| Comentários em norths | Foram solicitados no início e depois retirados por decisão da usuária. Permanecem adiados. |
| Cabeçalho de norths | Remover o “norths” duplicado à direita; manter o título principal. |
| Mood | Permitir trocar o texto e escolher outro emoji. |
| Barra bege abaixo do mood | Substituir a palavra Favorites por uma estrela/símbolo semelhante ao da marca. |
| Símbolo da barra bege | Sem número acima e visualmente proporcional aos números vizinhos. Na base HTML entregue aparece `✳` com classe `stat-estrela`. Conferir o tamanho no CSS atual. |
| Explore | O item do topo e o da sidebar devem chamar o mesmo acesso. |
| Explore real | Ainda é uma tela “em breve” na base entregue. Unificar os links não implementou descoberta de perfis/conteúdo. |

A remoção de “Favorites” foi pedida para a barra bege. A entrada `qnFavorites` do menu lateral ainda existe na base entregue e leva a “em breve”; são locais diferentes.

Busca, presença online, top friends e parte dos números/listas usam conteúdo estático ou demonstrativo. Não tratá-los como dados reais de outros usuários.

## 6. Perfil, grupos, chat, guestbook e memories

### Perfil

Implementado na base entregue:

- Editar nome, citação, about me e mood.
- Escolher foto de perfil e removê-la.
- Sem foto, usar avatar com ponto e inicial, como `.X`, em vez de imagem quebrada.
- About me com blocos de imagem e link.
- Quatro slots de ícones/emoji editáveis.
- Emoji do mood selecionável.
- Na etapa 2, textos/ícones/metadados são mapeados para o banco; imagens permanecem locais.

O nome/apelido é de exibição. Não há confirmação de exclusividade global de nome de usuário nesta etapa. Login é por e-mail.

### Grupos

A base entregue evoluiu além do modal inicial:

- Criar e editar usando o mesmo formulário.
- Nome, bio, imagem, idioma, categoria e local.
- Data/proprietário preenchidos pelo sistema.
- Página individual com imagem, nome, contagem de membros, informações e ações.
- Ações de participação e visualização de membros.
- Painel/bio com blocos, incluindo imagens e links.
- Acesso ao chat a partir da página do grupo.
- Compatibilidade com grupos locais antigos através de valores padrão/normalização.

Decisão de layout: o fundo personalizado do grupo foi retirado; manter o fundo padrão claro/escuro. Não reintroduzir esse recurso automaticamente.

Grupos e participação ainda são locais. Proprietário/membros locais não equivalem a autorização segura no servidor. A migração exigirá IDs reais de conta e regras de acesso.

### Chat de grupo

Pedidos atendidos na base de código entregue:

- Renderizar o histórico ao entrar no chat, inclusive depois de recarregar; não depender de enviar outra mensagem para ver as antigas.
- Editar e apagar as próprias mensagens.
- Adicionar/remover reações com emojis.
- Anexar imagem com prévia e remoção do anexo.
- Câmera à esquerda e botão de emojis à direita do compositor.
- Estado de edição com opção de cancelar.
- Nome do grupo, voltar e acesso a membros no topo.

Os dados estão em `chatMensagens` dentro dos grupos locais. Existe identificação local de autor e um identificador `northChatUsuarioId`; isso não substitui a identidade autenticada e as permissões futuras no banco.

**Não há confirmação de chat compartilhado entre dispositivos/pessoas, Supabase Realtime ou tabelas de mensagens.**

### Guestbook

Preservar:

- Assinar recado.
- Nome, texto e data.
- Responder; na estrutura histórica há uma resposta por recado.
- Apagar recado e visualizar lista completa.

Continua local. O nome livre de um recado não comprova a identidade de outra conta. A integração social deverá revisar autoria e autorização.

### Memories

- Foto e legenda, prévia, destaque e lista completa.
- Baixar, substituir e apagar.
- Limite de 10 memories na regra implementada.
- Ao atingir o limite, substituir uma existente ou escolher qual apagar.
- Dados antigos acima do limite são preservados; não apagar excedentes automaticamente.
- Persistência ainda local nesta etapa.

## 7. Temas e CSS

O sistema usa CSS Custom Properties em `:root`, com sobrescritas em `body.tema-escuro`.

Variáveis conhecidas incluem:

`--cor-escura`, `--cor-media`, `--cor-fundo`, `--cor-card`, `--cor-texto`, `--cor-texto-suave`, `--cor-borda`, `--cor-texto-claro`, `--cor-link-claro`, `--cor-input`, `--cor-stats`, `--cor-mood` e `--cor-divisoria`.

Paleta solicitada durante o desenvolvimento:

`#16294E`, `#B9C7EA`, `#D8E1F7`, `#F5F4EC`, `#C9C3E0`, `#9C97C4`, `#E0DEFA`, `#DDD3B0`, `#6B7394`, `#EDE7CB`, `#E7E5D8`.

O seletor de temas registra sete famílias: azul, rosa, verde, roxo, amarelo, vermelho e cinza, com cinco tons por família. Cabeçalho pode usar padrão, cor ou imagem. Estado conhecido em `meuTema`:

`familia`, `tomIndice`, `escuro`, `headerCor`, `headerImagem`.

Cuidados:

- Preservar contraste no modo escuro, especialmente mood, friends, estatísticas, links e textos auxiliares.
- Não usar substituição global de cores sem conferir cada contexto.
- Não gerar referência circular como `--cor-escura: var(--cor-escura)`.
- Conferir parênteses de `var(...)`, especificidade e regras duplicadas.
- Os pacotes de autenticação e da etapa 2 preservaram os CSS existentes; não eram uma nova entrega completa de CSS.

**Pendência registrada em 17/10:** a sidebar esquerda teria recebido `gap: 8px` apesar dos 14px esperados; foi usado `!important` como contorno. A regra conflitante ainda precisa ser localizada no CSS atual. Não declarar resolvido sem inspecioná-lo.

## 8. Autenticação com Supabase

### Estado e responsabilidades

O Supabase Auth foi adotado. Os contextos de 17/10 registram os fluxos como funcionais, e o pacote de autenticação contempla:

- Cadastro com nome/apelido, e-mail e senha.
- Nome nos metadados do usuário.
- Confirmação por e-mail.
- Login por e-mail e senha.
- Sessão persistente e renovação pela biblioteca.
- Validação da pessoa autenticada com `getUser()` antes de carregar páginas protegidas.
- Recuperação de senha e definição de nova senha.
- Alteração de senha real no Supabase a partir de Settings.
- Logout da sessão deste navegador.
- Mensagens de erro e tratamento de sessão/troca de conta.

A biblioteca `@supabase/supabase-js` é carregada por CDN na versão principal 2. Não existe build step.

### Evolução em relação ao login antigo

O login original guardava `{ usuario, senha }` em `northnetConta` e usava `northnetLogado` como sinalizador. Isso é histórico e não deve voltar a ser usado para autenticar.

A atualização remove esses dados antigos após acesso válido. Tokens geridos pela biblioteca no navegador não são a senha em texto puro que o sistema antigo guardava.

### Módulo compartilhado

`north-auth.js` fica na raiz e é utilizado pelo portal e pelo feed. A interface inclui cliente, usuário atual, armazenamento por conta, nome de exibição, mensagens de erro e carregamento protegido.

Na etapa 2, a inicialização do feed segue este fluxo:

`Supabase Auth → validar usuário → northBanco.carregar() → carregar script.js → renderizar interface`.

O HTML atualizado utiliza:

`northAuth.carregarProtegida("script.js", northBanco.carregar)`.

Carregar `script.js` antes de autenticar/importar pode restaurar problemas de estado inicial.

### Configuração operacional

- Executar por HTTP/HTTPS, com portal e feed na mesma origem.
- Em Authentication → URL Configuration, Site URL e Redirect URLs precisam corresponder ao endereço real do login.
- A URL do projeto Supabase não é a URL de retorno do site.
- Revalidar as URLs quando publicar ou trocar de ambiente.
- O guia anterior orientou confirmação de e-mail.
- O envio de e-mails para testers externos/SMTP ainda precisa ser conferido antes de abrir o beta. Não depender de cotas e condições antigas sem consultar a configuração/documentação vigente.

Uma conta administrativa no painel Supabase é distinta de uma conta criada no North.net, mesmo usando o mesmo e-mail.

**Authentication → Users confirma cadastro/autenticação. Não comprova que bio, norths ou fotos já estejam nas tabelas da aplicação.**

## 9. Persistência local e preservação de dados

Chaves conhecidas:

| Chave lógica | Conteúdo |
| --- | --- |
| `meuPerfil` | Perfil, foto local e blocos. |
| `meusPosts` | Norths e imagens locais. |
| `minhasMemorias` | Memories. |
| `meusGrupos` | Grupos, painel, membros e histórico local do chat. |
| `meuGuestbook` | Recados e respostas. |
| `minhasPreferencias` | Preferências/toggles. |
| `meuTema` | Cores, modo escuro e cabeçalho. |
| `northnetCapa` | Capa local do portal. |
| `northChatUsuarioId` | Identificador local usado pelo chat. |

A atualização de autenticação utiliza um wrapper de armazenamento:

- A primeira conta real autenticada no navegador assume os dados legados sem duplicar as fotos.
- A associação é registrada em `northnetDadosLegadosDono`.
- Outras contas utilizam prefixo `northnet:<id-do-usuario>:`.
- Essa separação evita mistura de conteúdo no navegador, mas não implementa controle de acesso de servidor.
- Usar `northAuth.armazenamento` / `northDados`, conforme a base, em vez de introduzir leituras e gravações diretas que ignorem o namespace.
- Não renomear, limpar ou reatribuir as chaves sem migração explícita.
- Não executar `localStorage.clear()` para corrigir um bug.

### Exportação e limpeza

Na base entregue, Settings tem **baixar meus dados**, gerando `meus-dados-northnet.json` com:

`perfil`, `posts`, `memorias`, `grupos`, `recados`, `preferencias` e `tema`.

O exportador não é um backup integral da infraestrutura: não inclui automaticamente a capa do portal `northnetCapa`, os arquivos do projeto, as contas do Auth ou todo o banco remoto. Não há fluxo de restauração/importação JSON confirmado nesta atualização.

O antigo botão de apagar conta foi alterado para **limpar dados deste dispositivo**:

- Limpa somente os dados locais conhecidos da conta atual.
- Preserva outras contas e chaves não pertencentes ao projeto.
- Na etapa 2, perfil e textos já confirmados no banco permanecem lá.
- Fotos e demais áreas que ainda são locais podem ser perdidas nessa limpeza.
- Não exclui a conta Supabase. Exclusão de conta na nuvem ainda precisa de implementação própria no servidor.

Se o projeto atual ainda disser “apagar conta” ou limpar todo o armazenamento, comparar com a entrega de autenticação e corrigir a divergência antes de usar esse botão.

## 10. Regras de mídia implementadas no navegador

Motivação: manter o início do projeto barato e evitar esgotar armazenamento com imagens. A usuária está no Brasil e quer começar com custo próximo de zero.

O módulo `northMidia`, dentro de `feed-social/script.js`, contém:

| Regra | Valor da base entregue |
| --- | --- |
| Memories | 10 por conta no protótipo. |
| Orçamento local de imagens | 5.000.000 bytes, aproximadamente 5 MB. |
| Imagem após processamento | Até 200.000 bytes, aproximadamente 200 KB. |
| Arquivo original aceito para processamento | Até 10.000.000 bytes, aproximadamente 10 MB. |
| Maior lado da imagem processada | 1600 px; há chamadas específicas menores, como avatar. |
| Formatos tratados | JPEG, PNG, WebP e GIF. |
| GIF | Até 200 KB; preserva animação em vez de converter silenciosamente. |
| Expiração automática | Não implementada. As imagens não expiram. |

O orçamento local soma imagens nas chaves `meuPerfil`, `meusPosts`, `minhasMemorias`, `meusGrupos` e `meuTema`, percorrendo os objetos. Cópias históricas em `fotoAutor` são desconsideradas nessa contagem.

Esses 5 MB são uma regra da aplicação para imagens, não uma garantia de espaço de localStorage. Base64, JSON, textos e dados fora dessa soma também ocupam espaço. A capa do portal é armazenada separadamente e não está nessa lista de contagem.

Outros comportamentos implementados:

- Compressão/redimensionamento pelo navegador, preferindo WebP com fallback quando necessário.
- Prévia antes de salvar.
- Tratamento de falha de gravação/armazenamento cheio.
- Painel de uso de mídia.
- Baixar, remover ou substituir imagens onde oferecido.
- Preservar arquivos antigos; não descartar automaticamente conteúdo para caber no limite.

**Norths:** não foi estabelecido um limite de quantidade de posts. As fotos ficam sujeitas às regras de tamanho/orçamento. Apagar imagens após 30/60 dias foi uma ideia discutida, não uma regra adotada.

**Importante para a próxima fase:** esses limites são locais e podem ser contornados pelo cliente. Quando houver upload real, tamanho, tipo, quantidade/cota e propriedade precisam ser verificados no servidor/Storage. Não confundir essa regra local com cota já implementada na nuvem.

## 11. Etapa 2 — perfil e norths no banco

**Status:** entregue e testada localmente; instalação completa no projeto real a confirmar.

### Arquivos atualizados

| Arquivo | Mudança |
| --- | --- |
| `north-auth.js` | Carregamento protegido aceita uma preparação assíncrona antes do script da página. |
| `feed-social/north-banco.js` | Novo módulo de leitura, importação e gravação no Supabase. |
| `feed-social/index.html` | Carrega o novo módulo e preserva os elementos da interface. |
| `feed-social/script.js` | Perfil/norths passam a usar operações do banco, com confirmação de sucesso e cache local. |

Os arquivos de login/portal da etapa anterior e os CSS continuam necessários.

### O que passa para o banco quando a etapa está instalada

- Nome, citação, about me, mood, emoji e ícones.
- Metadados dos blocos do perfil, incluindo links e legendas.
- Texto, autoria, data e indicação de foto pendente dos norths.
- Curtida da própria conta.
- Registro de importação que evita duplicação/ressurreição.

Não passa nesta etapa:

- Arquivos de imagem.
- Memories, grupos, chat, guestbook e preferências/tema.
- Capa do portal.
- Amizades reais, presença online ou descoberta social.

### Mapeamentos relevantes

| JavaScript local | Banco |
| --- | --- |
| `aboutMe` | `about_me` |
| `moodEmoji` | `mood_emoji` |
| `aboutBlocos` | `about_blocos` |
| `fotoPendente` | `foto_pendente` |
| Foto/imagem em Data URL | Continua local; o banco recebe a indicação de foto pendente. |

`foto_pendente` é um booleano, não uma URL de Storage. Ter um bucket criado não altera esse comportamento sem implementar upload/leitura.

## 12. Esquema SQL preparado

O script é `north-perfis-norths.sql`. A ordem é:

1. Iniciar transação.
2. Criar a função de validação dos blocos.
3. Criar perfil.
4. Criar norths.
5. Criar curtidas e controle de importação.
6. Habilitar RLS, conceder privilégios e criar políticas.
7. Criar triggers de revisão e funções usadas pelo frontend.
8. Recarregar o esquema da Data API e confirmar a transação.

### Tabelas

| Tabela | Campos/propósito principal |
| --- | --- |
| `public.north_perfis` | `id` ligado a `auth.users(id)`, nome, citação, about me, mood, emoji, ícones JSON, blocos JSON, foto pendente, revisão e datas. |
| `public.norths` | UUID, `autor_id` ligado ao perfil, texto, foto pendente, datas e revisão. |
| `public.north_curtidas` | Chave composta de `usuario_id` e `north_id`; uma curtida por conta/north. |
| `public.north_importacoes` | Chave composta de conta/north e data da importação. Guarda a marca mesmo após apagar o north. |

`north_importacoes.north_id` não possui uma chave estrangeira para `norths` de propósito: apagar um post não pode apagar a marca que impede a reimportação do cache antigo.

### Funções

| Função | Finalidade |
| --- | --- |
| `north_blocos_validos(jsonb)` | Validar estrutura, tamanho, links e metadados do about me. |
| `north_atualizar_revisao()` | Trigger que incrementa revisão e atualiza horário após edição. |
| `north_importar_local_v1(uuid, jsonb, jsonb)` | Importar perfil/norths da conta esperada, sem duplicar conteúdo. |
| `north_curtir_v1(uuid, uuid, boolean)` | Curtir/descurtir com a identidade autenticada e devolver o estado. |

As funções acessíveis pelo cliente usam a identidade autenticada; as RPCs conferem o ID de conta esperado. O script não adiciona um trigger de cadastro em `auth.users`: o perfil da aplicação é criado pela importação ao abrir o feed.

### Limites do esquema

| Campo | Limite |
| --- | --- |
| Nome | 1–80 caracteres, sem nome vazio. |
| Citação | 1000 caracteres. |
| About me | 10000 caracteres. |
| Mood | 500 caracteres. |
| Emoji do mood | 32 caracteres. |
| North | 280 caracteres; texto vazio permitido quando há foto pendente. |
| Ícones | Quatro elementos; limite de tamanho do JSON. |
| Blocos do about me | Até 12; validação de estrutura/tamanho. |
| Link de bloco | HTTP/HTTPS, URL até 2048 e título até 120 caracteres. |
| Legenda de bloco de imagem | 500 caracteres. |
| Lote de importação | Até 100 norths por chamada. |

Dados antigos incompatíveis devem ser preservados e corrigidos conscientemente. Não cortar textos nem eliminar registros silenciosamente para fazer a importação passar.

### Escopo das permissões

- RLS habilitado nas quatro tabelas.
- Contas anônimas não recebem acesso aos dados.
- Cada conta lê e modifica seu próprio perfil/norths nesta etapa.
- Propriedade, revisão e campos protegidos não são confiados a valores arbitrários do cliente.
- Não há leitura pública/compartilhada dos perfis ou posts ainda.
- Não desabilitar RLS nem colocar chave de servidor no navegador para “resolver” um erro de permissões.

Para construir a rede social entre contas, ampliar as políticas de leitura e as relações de forma deliberada, considerando perfil privado, amizades e participação em grupos.

## 13. Importação, falhas e sincronização da etapa 2

Com o código instalado e o SQL aplicado, o primeiro carregamento autenticado do feed:

1. Lê os dados locais da conta.
2. Normaliza IDs; preserva IDs válidos e gera identificadores determinísticos para legados.
3. Mantém a associação entre imagens locais e IDs.
4. Envia somente textos e metadados para o banco.
5. Registra importação sem duplicar.
6. Lê perfil, posts e curtidas do banco.
7. Junta os registros remotos às fotos disponíveis neste navegador.
8. Atualiza a interface e o cache local.

Cuidados já implementados na entrega:

- Repetir a importação não duplica posts.
- Um north apagado não reaparece por causa de cache antigo.
- Perfil já alterado no banco não é substituído pelo perfil legado numa nova importação.
- Alterações de perfil usam `revisao` para evitar sobrescrever uma edição de outra sessão.
- A interface espera confirmação do banco para concluir uma gravação.
- Um north sem confirmação mantém um rascunho local para nova tentativa.
- O mesmo envio preserva seu ID em uma tentativa repetida; conteúdo diferente recebe outro ID.
- Falha de atualização do cache não desfaz um texto já confirmado no banco.
- Troca de conta/sessão é conferida durante operações assíncronas.
- Falha inicial de banco mantém dados locais e mostra aviso; gravações dependentes da nuvem ficam indisponíveis até a conexão estar pronta.

Curtidas antigas simuladas não viram votos de contas inexistentes. O valor antigo é preservado localmente em `curtidasAnteriores`; o contador novo usa registros reais.

Isso não equivale a sincronização em tempo real. Mudanças de outra sessão podem exigir recarregar. Imagens locais não aparecem automaticamente em outro dispositivo; há indicação de transferência pendente.

## 14. Último bloqueio confirmado: erro SQL 42P01

Mensagem:

> Error: Failed to run sql query: ERROR: 42P01: relation "public.north_perfis" does not exist

**Causa identificada no SQL que a usuária enviou:** o texto começava na criação de `north_importacoes` e seguia para:

`alter table public.north_perfis enable row level security;`

Faltavam o início da transação, a função `north_blocos_validos` e as criações de `north_perfis`, `norths` e `north_curtidas`.

O arquivo completo foi conferido e voltou a funcionar em PostgreSQL local. Executar somente o trecho de permissões em banco vazio reproduziu o mesmo erro. O SQL integral foi então reenviado na conversa, de `begin;` a `commit;`.

**Situação no encerramento deste registro:** sem confirmação de que a execução integral no painel terminou com sucesso. Os contextos de 17/10 ainda descrevem a migração como em desenvolvimento.

Procedimento para retomar:

1. Abrir uma consulta nova no projeto correto.
2. Colar todo o script, incluindo a função e as quatro criações.
3. Selecionar o código inteiro dentro do editor e executar.
4. Conferir as tabelas no esquema `public`.
5. Só então abrir o feed com os quatro arquivos da etapa 2.
6. Conferir registros após o carregamento autenticado.

Consulta de diagnóstico que não altera nada:

~~~sql
select
  to_regclass('public.north_perfis') as perfis,
  to_regclass('public.norths') as norths,
  to_regclass('public.north_curtidas') as curtidas,
  to_regclass('public.north_importacoes') as importacoes;
~~~

Resultado nulo indica que aquela tabela não foi encontrada. Tabelas existentes ainda podem ficar sem linhas até abrir o feed atualizado; uma tabela vazia não comprova, sozinha, falha no SQL.

## 15. Identificação do projeto Supabase

- Referência: `etdvbzgyzuagepnpmgyt`.
- URL base: `https://etdvbzgyzuagepnpmgyt.supabase.co`.
- A usuária forneceu uma chave do tipo **publishable**, já incorporada ao cliente em `north-auth.js`.
- Para conferir o ambiente, usar a configuração atual desse arquivo e do painel. A chave não foi repetida neste documento.
- Não há senha do banco, senha de usuário ou chave de servidor neste contexto.
- A URL terminada em `/rest/v1/`, compartilhada no início, é o endpoint REST; o cliente Supabase é inicializado com a URL base.

Atalhos do projeto usados durante o desenvolvimento:

| Área | Link |
| --- | --- |
| Usuários do Auth | [Authentication → Users](https://supabase.com/dashboard/project/etdvbzgyzuagepnpmgyt/auth/users) |
| URLs de retorno | [URL Configuration](https://supabase.com/dashboard/project/etdvbzgyzuagepnpmgyt/auth/url-configuration) |
| Criar consulta SQL | [SQL Editor](https://supabase.com/dashboard/project/etdvbzgyzuagepnpmgyt/sql/new) |
| Tabelas | [Table Editor](https://supabase.com/dashboard/project/etdvbzgyzuagepnpmgyt/editor) |
| API | [Data API](https://supabase.com/dashboard/project/etdvbzgyzuagepnpmgyt/integrations/data_api/overview) |
| Arquivos | [Storage](https://supabase.com/dashboard/project/etdvbzgyzuagepnpmgyt/storage/files) |

Esses atalhos podem mudar com a interface do serviço; em caso de redirecionamento, localizar a seção equivalente no próprio projeto.

**Storage:** houve orientação para preparar armazenamento, mas não há confirmação suficiente de nome de bucket, políticas completas ou upload funcionando. Não inventar esses parâmetros nem tratar fotos como migradas.

## 16. Entregas de código existentes

### Etapa 1 — autenticação

Arquivos entregues:

- `north-supabase-arquivos.zip`
- `north-supabase-codigos-completos.txt`
- `north-supabase-passo-a-passo.md`

O ZIP contém sete arquivos de aplicação e um guia:

- `north-auth.js`
- `north-net-portal/login.html`
- `north-net-portal/login.js`
- `north-net-portal/index.html`
- `north-net-portal/script.js`
- `feed-social/index.html`
- `feed-social/script.js`

### Etapa 2 — dados de perfil/norths

Arquivos entregues:

- `north-perfis-norths.sql`
- `north-dados-arquivos.zip`
- `north-dados-codigos-completos.txt`
- `north-dados-passo-a-passo.md`

O ZIP contém quatro arquivos de aplicação, SQL e guia. Os quatro arquivos estão listados na seção 11.

**Ordem entre versões:** a etapa 2 substitui `north-auth.js`, o HTML do feed e o script do feed da etapa 1, além de adicionar `north-banco.js`. Os arquivos de login/portal da etapa 1 continuam necessários. Não reaplicar o pacote antigo inteiro por cima da etapa 2 sem comparar as diferenças.

Nenhum dos ZIPs representa o site inteiro: os CSS, a Estante, recursos existentes e outras alterações feitas no projeto devem ser preservados.

Os TXT contêm seções completas para copiar e colar, porque arquivos JavaScript já tiveram problema para abrir na interface de entrega. Cada seção corresponde a um arquivo; não colar o TXT inteiro em um único script nem copiar os marcadores.

**Fonte prioritária para continuidade:** arquivos atuais do repositório/notebook. Os pacotes documentam a base entregue e não devem sobrescrever cegamente modificações posteriores.

## 17. Validações que já ocorreram e seus limites

### Autenticação

Foram registrados 17 testes de fluxo com respostas do Supabase simuladas: validação de usuário, bloqueio sem sessão, recarga, separação por conta, associação de dados legados, logout, troca de sessão, cadastro, confirmação, recuperação de senha e erros.

### Dados da etapa 2

- 13 testes com PostgreSQL local via PGlite, incluindo esquema, reaplicação, permissões, duas contas, importação, limites, curtidas e exclusão.
- 11 testes de integração entre frontend/DOM e PostgreSQL local, com adaptador de chamadas da API.
- Regressão dos 17 testes de autenticação com o carregador atualizado.
- Verificação de sintaxe dos três JavaScripts atualizados.
- Conferência de 180 IDs únicos no HTML do feed e das referências literais de elementos/scripts.
- Conferência do ZIP e dos códigos completos do TXT.
- Reprodução local do erro de trecho incompleto e sucesso do SQL integral em banco vazio.

Nos testes locais, o ambiente de Auth foi simulado. Isso não constitui teste completo contra o projeto Supabase hospedado.

Não houve alteração automática de contas/tabelas remotas pelo assistente, nem comprovação completa da migração real após a última orientação. Também não houve revisão visual completa em navegador real com os CSS atuais ou revisão móvel.

## 18. Bugs históricos e pontos de atenção

| Situação | Registro para quem continuar |
| --- | --- |
| Menu, guestbook e grupos pararam após mudanças de mídia | Houve correção e entrega de arquivos completos; a usuária confirmou uma base funcionando antes de seguir ao banco. Preservar essa base e verificar regressões após novos patches. |
| `null.addEventListener` em elementos removidos | Já interrompeu todo o script, incluindo temas. Conferir IDs existentes; referências antigas como qnEvents/qnGames foram um problema histórico. |
| Formulário de grupo não abria/edição ausente | Era o bloqueio do contexto de setembro; a base entregue posterior contém criação, edição, detalhe, membros e chat. Não tratar o contexto antigo como estado atual. |
| Mensagem de chat só aparecia depois de novo envio | A base entregue renderiza ao abrir o chat. Retestar recarga e reentrada. |
| Norths duplicado/layout quebrado | Houve ajustes de estrutura e remoção do título repetido. Validar HTML e CSS antes de novas mudanças. |
| Mood e botões fora do quadro | Histórico de aninhamento/estrutura; conferir fechamento de elementos e seletores. |
| Sidebar com espaçamento incorreto | Pendência descrita em 17/10; corrigida apenas por contorno com `!important`, causa a investigar. |
| Erro 42P01 no SQL | Causa confirmada: script colado a partir do meio. Execução integral real ainda a confirmar. |
| Arquivo JS não abria para copiar | Usar a alternativa TXT completo; não presumir erro no código apenas pelo visualizador. |
| “Sumiram meus dados” ao trocar endereço/conta | Conferir origem, navegador, conta e namespace antes de limpar qualquer coisa. |

## 19. Pendências e ordem de continuidade

### Prioridade imediata — fechar a etapa atual

1. Obter/conferir os arquivos atuais do repositório, especialmente HTML/CSS/JS do feed, `north-auth.js`, eventual `north-banco.js` e SQL.
2. Conferir o resultado do SQL completo e a existência das tabelas/funções/políticas.
3. Aplicar a etapa 2 somente onde ainda faltar, preservando mudanças posteriores.
4. Abrir o feed com a conta existente e verificar as linhas no Table Editor.
5. Alterar perfil/mood, publicar texto, recarregar, sair/entrar e conferir persistência.
6. Conferir textos em outro navegador/dispositivo; explicar que as fotos ainda são locais.
7. Testar outra conta para confirmar isolamento; nunca usar dados reais de outra pessoa como teste sem autorização.

### Próxima fase — fotos

- Definir a estratégia e o bucket de Storage a partir do ambiente real.
- Upload, leitura e exclusão ligados ao ID da pessoa autenticada.
- Política de acesso compatível com visibilidade do perfil/conteúdo.
- Validação de formato, tamanho e orçamento no servidor.
- Transferência das fotos locais existentes com manutenção de vínculo ao perfil/post.
- Confirmar arquivo/registro remoto antes de eliminar cópia local.
- Tratar substituição, falha de rede, arquivos órfãos e mudança de dispositivo.
- Não adotar expiração automática nem novos limites sem decisão da usuária.

### Depois — rede entre pessoas

- Visibilidade real dos perfis e norths.
- Amizades, presença e diretório/Explore.
- Grupos, membros e permissões de proprietário.
- Chat com autoria real, edição/exclusão autorizadas e entrega entre dispositivos; avaliar atualização em tempo real quando necessário.
- Guestbook autenticado.
- Memories e preferências conforme a privacidade desejada.
- Exclusão real de conta e respectivos dados.

### Acabamento e áreas ainda abertas

- Corrigir a causa do conflito de CSS da sidebar.
- Revisar versão móvel: colunas, navegação, modais, chat, mídia, teclado e áreas de toque.
- Playlist com busca de música e north.fm tocando áudio real; atualmente são majoritariamente visuais/estáticos.
- Deezer foi mencionada como possibilidade em um contexto anterior, mas disponibilidade da API, credenciais e condições não foram verificadas nesta atualização. Não tratar como integração pronta ou acesso gratuito garantido.
- Signals, favoritos como funcionalidade e Explore real continuam pendentes.
- Toggles de perfil privado e notificações ainda não comprovam aplicação real dessas preferências.
- Estante permanece um projeto separado/pausado.
- Eventual simplificação das funções repetidas de abrir/fechar views é uma sugestão, não uma refatoração já realizada.

### Beta fechado

A intenção discutida é começar com aproximadamente **20–30 usuários**; houve cenários de crescimento por volta de 100 pessoas, não uma capacidade garantida.

Antes de convidar testers:

- Definir como o cadastro será restrito: convites/lista autorizada ou mecanismo equivalente verificado no servidor.
- Não depender de um contador ou bloqueio em JavaScript/localStorage para limitar participantes.
- Conferir envio de e-mails, recuperação de senha e URLs do ambiente publicado.
- Confirmar permissões entre contas e regras de mídia na nuvem.
- Ter backup dos dados e acompanhar uso/erros.
- Definir hospedagem/endereço do site; não há configuração de produção confirmada neste documento.

O limite de 20–30 participantes ainda não foi implementado. Preços/cotas dos provedores não são congelados por este contexto; conferir valores vigentes quando uma decisão depender disso.

## 20. Como trabalhar com a usuária

- Geovanna é iniciante e está aprendendo com HTML, CSS e JavaScript puro.
- Explicar de forma prática o que muda, por quê e onde colar.
- Informar pasta e nome exatos; portal e feed têm arquivos homônimos.
- Para pequenas mudanças, fornecer um bloco bem delimitado. Para correções extensas ou com dependências, fornecer arquivos completos coerentes entre si.
- Evitar dezenas de substituições dispersas que deixem um arquivo pela metade.
- Quando entregar arquivos completos, manter alternativa TXT e, quando útil, ZIP com os caminhos corretos.
- Não usar reticências como substituto de código necessário em um arquivo anunciado como completo.
- Fazer mudanças pequenas e verificáveis; não reconstruir a aplicação sem necessidade.
- Preservar temas, modais, grupos, guestbook e dados antigos.
- Não reintroduzir comentários/Reposts ou itens removidos porque aparecem num resumo antigo.
- Não pedir senhas, chave secret ou service_role para colocar no cliente.
- Não afirmar que uma etapa foi aplicada/testada no ambiente real sem evidência.
- Se houver incerteza sobre o código, pedir os arquivos atuais ou inspecionar o repositório antes de produzir uma substituição destrutiva.

Padrões de código existentes: variáveis/IDs em português e camelCase; classes CSS em kebab-case; funções `renderX()`; DOM manual; modais com `.overlay` e `.show`. Preservar o padrão salvo quando uma mudança tiver motivo concreto.

## 21. Levar o projeto para outra plataforma

Guardar fora desta conversa:

1. Este Markdown.
2. A pasta completa do projeto atual, incluindo CSS, imagens/recursos e Estante.
3. O repositório Git com commits enviados e a URL real anotada.
4. Os pacotes de autenticação e da etapa 2, caso as alterações ainda não estejam consolidadas no repositório.
5. O SQL completo aplicado/pendente e qualquer migração posterior.
6. A exportação local `meus-dados-northnet.json` e as fotos que ainda dependem do navegador.
7. A capa do portal e outros dados não cobertos pelo exportador, se quiser preservá-los.
8. Informações de configuração pública do ambiente e um backup/exportação do banco quando houver dados remotos que precisem ser preservados.

Fazer backup/exportação não exige apagar os dados existentes. Não limpar o navegador durante essa transferência.

Este documento usa caminhos relativos e nomes de arquivo, sem depender de links temporários da conversa. Ele pode ser aberto em editor de texto, VS Code ou outra plataforma que aceite Markdown. Anexar também os arquivos reais quando a tarefa depender do código.

### Texto para iniciar em outra IA

> Estou continuando o North.net, uma rede social em HTML/CSS/JavaScript puro com Supabase Auth. Leia este contexto inteiro e os arquivos atuais que eu anexar. Preserve a identidade nostálgica, os dados existentes e o layout desktop de três colunas, preparando a adaptação móvel sem reiniciar o projeto. A etapa 2 de perfil/norths foi entregue e testada localmente, mas a execução completa no meu Supabase ainda precisa ser confirmada; o último erro veio de SQL incompleto. Primeiro confira o estado real, depois continue em etapas pequenas. Não trate recursos locais como uma rede multiusuário pronta. Ao entregar correções extensas, envie os arquivos completos e diga exatamente onde cada um fica.

### Registro para atualizar após cada sessão

| Campo | Preencher na próxima continuidade |
| --- | --- |
| Data | |
| Arquivos alterados | |
| Commit/branch e URL do repositório | |
| SQL aplicado e resultado | |
| Fluxos testados no navegador real | |
| Dados transferidos para a nuvem | |
| Pendências/erros restantes | |
| Próximo passo combinado | |

## 22. Fontes consideradas nesta atualização

- Conversa de desenvolvimento e decisões fornecidas pela usuária até este pedido.
- `NORTH_NET_PROJECT_CONTEXT.md`, versão anterior de 23/09/2026.
- `north-supabase-passo-a-passo.md`, entrega de autenticação de 10/10.
- `north-dados-passo-a-passo.md`, `north-dados-codigos-completos.txt` e `north-perfis-norths.sql`, entrega de 14/10.
- `Texto colado(3).txt` e `Texto colado(4).txt`, contextos adicionados em 17/10.
- SQL parcial colado pela usuária, diagnóstico confirmado e SQL completo reenviado nesta conversa.

Os contextos de 17/10 contêm trechos históricos que não correspondem às decisões/entregas mais específicas: Favorites na barra, apagar conta/limpeza, ausência de tratamento de erro e árvore sem `north-auth.js`. Este documento corrige essas inconsistências, preservando como pendente a confirmação de instalação no código atual.

**Limite desta atualização:** não houve acesso ao repositório atual nem ao painel autenticado do Supabase em 19/10. Informações sem confirmação estão marcadas para que a próxima plataforma possa continuar com segurança e evidência.
