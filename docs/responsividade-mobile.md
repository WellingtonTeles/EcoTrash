# Ajustes de Responsividade Mobile

## Escopo aplicado

- Correção de rolagem vertical em todas as telas do app.
- Ajuste do layout base para evitar corte/sobreposição do menu inferior.
- Refatoração da tela de mapa com seleção de origem em 3 modos:
  - GPS do dispositivo
  - Endereço manual
  - Seleção por coordenadas no mapa
- Validações de entrada e feedback visual de status da geolocalização.

## Arquivos alterados

- `frontend/src/components/AppLayout.jsx`
- `frontend/src/pages/MapPage.jsx`
- `frontend/src/index.css`

## Melhorias de scroll

- Shell principal atualizado para usar `min-height: 100dvh`.
- `IonContent` ajustado para não sobrepor header/footer.
- Área `.content` com `padding-bottom` seguro para tab bar + safe area.
- Remoção de layout travado na tela de mapa (`overflow: hidden` + altura fixa).

## Melhorias de menu

- Menu inferior com altura mínima estável e `z-index` superior.
- Ajustes de tipografia e ícones para telas pequenas.
- Regras específicas para <= 400px, <= 560px e tablets (768px a 1024px).

## Novo fluxo de origem no mapa

### 1) GPS
- Botão para obter localização atual.
- Feedback de status: carregando, sucesso, erro.

### 2) Endereço manual
- Campo de endereço completo.
- Validação mínima:
  - tamanho >= 8
  - presença de letras e número
- Exibição de erro inline quando inválido.

### 3) Seleção no mapa (coordenadas)
- Campos de latitude e longitude.
- Validação de faixa:
  - latitude entre -90 e 90
  - longitude entre -180 e 180

## Compatibilidade de layout alvo

- Smartphones pequenos: `320px+`
- Smartphones médios/grandes: `560px+`
- Tablets: até `1024px`

## Verificação executada

- `npm run lint` ✅
- `npm run test` ✅
- `npm run build` ✅

## Observação de performance

- O mapa permanece em `iframe` leve para web.
- Componentes de controle usam estado local enxuto.
- Estilos organizados por classes para reduzir recomputação de estilos inline.
