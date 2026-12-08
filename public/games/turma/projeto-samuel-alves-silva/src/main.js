/**
 * FESTIVAL DE PIPA 3D - PONTO DE ENTRADA (MAIN.JS)
 */

window.addEventListener('DOMContentLoaded', () => {
  try {
    const game = new GameEngine();
    window.gameInstance = game;
    game.start();
    console.log('🪁 Festival de Pipa 3D iniciado com sucesso!');
  } catch (error) {
    console.error('Erro ao inicializar Festival de Pipa 3D:', error);
    const alertBox = document.createElement('div');
    alertBox.style.cssText = 'position:fixed;top:20px;left:50%;transform:translateX(-50%);background:#b71c1c;color:#fff;padding:16px 24px;border-radius:10px;z-index:9999;font-family:sans-serif;box-shadow:0 10px 30px rgba(0,0,0,0.5);';
    alertBox.innerHTML = `<strong>Atenção:</strong> Ocorreu um problema ao carregar o motor gráfico 3D: ${error.message}`;
    document.body.appendChild(alertBox);
  }
});
