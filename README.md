`# Suíte de Integração Bitrix24

Este projeto é uma suíte de integração robusta projetada para conectar e estender as funcionalidades do Bitrix24. O coração do sistema é uma API de serviço que atua como um intermediário seguro entre o Bitrix24 e vários clientes, como um painel web, extensões de navegador e aplicativos móveis.

O MVP (Produto Mínimo Viável) atual estabelece o fluxo de autenticação OAuth 2.0 e fornece uma API básica para interagir com as entidades do CRM do Bitrix24.

Tecnologias Utilizadas
Backend (API Service):

Node.js

Express.js

TypeScript

Frontend (Web Dashboard):

HTML5

CSS3

JavaScript (Vanilla)

Banco de Dados:

Supabase (PostgreSQL)

Ambiente de Desenvolvimento:

VS Code

Live Server (Extensão VS Code)

mkcert (para certificados SSL locais)

Estrutura do Projeto (Monorepo)
Este repositório utiliza uma estrutura de monorepo, onde múltiplos subprojetos (pacotes) coexistem em um único repositório.

/packages/api-service: O backend e coração do sistema. É a única parte que se comunica diretamente com o Bitrix24 e o banco de dados.

/packages/web-dashboard: O frontend MVP, um painel de controle para interagir com a api-service.

/packages/chrome-extension/: (Futuro) Placeholder para a extensão do Chrome.

/packages/flutter-app/: (Futuro) Placeholder para o aplicativo móvel.

Guia de Instalação e Configuração
Siga estes passos detalhadamente para configurar e rodar o ambiente de desenvolvimento em sua máquina local.

Pré-requisitos
Antes de começar, garanta que você tenha os seguintes softwares instalados:

Node.js (versão LTS recomendada)

npm (geralmente instalado com o Node.js)

(https://code.visualstudio.com/)

Git

Extensão VS Code:(https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)

mkcert: Uma ferramenta para gerar certificados SSL locais. A forma mais fácil de instalar no Windows é usando o Chocolatey:powershell
choco install mkcert


Passo 1: Clonar o Repositório
Bash

git clone <URL_DO_SEU_REPOSITORIO>
cd bitrix24-integration-suite
Passo 2: Configurar o Backend (api-service)
Navegue até a pasta da API:

Bash

cd packages/api-service
Instale as dependências:

Bash

npm install
Crie o arquivo de variáveis de ambiente. Copie o arquivo de exemplo:

Bash

# No Windows (prompt de comando)
copy.env.example.env
Este arquivo .env conterá todas as suas chaves secretas e será ignorado pelo Git.

Passo 3: Configurar o Banco de Dados (Supabase)
Crie uma conta e um novo projeto no(https://supabase.com).

No seu projeto, vá para o SQL Editor.

Execute o seguinte script SQL para criar as tabelas necessárias:

SQL

-- Tabela para gerenciar os "inquilinos"
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Tabela para armazenar as credenciais de instalação do Bitrix24
CREATE TABLE b24_installations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  member_id TEXT NOT NULL UNIQUE,
  access_token TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Tabela para os usuários externos (para o futuro)
CREATE TABLE external_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name TEXT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  bitrix_contact_id INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Inserir o primeiro tenant (sua empresa)
INSERT INTO tenants (name) VALUES ('Minha Empresa');
Vá para Project Settings > API e copie os seguintes valores para preencher no seu arquivo .env posteriormente:

Project URL (será o SUPABASE_URL)

Project API Keys > anon public (será o SUPABASE_ANON_KEY)

Passo 4: Configurar o Ambiente Local (Hosts e SSL)
Para que o Bitrix24 possa se comunicar com seu servidor local de forma segura (HTTPS), precisamos configurar um domínio local.

Editar o Arquivo hosts:

Atenção: Este passo requer permissões de administrador.

Clique no menu Iniciar, digite "Bloco de Notas", clique com o botão direito e selecione "Executar como administrador".

No Bloco de Notas, vá em Arquivo > Abrir.

Navegue até C:\Windows\System32\drivers\etc.

Mude o filtro de arquivos para "Todos os arquivos (*.*)".

Abra o arquivo hosts.

Adicione a seguinte linha no final do arquivo:

127.0.0.1   bitrix-dev.local
Salve e feche o arquivo.

Gerar Certificado SSL com mkcert:

Abra um terminal (PowerShell ou Prompt de Comando).

Execute este comando uma única vez para instalar a autoridade de certificação local:

Bash

mkcert -install
Navegue no terminal até a pasta packages/api-service.

Execute o comando para gerar os arquivos de certificado:

Bash

mkcert bitrix-dev.local
Isso criará os arquivos bitrix-dev.local.pem e bitrix-dev.local-key.pem dentro da pasta api-service.

Passo 5: Configurar a Aplicação no Bitrix24
Acesse sua conta Bitrix24 como administrador.

Vá para Aplicativos > Recursos do desenvolvedor > Outro > Aplicação local.

Preencha o formulário com os seguintes valores exatos:

Tipo de Aplicativo: Servidor

Seu caminho do manipulador: https://bitrix-dev.local:3000

Caminho de instalação inicial: https://bitrix-dev.local:3000/auth/bitrix24/callback

Permissões: Para o MVP, marque apenas CRM (crm).

Salve a aplicação. Copie o ID do cliente e a Chave do cliente para o seu arquivo .env.

Passo 6: Preencher o Arquivo .env
Agora, abra o arquivo packages/api-service/.env e preencha todas as variáveis com os valores que você coletou:

Ini, TOML

# Credenciais da Aplicação Bitrix24
B24_CLIENT_ID=seu_id_de_cliente_aqui
B24_CLIENT_SECRET=sua_chave_secreta_aqui
B24_REDIRECT_URI=[https://bitrix-dev.local:3000/auth/bitrix24/callback](https://bitrix-dev.local:3000/auth/bitrix24/callback)

# Credenciais do Supabase
SUPABASE_URL=sua_url_de_projeto_supabase_aqui
SUPABASE_ANON_KEY=sua_chave_anon_public_supabase_aqui

# Configuração do Servidor
PORT=3000

# ID do Tenant (obtenha no Supabase com 'select id from tenants;')
TENANT_ID=seu_id_de_tenant_aqui
Passo 7: Rodando a Aplicação
Iniciar o Backend:

Abra um terminal na pasta packages/api-service.

Execute o comando:

Bash

npm run dev
Você deverá ver a mensagem: Servidor HTTPS rodando em https://bitrix-dev.local:3000

Iniciar o Frontend:

No VS Code, abra a pasta raiz do projeto (bitrix24-integration-suite).

Navegue até o arquivo packages/web-dashboard/index.html.

Clique com o botão direito no arquivo e selecione "Open with Live Server".

Seu navegador abrirá a página do painel.

Agora o sistema está pronto para ser usado. Siga as instruções na página para se conectar ao Bitrix24 e buscar os dados.