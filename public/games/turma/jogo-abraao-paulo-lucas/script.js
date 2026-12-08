const characters = [
    { name: "Goku", weapon: "Bastão Mágico", power: "Kamehameha / Aura Azul", file: "char_goku.png", color: "#FF5722" },
    { name: "Vegeta", weapon: "Espada de Energia", power: "Galick Gun / Aura Roxa", file: "char_vegeta.png", color: "#3F51B5" },
    { name: "Gohan", weapon: "Espada Z", power: "Masenko / Aura Branca", file: "char_gohan.png", color: "#9C27B0" },
    { name: "Piccolo", weapon: "Cajado Místico", power: "Makankosappo / Aura Verde", file: "char_piccolo.png", color: "#4CAF50" },
    { name: "Trunks", weapon: "Espada do Futuro", power: "Ataque Flamejante / Aura Dourada", file: "char_trunks.png", color: "#673AB7" },
    { name: "Kuririn", weapon: "Kienzan", power: "Ki Blast / Aura Branca", file: "char_kuririn.png", color: "#FF9800" },
    { name: "Tenshinhan", weapon: "Lança Cósmica", power: "Kikoho / Aura Amarela", file: "char_tenshinhan.png", color: "#795548" },
    { name: "Yamcha", weapon: "Cimitarra", power: "Sokidan / Aura Branca", file: "char_yamcha.png", color: "#FFC107" },
    { name: "Freeza", weapon: "Blaster Cósmico", power: "Raio da Morte / Aura Roxa", file: "char_freeza.png", color: "#E91E63" },
    { name: "Cell", weapon: "Foice Biológica", power: "Kamehameha Perfeito", file: "char_cell.png", color: "#8BC34A" },
    { name: "Majin Boo", weapon: "Clava de Doce", power: "Raio de Chocolate", file: "char_boo.png", color: "#F06292" },
    { name: "Broly", weapon: "Machado Colossal", power: "Blaster Ômega", file: "char_broly.png", color: "#009688" },
    { name: "Androide 18", weapon: "Blasters Duplos", power: "Rajada de Energia", file: "char_18.png", color: "#03A9F4" },
    { name: "Androide 17", weapon: "Escudo de Plasma", power: "Barreira Androide", file: "char_17.png", color: "#00BCD4" },
    { name: "Gotenks", weapon: "Fantasmas Kamikaze", power: "Ataque Kamikaze", file: "char_gotenks.png", color: "#FFEB3B" },
    { name: "Raditz", weapon: "Chicote de Energia", power: "Double Sunday", file: "char_raditz.png", color: "#607D8B" },
    { name: "Nappa", weapon: "Maça Espinhada", power: "Break Cannon", file: "char_nappa.png", color: "#795548" },
    { name: "Bardock", weapon: "Lança Espacial", power: "Riot Javelin", file: "char_bardock.png", color: "#4CAF50" },
    { name: "Vegetto", weapon: "Espada Espiritual", power: "Final Kamehameha", file: "char_vegetto.png", color: "#2196F3" },
    { name: "Gogeta", weapon: "Adagas de Energia", power: "Big Bang Kamehameha", file: "char_gogeta.png", color: "#FF5722" }
];

// O caminho absoluto para a pasta onde as imagens geradas foram salvas
const ARTIFACTS_PATH = "C:/Users/Usuario/.gemini/antigravity-ide/brain/4bd2bab3-e07d-4187-a256-6b94a096b860/";

document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('character-grid');
    const previewImage = document.getElementById('preview-image');
    const previewName = document.getElementById('preview-name');
    const previewWeapon = document.getElementById('preview-weapon');
    const previewPower = document.getElementById('preview-power');
    const confirmBtn = document.getElementById('confirm-btn');

    let selectedSquare = null;

    characters.forEach((char, index) => {
        const square = document.createElement('div');
        square.classList.add('char-square');
        square.dataset.index = index;

        const img = document.createElement('img');
        // Tentamos carregar a imagem real
        img.src = ARTIFACTS_PATH + char.file;
        img.alt = char.name;
        
        // Se a imagem falhar (ex: limite de cota da IA que impediu a criação das 14 últimas),
        // criamos um mini quadrado estilizado com o nome e cor única!
        img.onerror = function() {
            const svgColor = char.color.replace('#', '%23');
            this.src = `data:image/svg+xml;charset=UTF-8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"%3E%3Crect fill="${svgColor}" width="100" height="100"/%3E%3Ctext fill="%23fff" font-family="sans-serif" font-size="16" dy="5" font-weight="bold" x="50%" y="50%" text-anchor="middle"%3E${char.name}%3C/text%3E%3C/svg%3E`;
        };

        square.appendChild(img);
        grid.appendChild(square);

        square.addEventListener('click', () => {
            if (selectedSquare) {
                selectedSquare.classList.remove('selected');
            }
            
            square.classList.add('selected');
            selectedSquare = square;

            previewImage.classList.remove('loaded');
            
            setTimeout(() => {
                previewImage.src = img.src;
                previewImage.classList.add('loaded');
            }, 100);

            previewName.textContent = char.name;
            previewName.style.color = char.color; // Usa a cor do personagem no título
            previewWeapon.textContent = char.weapon;
            previewPower.textContent = char.power;
            
            confirmBtn.disabled = false;
        });
    });

    confirmBtn.addEventListener('click', () => {
        if (!confirmBtn.disabled) {
            confirmBtn.textContent = 'SELECIONADO!';
            confirmBtn.style.background = '#00ff88';
            setTimeout(() => {
                alert(`Você escolheu ${previewName.textContent}!`);
                confirmBtn.textContent = 'CONFIRMAR SELEÇÃO';
                confirmBtn.style.background = '';
            }, 500);
        }
    });
});
