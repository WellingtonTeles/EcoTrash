# EcoTrash App

Aplicativo mobile para ajudar usuarios a encontrar o ponto de descarte correto por tipo de residuo e por localizacao.

## Conteudo inicial criado

- `docs/backlog-mvp.md`: epicos, historias e criterios de aceite.
- `docs/arquitetura-android.md`: arquitetura recomendada e decisoes tecnicas.
- `docs/roadmap-10-semanas.md`: plano de entrega em fases.
- `docs/estrutura-modulos.md`: estrutura inicial de pastas e modulos.
- `android/`: arvore inicial para projeto Android nativo.

## Stack recomendada para MVP

- Kotlin + Jetpack Compose
- MVVM + Repository + UseCases (clean leve)
- Firebase Auth + Firestore
- Room (cache offline)
- Google Maps Compose + FusedLocationProviderClient
- Hilt para injecao de dependencia
- WorkManager para sincronizacao

## Proximo passo imediato

1. Abrir Android Studio e criar projeto base em `android/`.
2. Aplicar a estrutura de modulos definida em `docs/estrutura-modulos.md`.
3. Implementar primeiro fluxo: Home + Mapa + Pontos proximos.

## Backend MySQL (Hostinger)

Foi adicionado um backend Node.js com CRUD completo integrado a MySQL remoto.

- Codigo: `backend/`
- Schema: `backend/sql/schema.sql`
- Seed: `backend/sql/seed.sql`
- Guia Hostinger: `docs/mysql/hostinger-mysql-setup.md`
- Guia API: `docs/mysql/api-crud.md`

Comandos principais:

```bash
cd backend
cp .env.example .env
npm install
npm run test:db
npm run start
```
