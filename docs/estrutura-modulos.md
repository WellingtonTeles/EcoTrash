# Estrutura inicial de pastas e modulos

## Arvore proposta

```text
android/
  app/
    src/main/java/com/ecotrash/app/
    src/main/res/
  core/
    common/
    designsystem/
    model/
    database/
    location/
    maps/
    data/
  feature/
    home/
    search/
    map/
    addpoint/
    profile/
    auth/
```

## Responsabilidade por modulo

- `app`: navegacao raiz, inicializacao, wiring de DI.
- `core/common`: utilitarios, wrappers de resultado, extensoes.
- `core/designsystem`: tema, tipografia, componentes reutilizaveis.
- `core/model`: modelos de dominio puros.
- `core/database`: Room, dao, entidades locais.
- `core/location`: provider de localizacao e permissoes.
- `core/maps`: adaptacao de mapa/marcadores e utilitarios geograficos.
- `core/data`: repositorios e data sources.
- `feature/home`: tela inicial e acao de pontos proximos.
- `feature/search`: busca por residuo e categorias.
- `feature/map`: mapa full screen e detalhe de ponto.
- `feature/addpoint`: cadastro de novo ponto.
- `feature/profile`: perfil, meus pontos e estatisticas.
- `feature/auth`: login e gestao de sessao.

## Convencoes

- Estado de tela com `StateFlow`.
- Eventos unidirecionais `UiEvent -> ViewModel -> UiState`.
- Repositorio exposto por interface no `domain/core/model` e implementacao em `core/data`.
- Testes de ViewModel por feature.
