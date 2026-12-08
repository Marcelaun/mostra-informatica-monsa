# 🏍️ Moto Entrega 3D - Simulador Urbano em 1ª Pessoa (Three.js)

Um jogo 3D de moto emocionante e de alta performance desenvolvido com **Three.js**, física realista de inclinação e manobras, visão imersiva de cockpit em 1ª pessoa, cidade aberta modular, tráfego autônomo, áudio sintetizado procedural via Web Audio API e missões dinâmicas de entrega estilo motoboy urbano!

---

## 🎮 Controles do Jogo

| Tecla / Botão | Ação |
| :--- | :--- |
| **W** ou **Seta Cima (↑)** | Acelerar moto |
| **S** ou **Seta Baixo (↓)** | Frear / Marcha à Ré |
| **A** / **D** ou **Setas (← / →)** | Inclinar / Fazer curvas com banking realista |
| **ESPAÇO** | **Dar Grau (Empinar a moto!)** 🔥 com pontuação e bônus |
| **N** ou **SHIFT** | **Nitro Turbo ⚡** (Boost de aceleração e efeito de túnel de vento) |
| **H** | Buzina da moto 📢 |
| **C** | Alternar Câmera (1ª Pessoa Cockpit ↔ 3ª Pessoa Chase) |
| **G** | Abrir Oficina & Garagem de Upgrades |
| **M** | Silenciar / Ativar Som do Motor |
| **Toque na Tela** | Botões virtuais na tela para celulares e tablets |

---

## ✨ Principais Funcionalidades

1. **Cockpit Imersivo em 1ª Pessoa**:
   - Guidão esportivo modelado em 3D com punhos de borracha, manetes de freio e retrovisores.
   - Painel de instrumentos com velocímetro digital (KM/H), marcha atual (N, 1 a 6) e barra de RPM animada.
   - Suporte com smartphone GPS acoplado ao guidão indicando a rota do pedido e o cliente.
   - Farol frontal potente com feixe dinâmico projetado sobre o asfalto.

2. **Manobra do Grau (Wheelie)**:
   - Levante a roda dianteira segurando a barra de espaço!
   - Ângulo de inclinação dinâmico e suspensão traseira comprimida.
   - Multiplicador de combo na tela com acúmulo de pontuação e gorjetas extras de entrega.

3. **Cidade Aberta & Ambiente Dinâmico**:
   - Metrópole modular com avenidas, faixas divisórias amarelas, faixas de pedestre e calçadas.
   - Arranha-céus com janelas iluminadas e letreiros neon coloridos (*Pizza 24h, Cyber Burger, Moto Peças*).
   - Rampas de salto para acrobacias em alta velocidade.
   - Alternância de horário com um clique: **Dia ensolarado**, **Pôr do Sol dourado** ou **Noite Cyberpunk**.

4. **Tráfego de Carros Autônomo**:
   - Sedans, táxis amarelos, SUVs e furgões circulando pelas vias com faróis e lanternas acesas.
   - Sistema de **"Fina no Trânsito" (Near-Miss)**: passe raspando nos carros em alta velocidade para ganhar R$ 15 extras e recarregar o nitro!

5. **Sistema de Entregas & Economia**:
   - Ciclo realista: vá até o restaurante para retirar o pedido e leve-o rápido até o cliente.
   - Feixe de luz vertical de 90 metros no céu para localizar o ponto de entrega de qualquer lugar da cidade.
   - Recompensas em dinheiro (R$), gorjetas por pontualidade e avaliação de 1 a 5 estrelas.

6. **Oficina & Customização (Garagem)**:
   - Invista o dinheiro das entregas em melhorias:
     - **Motor & Velocidade Máxima**
     - **Torque & Aceleração**
     - **Tanque e Recarga de Nitro**
     - **Freios Esportivos**
   - Personalize a cor da carenagem: Vermelho Fúria, Ciano Cyber, Amarelo Sport, Verde Ninja, Preto Fosco Stealth, Pink Neon, etc.

7. **Áudio Procedural com Web Audio API**:
   - Som de motor esportivo de 4 cilindros sintetizado em tempo real com controle de RPM, marcha e limitador de giro.
   - Efeitos sonoros de nitro, buzina, batida, moedas e comemoração de entrega.
   - 100% autônomo, sem depender de arquivos de áudio externos!

8. **Obstáculos & Desafios Urbanos**:
   - **Lombadas (Redutores de Velocidade)**: Lançam a moto para o ar em saltos radicais! Se saltar empinando ("no grau"), ganha bônus de **+R$ 25**!
   - **Cones de Trânsito Refletivos**: Cones laranjas em ziguezague que tombam e rolam ao serem atingidos.
   - **Barreiras de Obras**: Bloqueios listrados com lâmpada âmbar piscante que exigem reflexo rápido para desviar.
   - **Poças de Óleo**: Manchas reflexivas na pista que fazem os pneus cantarem e a moto derrapar de lado!
   - **Pilhas de Caixas de Papelão**: Caixas urbanas destrutíveis que se espalham pelo ar com bônus ao atropelar.

---

## 🚀 Como Executar

### Opção 1: Atalho Rápido no Windows
Basta dar dois cliques no arquivo:
```
iniciar_jogo.bat
```
Ele iniciará o servidor local e abrirá o jogo automaticamente no seu navegador padrão.

### Opção 2: Via Terminal / Prompt de Comando
```bash
python -m http.server 8080
```
Depois abra seu navegador em:
```
http://localhost:8080
```
