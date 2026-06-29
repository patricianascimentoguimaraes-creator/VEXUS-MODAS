# Vexus Modas

Sistema de loja com:
- Vitrine (`index.html`)
- Painel admin (`admin.html`)
- Backend Node/Express (`server.js`) para produtos e upload de imagens

## ✅ Pronto para hospedar no GitHub

Este projeto já está preparado para subir no GitHub com:
- `.gitignore` configurado
- estrutura de uploads preservada via `.gitkeep`
- porta do servidor em `3030`

---

## Requisitos

- Node.js 18+ (recomendado)

## Instalação local

```bash
npm install
npm run start
```

Servidor:
- `http://localhost:3030`

Páginas:
- Loja: `http://localhost:3030/`
- Admin: `http://localhost:3030/admin.html`

---

## Estrutura principal

- `index.html` → vitrine da loja
- `admin.html` → painel administrativo
- `server.js` → API + arquivos estáticos + upload
- `products-db.js` → persistência local (IndexedDB/localStorage) e normalização
- `data/products.json` → persistência no backend
- `uploads/products/` → imagens enviadas

---

## Categorias configuradas

O sistema está padronizado com:

- `feminina` (Linha Feminina)
- `urban`
- `luxe`

Compatibilidade legada automática em `products-db.js`:
- `feminino` → `feminina`
- `masculino` → `urban`
- `acessorios` → `luxe`

---

## Endpoints API

### Listar produtos
`GET /api/products`

### Salvar produtos (array completo)
`POST /api/products`
Body JSON (array de produtos)

### Upload de imagem
`POST /api/upload` (multipart/form-data)
Campo: `image`

---

## Deploy no GitHub (passo a passo)

```bash
git init
git add .
git commit -m "feat: loja vexus pronta para deploy no github"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/SEU_REPO.git
git push -u origin main
```

---

## Observações importantes

- O diretório `uploads/products/` está no `.gitignore` (somente `.gitkeep` versionado).
- Em produção, configure armazenamento persistente para imagens e banco real (se necessário).
- Para hospedagem em serviços como Render/Railway, basta usar:
  - Build: `npm install`
  - Start: `npm run start`
