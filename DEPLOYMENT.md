# Como pôr o site da IBTM online, grátis

Este guia assume zero conhecimento prévio de cada serviço — só vai passo a
passo. O projecto tem duas partes que vivem em sítios diferentes:

- **Frontend** (o que os visitantes veem) → um site estático, feito com Vite
- **Backend** (a lógica, a base de dados, o login) → um servidor Java (Spring Boot)

E ainda uma terceira peça à parte: a **base de dados** (PostgreSQL).

## O que já preparei no código

Antes o projecto tinha o endereço do backend (`localhost:8090`) e da base de
dados escritos directamente no código — funcionava na tua máquina, mas nunca
funcionaria depois de publicado, porque "localhost" só existe no computador
onde o código está a correr. Mudei isto para vir de variáveis de ambiente
(configuração que cada serviço de alojamento te deixa definir), com o valor
antigo como reserva para continuares a conseguir correr tudo localmente sem
mudar nada.

Ficheiros que mudei:
- `frontend/src/api/api.js` e `uploads.js` — endereço do backend vem de `VITE_API_URL`
- `backend/.../application.yaml` — base de dados vem de `DATABASE_URL`/`DATABASE_USERNAME`/`DATABASE_PASSWORD`, porta vem de `PORT`, origens de CORS vêm de `CORS_ALLOWED_ORIGINS`
- `backend/.../CorsConfig.java` — lê essas origens em vez de as ter fixas
- Acrescentei um `Dockerfile` ao backend, para poder correr em qualquer serviço que aceite Docker
- Corrigi 8 mensagens de erro da Administração que mencionavam "localhost:8090" directamente

## ⚠️ O único aviso sério antes de avançares

A Administração guarda fotos e vídeos carregados (galeria, cartões, etc.)
numa pasta chamada `uploads/`, directamente no disco do servidor. A
**maior parte dos planos gratuitos de alojamento apagam essa pasta sempre
que o servidor reinicia** (e um servidor gratuito reinicia com frequência —
sempre que adormece por inactividade, por exemplo).

Para uma demonstração à equipa, isto não chega a ser grave — o site funciona
todo, login incluído, só os ficheiros carregados depois do deployment podem
desaparecer num reinício. Para um site definitivo, mais à frente, a correcção
própria é mudar esse armazenamento para um serviço feito para isso (ex:
Cloudflare R2, que também tem um plano gratuito generoso) — fica anotado
como próximo passo, não é urgente agora.

---

## Passo 1 — A base de dados (Neon, grátis)

1. Cria conta em **[neon.tech](https://neon.tech)** (dá para entrar com GitHub/Google)
2. Cria um projecto novo — nome sugerido: `ibtm-web`
3. Neon mostra-te logo um "Connection string", parecido com:
   `postgresql://utilizador:palavra-passe@ep-qualquer-coisa.aws.neon.tech/neondb?sslmode=require`
4. **Guarda esse endereço** — vais precisar dele no Passo 2. Repara que já
   vem com utilizador e palavra-passe incluídos, não precisas de mais nada

## Passo 2 — O backend (Render, grátis)

1. Cria conta em **[render.com](https://render.com)** (entra com GitHub — o
   teu código vai ter de estar num repositório do GitHub para isto funcionar;
   se ainda não está, é só criar um repositório novo e enviar a pasta
   `backend/` para lá)
2. No painel do Render: **New → Web Service**
3. Liga o teu repositório do GitHub
4. Configuração:
   - **Root Directory**: `backend` (se o repositório tiver frontend e
     backend juntos, como neste projecto)
   - **Runtime**: `Docker` (o Render encontra o `Dockerfile` sozinho)
   - **Instance Type**: `Free`
5. Em **Environment Variables**, adiciona estas quatro:
   | Nome | Valor |
   |---|---|
   | `DATABASE_URL` | o endereço todo que copiaste do Neon, mas trocando `postgresql://` por `jdbc:postgresql://` no início |
   | `DATABASE_USERNAME` | o utilizador que vem no endereço do Neon |
   | `DATABASE_PASSWORD` | a palavra-passe que vem no endereço do Neon |
   | `CORS_ALLOWED_ORIGINS` | o endereço do teu frontend (view Passo 3 — se ainda não o tens, volta aqui depois e actualiza) |

   Opcional, para as notificações por e-mail funcionarem:
   `MAIL_USERNAME` e `MAIL_PASSWORD` (a "palavra-passe de aplicação" da Gmail,
   não a palavra-passe normal da conta).

6. Clica em **Create Web Service** — a primeira vez demora uns minutos (está
   a compilar o Java). No fim, o Render dá-te um endereço tipo
   `https://ibtm-backend.onrender.com` — **guarda este endereço**, é o que
   vais usar no Passo 3.

**Nota sobre o plano gratuito do Render**: o servidor "adormece" depois de
15 minutos sem pedidos, e demora uns 30-50 segundos a acordar no pedido
seguinte. Para uma equipa a rever o site, isto só significa que a primeira
vez que alguém abre o site depois de uma pausa, demora um bocadinho mais —
depois disso fica rápido normalmente.

## Passo 3 — O frontend (Vercel, grátis)

1. Cria conta em **[vercel.com](https://vercel.com)** (entra com GitHub)
2. **Add New → Project**, liga o mesmo repositório
3. Configuração:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Vercel costuma detectar "Vite" sozinho
4. Em **Environment Variables**, adiciona:
   | Nome | Valor |
   |---|---|
   | `VITE_API_URL` | o endereço do backend que guardaste no Passo 2 (ex: `https://ibtm-backend.onrender.com`) — **sem** `/api` no fim, isso o código já acrescenta sozinho |
5. **Deploy** — em 1-2 minutos tens um endereço tipo
   `https://ibtm-web.vercel.app`

## Passo 4 — Fechar o círculo

Volta ao Render (Passo 2) e actualiza a variável `CORS_ALLOWED_ORIGINS` com
o endereço que o Vercel te deu (ex: `https://ibtm-web.vercel.app`) — sem
isto, o backend recusa os pedidos do frontend por segurança (é o que
protege o site de qualquer outra página andar a chamar a tua API). Grava, e
o Render reinicia sozinho com o valor novo.

## Passo 5 — Confirmar que está tudo a funcionar

Nesta ordem:
1. Abre o endereço do Vercel — o site deve aparecer normalmente
2. Abre `/dev` e `/kukura` — devem funcionar da mesma forma
3. Vai a `/login` — como é a primeira vez, deve pedir para criares o
   primeiro administrador (ecrã "Criar o primeiro administrador")
4. Cria essa conta, muda a palavra-passe quando pedido, e confirma que
   entras na Administração normalmente
5. Experimenta editar um texto (ex: em "Conteúdo do Site") e ver se a
   alteração aparece no site público
6. Experimenta carregar uma foto na Galeria — se aparecer, óptimo (mas
   lembra-te do aviso lá em cima sobre isto poder desaparecer num reinício)

Se algum destes passos falhar, o mais provável é a variável
`CORS_ALLOWED_ORIGINS` ainda não estar correcta, ou ter esquecido o `s` de
`https` nalgum dos endereços.

---

## Alternativas, se preferires

- **Backend**: em vez de Render, o **Fly.io** e o **Railway** também têm
  planos gratuitos ou quase-gratuitos e também aceitam o `Dockerfile` que
  já preparei — o processo é parecido.
- **Frontend**: em vez de Vercel, o **Netlify** e o **Cloudflare Pages**
  são igualmente bons e gratuitos para isto.
- **Base de dados**: em vez de Neon, o **Supabase** também oferece
  PostgreSQL grátis.

Nenhuma destas trocas pede alterações ao código — só muda onde clicas.
