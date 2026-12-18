# Eternal Realms

Protótipo 2D medieval em pixel art, feito com Phaser 3 e Vite. Os sprites e tiles desta etapa são desenhados por código, então o projeto não depende de downloads de imagens.

## Executar

1. Abra a pasta `eternal-realms` no VS Code.
2. No terminal integrado, execute `npm install`.
3. Execute `npm run dev` e abra a URL local apresentada pelo Vite.

Para validar a versão de produção, use `npm run build`.

## Controles

- **WASD** ou **setas** para andar, incluindo diagonais.
- Em dispositivos com toque, use o direcional no canto inferior esquerdo.
- No menu, Configurações permite ajustar o volume e alternar tela cheia.

## Estrutura

- `src/scenes`: inicialização, menu e exploração.
- `src/entities`: personagem e controle de movimento.
- `src/world`: geração procedural do mapa e dos gráficos provisórios.
- `src/systems`: colisões do mundo.
- `src/ui`: HUD, minimapa, barra de espaços e controles de toque.

O mapa e as colisões são dados do mundo independentes do jogador local; isso facilita adicionar depois uma camada de rede com servidor autoritativo sem colocar regras de multiplayer no protótipo.

## Limitações desta etapa

Arte e animações são placeholders gerados em runtime. Não há combate, inventário, missões, salvamento, backend ou multiplayer; a configuração de som está pronta, mas não há efeitos sonoros nesta etapa.
