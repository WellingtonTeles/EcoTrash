# Arquitetura recomendada - Android nativo

## Decisao de stack

Para evitar conflitos e reduzir complexidade do MVP:

- Plataforma: Android nativo
- Linguagem: Kotlin
- UI: Jetpack Compose
- Arquitetura: MVVM + Repository + UseCases (clean leve)
- Dados remotos: Firestore
- Cache offline: Room
- Autenticacao: Firebase Auth
- Mapas: Google Maps Compose
- Geolocalizacao: FusedLocationProviderClient
- DI: Hilt
- Sync: WorkManager

## Camadas

- `ui`: telas Compose e componentes visuais.
- `viewmodel`: estado da tela com `StateFlow`.
- `domain`: regras de negocio e use cases.
- `data`: repositorios, fontes remotas (Firestore) e locais (Room).

## Modelo de dados (Firestore)

Colecao: `pontos`

Campos sugeridos:

- `id: string`
- `nome: string`
- `endereco: string`
- `latitude: number`
- `longitude: number`
- `geohash: string`
- `categorias: string[]`
- `horario: string | null`
- `status: "pendente" | "aprovado" | "rejeitado"`
- `criadoPor: string`
- `reviewedBy: string | null`
- `motivoRejeicao: string | null`
- `dataCriacao: timestamp`
- `updatedAt: timestamp`

## Modelo local (Room)

Tabela `pontos_cache`:

- mesmos campos do Firestore relevantes para leitura
- `dataExpiracao: long`
- indice por `categoria` e `geohash` para consulta rapida

## Sincronizacao

- Na abertura do app: buscar por proximidade + categorias ativas.
- Se online: atualizar cache local e renovar TTL.
- Se offline: fallback para Room.
- Job de sync periodico via WorkManager.

## Regras de seguranca (alto nivel)

- Usuario anonimo/autenticado: leitura de pontos `aprovado`.
- Usuario autenticado: cria ponto apenas `status = pendente`.
- Moderador/admin: pode alterar status e campos de revisao.

## Nao-funcionais para MVP

- Tempo de abertura alvo: <= 3s em device medio.
- p95 de resposta para busca local: <= 200ms com cache.
- Observabilidade: Crashlytics + eventos de funil (busca, clique em marcador, cadastro enviado).
