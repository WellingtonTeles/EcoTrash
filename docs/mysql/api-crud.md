# API CRUD - EcoTrash (MySQL)

Base URL local: `http://localhost:3000`

## Healthcheck

- `GET /api/health`

Resposta esperada:

```json
{
  "status": "ok",
  "database": "connected"
}
```

## Categorias

- `GET /api/categories`

## Pontos de coleta

- `GET /api/points`
- `GET /api/points/:id`
- `POST /api/points`
- `PUT /api/points/:id`
- `DELETE /api/points/:id`

### Filtros suportados em listagem

- `category` (slug)
- `search` (nome/endereco)
- `status` (`pending|approved|rejected`)
- `lat`, `lng`, `radiusKm` (busca por proximidade)
- `limit`

### Exemplo create

`POST /api/points`

```json
{
  "name": "Ecoponto Vila Mariana",
  "address": "Rua Exemplo, 100 - Sao Paulo",
  "latitude": -23.5891,
  "longitude": -46.6342,
  "openingHours": "Seg-Sab 08:00-17:00",
  "status": "pending",
  "createdBy": "user_123",
  "categorySlugs": ["plastico", "vidro", "oleo"]
}
```

### Exemplo update parcial

`PUT /api/points/1`

```json
{
  "status": "approved",
  "openingHours": "Seg-Sex 09:00-18:00"
}
```
