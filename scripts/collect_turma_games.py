import re
import json
import shutil
import zipfile
import hashlib
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PCS_DIR = ROOT / "arquivos_atualizados_dos_pcs"
TURMA_GAMES_DIR = ROOT / "public" / "games" / "turma"
TEMP_DIR = ROOT / "_temp_games_scan"
CATALOG_PATH = ROOT / "src" / "data" / "catalog.json"

IGNORE_FOLDER_PATTERNS = [
    r"daiany_game",
    r"ana_laura",
    r"projetoPAULO244",
    r"projeto Lucas",
    r"enzo_luiz_santos_game",
    r"site ingles",
    r"saite de receitas",
    r"cancer-mama",
    r"osint-study",
    r"aula01",
    r"sketchfab-mcp-server",
    r"\.agents",
    r"node_modules",
    r"nova pasta",
    r"projeto_marcelo",
    r"prototype",
]

STUDENT_MAP = [
    ("Maria Letícia", [r"maria_let"]),
    ("José Manuel", [r"jose_manuel"]),
    ("Sarah", [r"sarah"]),
    ("Emilly Gabrielly", [r"emilly"]),
    ("Vitor Hugo", [r"vitohugo", r"vitor_hugo", r"game_vitor"]),
    ("Abraão, Paulo & Lucas", [r"abraao"]),
    ("Kamilly Luiza", [r"kamilly"]),
    ("Yasmin", [r"yasmin"]),
    ("Samuel Alves", [r"samuel"]),
    ("Thayná", [r"thayna"]),
    ("Ana Maria", [r"anamaria"]),
    ("Helloa Dias", [r"helloa"]),
    ("Isabela", [r"isa_game", r"game_isa", r"\bisabela\b"]),
    ("Carlos", [r"carlos"]),
    ("João Miguel", [r"joao.*mig"]),
    ("Enzo Gabriel", [r"enzogabriel"]),
    ("Ayslan", [r"ayslan"]),
    ("Kauan", [r"kauan", r"kaua"]),
    ("Greyce Kelly", [r"greyce"]),
    ("Maria de Lurdes", [r"maria_de_lurdes"]),
    ("Luiz Felipe", [r"luiz_felipe"]),
    ("Ikaro Matheus", [r"ikaro"]),
    ("Mariah", [r"mariah"]),
    ("Luis", [r"projeto_luis"]),
    ("Thalita", [r"thalita"]),
    ("Esther Emanuelle", [r"esther"]),
    ("Arthur Oliveira", [r"arthu"]),
    ("Álvaro", [r"alvaro"]),
    ("Isis", [r"isis"]),
    ("Uiris", [r"uiris"]),
    ("Fabiel", [r"fabiel"]),
    ("Kemilly Sofia", [r"kemilly"]),
    ("Ytallo", [r"ytallo"]),
    ("Estenisnel", [r"estenisnel"]),
    ("Luiz Fernando", [r"luiz_fernando", r"projeto_luiz"]),
]

ACCENTS = ["#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#14b8a6", "#6366f1", "#ec4899", "#8b5cf6"]


def slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    text = re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower()
    return text or "game"


def should_ignore(path_str: str) -> bool:
    low = path_str.lower().replace("\\", "/")
    for pat in IGNORE_FOLDER_PATTERNS:
        if re.search(pat, low, re.IGNORECASE):
            return True
    return False


def detect_student(folder_name: str) -> str:
    low = folder_name.lower()
    for name, pats in STUDENT_MAP:
        for p in pats:
            if re.search(p, low):
                return name
    clean = re.sub(r"(projeto_|game_|_game|projeto|game)", " ", folder_name, flags=re.I)
    clean = re.sub(r"[_\-]+", " ", clean).strip().title()
    return clean or "Turma Monsa"


def extract_title(html_path: Path, fallback: str) -> str:
    try:
        txt = html_path.read_text(encoding="utf-8", errors="ignore")
        m = re.search(r"<title>(.*?)</title>", txt, re.IGNORECASE | re.DOTALL)
        if m:
            t = re.sub(r"\s+", " ", m.group(1)).strip()
            if t and t.lower() not in ("document", "vite app", "react app", "index"):
                return t[:70]
    except Exception:
        pass
    return fallback.replace("_", " ").replace("-", " ").title()


def sanitize_index_html(html_path: Path, slug: str):
    try:
        txt = html_path.read_text(encoding="utf-8", errors="ignore")
        txt = re.sub(r'((?:src|href)=["\'][^"\']+\.(?:js|css))\?v=[^"\']+(["\'])', r'\1\2', txt)
        if "<base " not in txt.lower() and "<head>" in txt.lower():
            txt = re.sub(r"<head>", f'<head>\n  <base href="/games/turma/{slug}/" />', txt, count=1, flags=re.IGNORECASE)
        html_path.write_text(txt, encoding="utf-8")
    except Exception:
        pass


def main():
    if TEMP_DIR.exists():
        shutil.rmtree(TEMP_DIR, ignore_errors=True)
    TEMP_DIR.mkdir(parents=True, exist_ok=True)

    # Extract all zips in PCS_DIR
    for idx, zpath in enumerate(sorted(PCS_DIR.rglob("*.zip"))):
        dest = TEMP_DIR / f"z{idx}"
        try:
            with zipfile.ZipFile(zpath) as zf:
                for info in zf.infolist():
                    if info.is_dir():
                        continue
                    rel = info.filename.lstrip("/\\")
                    if not rel or ".." in rel or "node_modules/" in rel:
                        continue
                    t = dest / rel
                    t.parent.mkdir(parents=True, exist_ok=True)
                    with zf.open(info) as s, open(t, "wb") as d:
                        shutil.copyfileobj(s, d)
        except Exception:
            pass

    # Find all index.html game roots
    candidates = []
    for root_dir in [PCS_DIR, TEMP_DIR]:
        for idx_file in root_dir.rglob("index.html"):
            game_dir = idx_file.parent
            if should_ignore(str(game_dir)):
                continue
            # Prefer dist/ if exists, else skip src root if dist/index.html exists
            if (game_dir / "dist" / "index.html").exists():
                continue
            folder_name = game_dir.parent.name if game_dir.name == "dist" else game_dir.name
            if should_ignore(folder_name):
                continue
            candidates.append((folder_name, game_dir, idx_file))

    # Deduplicate by slug of folder_name, preferring larger/newer index.html
    by_slug = {}
    for folder_name, game_dir, idx_file in candidates:
        s = slugify(folder_name)
        size = idx_file.stat().st_size
        if s not in by_slug or size > by_slug[s][0]:
            by_slug[s] = (size, folder_name, game_dir, idx_file)

    if TURMA_GAMES_DIR.exists():
        shutil.rmtree(TURMA_GAMES_DIR, ignore_errors=True)
    TURMA_GAMES_DIR.mkdir(parents=True, exist_ok=True)

    extra_games = []
    for i, (s, (_, folder_name, game_dir, idx_file)) in enumerate(sorted(by_slug.items())):
        dest = TURMA_GAMES_DIR / s
        shutil.copytree(game_dir, dest, ignore=shutil.ignore_patterns("node_modules", ".git", "*.zip"))
        sanitize_index_html(dest / "index.html", s)
        student = detect_student(folder_name)
        title = extract_title(dest / "index.html", folder_name)
        extra_games.append({
            "id": f"game-turma-{s}",
            "type": "game",
            "title": title,
            "student": student,
            "category": "Game Web / 3D",
            "description": f"Jogo desenvolvido por {student} durante as aulas de Informática.",
            "tech": ["HTML5", "JavaScript", "Three.js / Web"],
            "controls": ["W, A, S, D / Setas + Mouse ou Controles Celular"],
            "playUrl": f"/games/turma/{s}/index.html",
            "accent": ACCENTS[i % len(ACCENTS)],
            "featured": False,
        })

    shutil.rmtree(TEMP_DIR, ignore_errors=True)

    cat = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    base_games = [g for g in cat["games"] if not g["id"].startswith("game-turma-")]
    cat["games"] = base_games + extra_games
    CATALOG_PATH.write_text(json.dumps(cat, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Base games: {len(base_games)} | Turma games added: {len(extra_games)} | Total games: {len(cat['games'])}")


if __name__ == "__main__":
    main()
