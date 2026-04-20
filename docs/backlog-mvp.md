# Backlog MVP - EcoTrash

## Epic 1 - Fundacao tecnica

### Historia 1.1 - Setup do projeto Android
Como desenvolvedor, quero iniciar o projeto com Compose, Hilt e modulos base para acelerar o desenvolvimento.

Criterios de aceite:
- Projeto compila e abre em emulador.
- Estrutura modular criada conforme documento de modulos.
- CI basica executa build debug.

### Historia 1.2 - Configuracao Firebase
Como desenvolvedor, quero integrar Firebase Auth e Firestore para autenticacao e dados remotos.

Criterios de aceite:
- App conecta ao projeto Firebase correto.
- Login por Google e email/senha funcionando.
- Colecao `pontos` acessivel com regras de seguranca iniciais.

## Epic 2 - Descoberta de pontos

### Historia 2.1 - Mapa na tela inicial
Como usuario, quero ver o mapa na home para iniciar minha busca rapidamente.

Criterios de aceite:
- Home mostra mapa ocupando cerca de 70% da tela.
- Botao "Ver pontos proximos" centraliza na localizacao do usuario.
- Permissoes de localizacao tratadas com estado de erro/negacao.

### Historia 2.2 - Busca por tipo de residuo
Como usuario, quero buscar por categoria para filtrar pontos no mapa.

Criterios de aceite:
- Campo de busca aceita termos como "pilhas", "vidro", "oleo".
- Lista de categorias com icones disponivel.
- Mapa atualiza marcadores conforme filtro ativo.

### Historia 2.3 - Detalhe do ponto no mapa
Como usuario, quero ver detalhes do ponto para decidir onde descartar.

Criterios de aceite:
- Clique em marcador abre bottom sheet.
- Exibe nome, endereco, categorias e horario.
- Botao "Abrir no Google Maps" abre app externo com rota.

## Epic 3 - Cadastro colaborativo

### Historia 3.1 - Cadastro de novo ponto
Como usuario autenticado, quero cadastrar um novo ponto para ampliar a base.

Criterios de aceite:
- Formulario com nome, endereco, categorias e horario.
- Endereco com suporte a busca/autocomplete (Places API).
- Registro criado com status `pendente`.

### Historia 3.2 - Meus pontos
Como usuario, quero acompanhar meus cadastros para saber aprovacao.

Criterios de aceite:
- Tela de perfil lista pontos por status.
- Exibe total aprovado e pendente.
- Estatistica simples de contribuicao.

## Epic 4 - Offline e sincronizacao

### Historia 4.1 - Cache local com Room
Como usuario, quero acessar pontos mesmo sem internet.

Criterios de aceite:
- Entidade local `pontos_cache` com TTL (`dataExpiracao`).
- Leitura do cache quando sem rede.
- Indicador visual de dados offline.

### Historia 4.2 - Sincronizacao automatica
Como sistema, quero sincronizar dados para manter informacao atualizada.

Criterios de aceite:
- Sync ao abrir app e em background com WorkManager.
- Retry com backoff em falhas de rede.
- Atualizacao incremental por `updatedAt`.

## Epic 5 - Seguranca e qualidade

### Historia 5.1 - Regras de seguranca Firestore
Como admin, quero evitar alteracoes indevidas nos dados.

Criterios de aceite:
- Usuario comum cria ponto apenas como `pendente`.
- Apenas perfil moderador altera status para `aprovado`/`rejeitado`.
- Campos sensiveis validados por regra.

### Historia 5.2 - Qualidade minima de release
Como equipe, quero evitar regressao em funcionalidades criticas.

Criterios de aceite:
- Testes unitarios em ViewModels principais.
- Testes instrumentados de fluxos essenciais (login, mapa, busca).
- Crashlytics ativo em build de homologacao.
