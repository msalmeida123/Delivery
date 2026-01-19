# 🚀 Delivery Admin Panel

Painel administrativo completo para gestão de delivery com integração WhatsApp.

## 📋 Funcionalidades

- ✅ Dashboard com métricas em tempo real
- ✅ Gestão de pedidos com status
- ✅ Cardápio com categorias e produtos
- ✅ Zonas de entrega com taxas
- ✅ Configurações do restaurante
- ✅ Integrações (WhatsApp, Supabase, n8n)

## 🐳 Deploy com Docker Swarm

### Pré-requisitos

- Docker Swarm configurado
- Traefik rodando como ingress
- Rede `traefik-public` criada

### Deploy via Portainer

1. Acesse o Portainer
2. Vá em **Stacks** → **Add Stack**
3. Configure:
   - **Name**: `delivery-admin`
   - **Repository URL**: `https://github.com/SEU-USUARIO/delivery-admin`
   - **Reference**: `main`
   - **Compose path**: `docker-compose.yml`

4. Adicione as variáveis de ambiente:
   ```
   DOMAIN=delivery.seudominio.com.br
   ```

5. Clique em **Deploy the stack**

### Deploy Manual

```bash
# Clone o repositório
git clone https://github.com/SEU-USUARIO/delivery-admin.git
cd delivery-admin

# Configure o domínio
export DOMAIN=delivery.seudominio.com.br

# Deploy
docker stack deploy -c docker-compose.yml delivery-admin
```

## 🔧 Desenvolvimento Local

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Build para produção
npm run build
```

## 🔗 Integrações

### n8n Workflows

Configure os IDs dos workflows na aba "Integrações":
- Workflow de Atendimento
- Workflow de Cardápio
- Workflow de Carrinho
- Workflow de Pedidos

### WhatsApp API

Suporta:
- WaSenderAPI
- Evolution API

### Supabase

Configure a URL e Service Role Key para persistência dos dados.

## 📄 Licença

MIT
