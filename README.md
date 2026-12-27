# Atlas Build - site

Site bilíngue (PT/EN) da Atlas Build, com um chat de diagnóstico no lugar do formulário de contato.

## 🚀 Stack Técnica

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4 + `landing.css`
- **UI Components**: shadcn/ui (Radix UI)
- **Animations**: WebGL2 + CSS
- **i18n**: next-intl
- **Chat de diagnóstico**: React + Zod
- **Email**: Resend + React Email
- **Rate Limiting**: Upstash Redis
- **Analytics**: Vercel Analytics + Speed Insights
- **TypeScript**: Strict mode enabled

## ✨ Nuvem de pontos

Uma única nuvem (WebGL2, sem biblioteca) atravessa a página. Ela ocupa o
`<Stage shape="...">` mais perto do centro da tela e assume aquela forma.

- Formas: `src/lib/particle-shapes.ts`
- Motor: `src/components/landing/particle-stage.tsx`
- Respeita "reduzir movimento" e diminui os pontos em aparelho lento. Sem
  WebGL2, o conteúdo continua completo.

## 💬 Chat de diagnóstico

- Perguntas, ramificações, conta de horas e validação: `src/lib/diagnostic.ts`
- Textos: chave `chat` em `src/dictionaries/{pt,en}.json`
- Tela: `src/components/landing/diagnostic-chat.tsx`
- Envio por e-mail: `src/app/actions/send-diagnostic.ts`

O resultado aparece antes do pedido de contato, e as horas saem só do que a
pessoa respondeu. Nada é salvo nem enviado antes da última pergunta.

## 🌐 Funcionalidades i18n

- Detecção automática de idioma via `Accept-Language` header
- PT-BR ou PT → Português
- Demais idiomas → English
- Seletor manual de idioma no navbar
- URLs com prefixo de locale: `/pt/...` e `/en/...`

## 🔧 Configuração

### 1. Clonar e Instalar

```bash
git clone <repository-url>
cd atlasbuild-landpage
pnpm install
```

### 2. Configurar Variáveis de Ambiente

Copie `.env.example` para `.env.local`:

```bash
cp .env.example .env.local
```

Preencha as variáveis obrigatórias:

```env
# App
NEXT_PUBLIC_APP_URL=http://localhost:3002

# Resend (para o chat de diagnóstico)
RESEND_API_KEY=re_xxxxxxxxxxxxx
RESEND_FROM_EMAIL=onboarding@resend.dev  # Para testes use este
RESEND_TO_EMAILS=seu-email@gmail.com     # Seu email para receber contatos

# Upstash (rate limiting)
UPSTASH_REDIS_REST_URL=https://xxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=AxxxxxxxxxxxQ==
```

### 3. Rodar em Desenvolvimento

```bash
pnpm dev
```

Acesse http://localhost:3002

## 📧 Configurar Resend

### Para Desenvolvimento/Testes

Use o email de teste da Resend:

```env
RESEND_FROM_EMAIL=onboarding@resend.dev
RESEND_TO_EMAILS=seu-email@gmail.com
```

⚠️ **Importante**: Com `onboarding@resend.dev`, você só pode enviar para o email cadastrado na sua conta Resend.

### Para Produção

1. Criar conta em [resend.com](https://resend.com)
2. Adicionar e verificar domínio (ex: atlasbuild.com)
3. Gerar API Key
4. Adicionar em `RESEND_API_KEY`
5. Configurar `RESEND_FROM_EMAIL` com email verificado (ex: contato@atlasbuild.com)
6. Adicionar destinatários em `RESEND_TO_EMAILS` (separados por vírgula)

## 🛡️ Configurar Upstash Redis

1. Criar conta em [upstash.com](https://upstash.com)
2. Criar novo Redis database
3. Copiar `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`
4. Adicionar em `.env.local`

## 🎯 SEO

- **Metadata**: Títulos e descrições bilíngues
- **OpenGraph**: Imagens dinâmicas geradas via Vercel OG
- **Twitter Cards**: Configurado para summary_large_image
- **JSON-LD**: Schema.org Organization + Services
- **Sitemap**: Gerado dinamicamente com alternates de idioma
- **Robots.txt**: Configurado para permitir crawling

## 📱 Responsividade

- **Mobile-first**: Breakpoints 375px, 768px, 1440px
- **Menu Mobile**: Sheet com navegação completa
- **Grids Responsivos**: 1 col (mobile) → 2 cols (tablet) → 4 cols (desktop)
- **Timeline**: Scroll horizontal em mobile

## 🧪 Rate Limiting

- **Chat de diagnóstico**: 3 envios por hora por IP
- **Tecnologia**: Upstash Redis com sliding window
- **Se o Redis estiver fora do ar**, o envio segue sem limite (o erro vai para o log)

## 🚀 Deploy

### Vercel (Recomendado)

```bash
# Instalar Vercel CLI
npm install -g vercel

# Deploy
vercel
```

Configurar variáveis de ambiente no dashboard da Vercel.

#### Checklist de Verificação de Deploy (NOT_FOUND / DEPLOYMENT_NOT_FOUND)

1. Em **Project > Deployments**, promova o último deploy estável para produção.
2. Em **Project > Domains**, confirme que existe um domínio ativo ligado ao projeto.
3. Em **Project > Settings > Environment Variables**, configure `NEXT_PUBLIC_APP_URL` com o domínio de produção exato (ex: `https://seu-dominio.com` ou `https://atlasbuild-landpage.vercel.app`).
4. Faça um novo deploy após alterar variáveis de ambiente.
5. Valide as rotas em produção:
   - `/` redireciona para `/en`
   - `/en` responde `200`
   - `/pt` responde `200`
   - `/es` mostra página 404 da aplicação (não erro de deploy da Vercel)

### Outras Plataformas

O projeto é compatível com qualquer plataforma que suporte Next.js 16+:

- Netlify
- Railway
- Fly.io
- AWS Amplify

## 📦 Scripts Disponíveis

```bash
pnpm dev          # Desenvolvimento (porta 3002)
pnpm build        # Build de produção
pnpm start        # Servidor de produção
pnpm lint         # ESLint
pnpm format       # Prettier
pnpm test         # Vitest
pnpm test:e2e     # Playwright
```

## 🎨 Customização

### Cores

- Site: variáveis no topo de `src/app/[locale]/(public)/landing.css`
- Componentes `ui/`: `src/app/[locale]/globals.css`

### Copy

Edite os dicionários:

- [src/dictionaries/pt.json](src/dictionaries/pt.json)
- [src/dictionaries/en.json](src/dictionaries/en.json)

### Seções

Modifique [src/app/[locale]/(public)/page.tsx](<src/app/[locale]/(public)/page.tsx>)

## 📄 Licença

MIT

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/amazing-feature`)
3. Commit (`git commit -m 'Add amazing feature'`)
4. Push (`git push origin feature/amazing-feature`)
5. Abra um Pull Request

---

Desenvolvido com ❤️ pela AtlasBuild
