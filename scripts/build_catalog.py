import os
import re
import json
import time
import shutil
import zipfile
import hashlib
import unicodedata
from datetime import datetime
from pathlib import Path
from openpyxl import load_workbook
from docx import Document
from pptx import Presentation

ROOT = Path(__file__).resolve().parent.parent
DOWNLOADS_DIR = ROOT / "public" / "downloads"
PREVIEWS_DIR = ROOT / "public" / "previews"
PREVIEW_IMGS_DIR = PREVIEWS_DIR / "images"
DATA_DIR = ROOT / "src" / "data"
TEMP_PCS_DIR = ROOT / "_temp_pcs_extracted"
ORG_STUDENTS_DIR = ROOT / "arquivos_organizados_por_aluno"


def slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    text = re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower()
    return text or "arquivo"


STUDENT_PATTERNS = [
    ("Lucas Emanuel", [r"lucas\s*emanuel", r"lucsas", r"estevaolucas", r"\blucas\b", r"procuraselucas"]),
    ("Paulo Daniel", [r"paulo\s*dan[ie]+l", r"paulo\s*danie", r"paulo_planilha", r"passeio cultural paulo", r"cocaina paulo", r"\bpaulo\b"]),
    ("Daiany", [r"daiany", r"dainay"]),
    ("Ana Laura", [r"ana\s*laura"]),
    ("Enzo & Luiz", [r"enzo", r"atividade08_09_luiz"]),
    ("Luiz Fernando", [r"luiz_fernando", r"\bluiz\b"]),
    ("Mirella", [r"mirella"]),
    ("Helloa Dias", [r"helloa"]),
    ("Daniel", [r"\bdaniel\b", r"\bdn\.xlsx"]),
    ("Fabiel", [r"fabiel"]),
    ("Yasmim", [r"yasmim"]),
    ("Kauan", [r"kauan", r"kaua"]),
    ("Arthur S.B.", [r"arthur"]),
    ("Estenisnel", [r"estenisnel"]),
    ("Maria Letícia", [r"maria\s*let[ií]cia"]),
    ("Raquel Sophia", [r"raquel\s*sophia"]),
    ("Ikaro", [r"ikaro"]),
    ("Miguel Oliveira", [r"miguel\s*oliveira", r"\bmiguel\b"]),
    ("Gabriel Cardoso", [r"gabriel_cardoso", r"\bgabriel\b"]),
    ("Thaynara Luisa", [r"thaynara"]),
    ("Samuel", [r"samuel"]),
    ("Isabela", [r"isabela"]),
    ("Esther", [r"esther"]),
    ("Danilo", [r"danilo"]),
    ("Ayslan", [r"ayslan"]),
    ("Rikelly", [r"rikelly"]),
    ("Ademex", [r"ademex"]),
    ("Panda", [r"panda"]),
    ("MT7", [r"mt7"]),
]


def detect_student(filename: str, path_str: str = "") -> str:
    low = filename.lower()
    for student, patterns in STUDENT_PATTERNS:
        for pat in patterns:
            if re.search(pat, low):
                return student
    low_path = path_str.lower()
    if "daiany" in low_path or "dainay" in low_path:
        return "Daiany"
    if "paulo" in low_path:
        return "Paulo Daniel"
    if "lucas_emanuel" in low_path:
        return "Lucas Emanuel"
    return "Turma Monsa"


def clean_title(filename: str) -> str:
    stem = Path(filename).stem
    stem = re.sub(r"[_\s]+", " ", stem).strip()
    return stem[:80] + ("..." if len(stem) > 80 else "")


def extract_zips_recursively(source_dir: Path, extract_root: Path):
    if extract_root.exists():
        shutil.rmtree(extract_root)
    extract_root.mkdir(parents=True, exist_ok=True)

    queue = list(source_dir.rglob("*.zip"))
    processed = set()
    idx = 0
    while queue:
        zpath = queue.pop(0)
        if str(zpath.resolve()) in processed:
            continue
        processed.add(str(zpath.resolve()))
        idx += 1
        dest = extract_root / f"zip_{idx}_{slugify(zpath.stem)[:30]}"
        dest.mkdir(parents=True, exist_ok=True)
        try:
            with zipfile.ZipFile(zpath) as zf:
                for info in zf.infolist():
                    if info.is_dir():
                        continue
                    rel = info.filename.lstrip("/\\")
                    if not rel or ".." in rel or "node_modules/" in rel:
                        continue
                    target = dest / rel
                    target.parent.mkdir(parents=True, exist_ok=True)
                    with zf.open(info) as src, open(target, "wb") as dst:
                        shutil.copyfileobj(src, dst)
                    try:
                        dt = datetime(*info.date_time)
                        ts = time.mktime(dt.timetuple())
                        os.utime(target, (ts, ts))
                    except Exception:
                        pass
                    if target.suffix.lower() == ".zip":
                        queue.append(target)
        except Exception as e:
            print(f"Warn: could not extract {zpath.name}: {e}")


def parse_xlsx(path: Path) -> dict:
    wb_val = load_workbook(path, data_only=True, read_only=True)
    wb_frm = load_workbook(path, data_only=False, read_only=True)
    sheets = []
    for name in wb_val.sheetnames[:8]:
        ws_v = wb_val[name]
        ws_f = wb_frm[name]
        rows = []
        for r_idx, (row_v, row_f) in enumerate(zip(ws_v.iter_rows(values_only=True), ws_f.iter_rows(values_only=True))):
            if r_idx >= 60:
                break
            cells = []
            has_content = False
            for c_idx in range(min(15, max(len(row_v), len(row_f)))):
                val = row_v[c_idx] if c_idx < len(row_v) else None
                frm = row_f[c_idx] if c_idx < len(row_f) else None
                display = val if val is not None else (frm if frm is not None else "")
                if display != "":
                    has_content = True
                if isinstance(display, float):
                    display = round(display, 2)
                cells.append(str(display) if display is not None else "")
            if has_content:
                rows.append(cells)
        max_cols = 0
        for r in rows:
            for idx in range(len(r) - 1, -1, -1):
                if r[idx] != "":
                    max_cols = max(max_cols, idx + 1)
                    break
        trimmed = [r[:max_cols] for r in rows] if max_cols > 0 else []
        if trimmed:
            sheets.append({"name": name, "rows": trimmed})
    wb_val.close()
    wb_frm.close()
    return {"kind": "xlsx", "sheets": sheets}


def parse_docx(path: Path, item_id: str) -> dict:
    doc = Document(path)
    blocks = []
    for para in doc.paragraphs:
        text = para.text.strip()
        if not text:
            continue
        style = (para.style.name or "").lower()
        is_heading = "heading" in style or "title" in style or "título" in style
        blocks.append({"type": "heading" if is_heading else "paragraph", "text": text})
        if len(blocks) >= 120:
            break

    tables = []
    for tbl in doc.tables[:5]:
        t_rows = []
        for row in tbl.rows[:25]:
            t_rows.append([cell.text.strip() for cell in row.cells[:10]])
        if t_rows:
            tables.append(t_rows)

    images = []
    img_count = 0
    for rel in doc.part.rels.values():
        if "image" in rel.target_ref and img_count < 4:
            try:
                blob = rel.target_part.blob
                ext = Path(rel.target_ref).suffix or ".png"
                if ext.lower() not in [".png", ".jpg", ".jpeg", ".gif", ".webp"]:
                    ext = ".png"
                img_name = f"{item_id}_{img_count}{ext}"
                (PREVIEW_IMGS_DIR / img_name).write_bytes(blob)
                images.append(f"/previews/images/{img_name}")
                img_count += 1
            except Exception:
                pass

    return {"kind": "docx", "blocks": blocks, "tables": tables, "images": images}


def _extract_slide_images(shapes, item_id: str, slide_idx: int, images: list):
    for shape in shapes:
        if len(images) >= 8:
            return
        if hasattr(shape, "shapes"):
            _extract_slide_images(shape.shapes, item_id, slide_idx, images)
        elif hasattr(shape, "image"):
            try:
                img = shape.image
                ext = (img.ext or "png").lower()
                if ext not in ("png", "jpg", "jpeg", "gif", "webp", "svg"):
                    continue
                img_name = f"{item_id}_s{slide_idx}_{len(images)}.{ext}"
                (PREVIEW_IMGS_DIR / img_name).write_bytes(img.blob)
                images.append(f"/previews/images/{img_name}")
            except Exception:
                pass


def parse_pptx(path: Path, item_id: str) -> dict:
    prs = Presentation(path)
    slides = []
    for idx, slide in enumerate(prs.slides, start=1):
        if idx > 25:
            break
        texts = []
        images = []
        title = ""
        if slide.shapes.title and slide.shapes.title.text.strip():
            title = slide.shapes.title.text.strip()
        for shape in slide.shapes:
            if shape.has_text_frame:
                for p in shape.text_frame.paragraphs:
                    t = p.text.strip()
                    if t and t != title:
                        texts.append(t)
            elif shape.has_table:
                for row in shape.table.rows:
                    row_txt = " | ".join(c.text.strip() for c in row.cells if c.text.strip())
                    if row_txt:
                        texts.append(row_txt)
        _extract_slide_images(slide.shapes, item_id, idx, images)
        slides.append({
            "number": idx,
            "title": title or f"Slide {idx}",
            "texts": texts[:20],
            "images": images,
        })
    return {"kind": "pptx", "slideCount": len(prs.slides), "slides": slides}


GAMES = [
    {
        "id": "game-daiany",
        "type": "game",
        "title": "Fazendinha 3D",
        "student": "Daiany",
        "category": "Simulação & Fazenda 3D",
        "description": "Jogo 3D aconchegante de fazenda, mineração, construções e decoração de casa em Three.js, com loja da vila, pedidos e gravação de GIF.",
        "tech": ["Three.js", "WebGL", "JavaScript", "Web Audio API"],
        "controls": [
            "W, A, S, D / Clique: Movimentar e interagir com a fazenda",
            "1 a 8 / Q: Ferramentas e sementes • B: Loja • C: Construir",
            "P: Pedidos • I: Celeiro • G: Gravar GIF"
        ],
        "playUrl": "/games/daiany/index.html",
        "accent": "#22c55e",
        "featured": True
    },
    {
        "id": "game-ana-laura",
        "type": "game",
        "title": "STRIDE // Parkour 3D",
        "student": "Ana Laura",
        "category": "Parkour & Ação 3D",
        "description": "Jogo de parkour em primeira pessoa em 3D com corridas pelos telhados, checkpoints, cronômetro de recorde e efeitos de velocidade em Three.js.",
        "tech": ["Three.js", "Parkour 3D", "Física 3D", "Web Audio API"],
        "controls": [
            "W, A, S, D: Correr e controlar no ar",
            "Espaço: Pular / Escalar • Shift: Correr rápido",
            "Mouse: Girar câmera • R: Reiniciar fase"
        ],
        "playUrl": "/games/ana-laura/index.html",
        "accent": "#0ea5e9",
        "featured": True
    },
    {
        "id": "game-paulo",
        "type": "game",
        "title": "Minicraft 3D — Edição Marvel & MCU",
        "student": "Paulo Daniel",
        "category": "Aventura Voxel 3D",
        "description": "Mundo estilo Minecraft em Three.js ambientado em Nova York com a Torre dos Vingadores, heróis, superpoderes, XP e chefes vilões do MCU (Loki, Ultron, Venom).",
        "tech": ["Three.js", "WebGL", "Mundo Voxel", "Sistema de XP"],
        "controls": [
            "W, A, S, D + Espaço: Mover e pular",
            "Clique Esquerdo / Direito: Atacar, minerar e construir blocos",
            "1ª / 3ª Pessoa + Superpoderes dos Vingadores"
        ],
        "playUrl": "/games/paulo/index.html",
        "accent": "#ef4444",
        "featured": True
    },
    {
        "id": "game-lucas",
        "type": "game",
        "title": "Masmorra das Sombras 3D",
        "student": "Lucas Emanuel",
        "category": "Dungeon Crawler 3D",
        "description": "Exploração de masmorra Dark Fantasy em Three.js com tochas dinâmicas, minimapa com névoa de guerra, baús, feitiços elementais e chefe Lorde Esqueleto.",
        "tech": ["Three.js", "Web Audio API", "Minimapa", "Iluminação Dinâmica"],
        "controls": [
            "W, A, S, D + Shift: Explorar e correr",
            "Clique Esquerdo / Espaço: Golpe de Espada Rúnica",
            "1, 2, 3: Magias (Fogo, Gelo, Raio) • E: Abrir baús/portas • V: Câmera"
        ],
        "playUrl": "/games/lucas/index.html",
        "thumbnail": "/games/lucas/assets/dungeon_splash.jpg",
        "accent": "#3b82f6",
        "featured": True
    },
    {
        "id": "game-enzo-luiz",
        "type": "game",
        "title": "Ascensão Mística: O Despertar Humano",
        "student": "Enzo & Luiz",
        "category": "Action RPG 3D",
        "description": "RPG de ação 3D em Three.js. Comece com uma centelha fraca, enfrente monstros, complete missões, troque de espadas e evolua até a Forma Divina Celestial.",
        "tech": ["Three.js", "Action RPG", "Sistema de Quests", "Magias 3D"],
        "controls": [
            "W, A, S, D: Movimentar personagem",
            "Mouse + Clique Esquerdo/Direito: Girar câmera, golpear e lançar magia",
            "1 a 5 / R: Magias elementais • Q/E: Trocar arma • C: Câmera livre"
        ],
        "playUrl": "/games/enzo-luiz/index.html",
        "accent": "#f59e0b",
        "featured": False
    }
]


def main():
    # Clean output dirs
    for d in [DOWNLOADS_DIR, PREVIEWS_DIR, ORG_STUDENTS_DIR]:
        if d.exists():
            shutil.rmtree(d)
    DOWNLOADS_DIR.mkdir(parents=True, exist_ok=True)
    PREVIEWS_DIR.mkdir(parents=True, exist_ok=True)
    PREVIEW_IMGS_DIR.mkdir(parents=True, exist_ok=True)
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    ORG_STUDENTS_DIR.mkdir(parents=True, exist_ok=True)

    pcs_dir = ROOT / "arquivos_atualizados_dos_pcs"
    if pcs_dir.exists():
        print("Extracting zips inside arquivos_atualizados_dos_pcs...")
        extract_zips_recursively(pcs_dir, TEMP_PCS_DIR)

    all_files = []
    # Root office files
    for f in ROOT.iterdir():
        if f.is_file() and f.suffix.lower() in {".xlsx", ".docx", ".pptx", ".pptm"}:
            all_files.append(f)
    # Updated PCs + extracted zips + legacy pc_lucas_emanuel
    for sr in [pcs_dir, TEMP_PCS_DIR, ROOT / "pc_lucas_emanuel"]:
        if sr.exists():
            for f in sr.rglob("*"):
                if f.is_file() and f.suffix.lower() in {".xlsx", ".docx", ".pptx", ".pptm"}:
                    all_files.append(f)

    # Deduplicate by normalized filename, keeping newest mtime
    by_name = {}
    for f in all_files:
        if f.name.startswith("~$"):
            continue
        norm_name = re.sub(r"\s+", " ", f.name.lower()).strip()
        mtime = f.stat().st_mtime
        if norm_name not in by_name or mtime > by_name[norm_name][0]:
            by_name[norm_name] = (mtime, f)

    # Also deduplicate identical MD5 hashes, keeping newest mtime
    by_hash = {}
    for mtime, f in by_name.values():
        data = f.read_bytes()
        h = hashlib.md5(data).hexdigest()
        if h not in by_hash or mtime > by_hash[h][0]:
            by_hash[h] = (mtime, f, data, h)

    print(f"Total scanned: {len(all_files)} | Unique newest files: {len(by_hash)}")

    office_items = []
    for mtime, f, data, h in sorted(by_hash.values(), key=lambda x: x[1].name.lower()):
        ext = f.suffix.lower().lstrip(".")
        item_type = "excel" if ext == "xlsx" else ("word" if ext == "docx" else "powerpoint")
        student = detect_student(f.name, str(f))
        base_slug = slugify(f.stem)
        item_id = f"{item_type}-{base_slug[:40]}-{h[:6]}"
        dl_name = f"{base_slug[:50]}-{h[:6]}{f.suffix.lower()}"
        shutil.copy2(f, DOWNLOADS_DIR / dl_name)

        # Save into arquivos_organizados_por_aluno/<Aluno>/
        student_folder = ORG_STUDENTS_DIR / re.sub(r'[<>:"/\\|?*]', "_", student)
        student_folder.mkdir(parents=True, exist_ok=True)
        shutil.copy2(f, student_folder / f.name)

        preview_data = None
        summary = ""
        try:
            if ext == "xlsx":
                preview_data = parse_xlsx(f)
                n_sheets = len(preview_data["sheets"])
                n_rows = sum(len(s["rows"]) for s in preview_data["sheets"])
                summary = f"Planilha com {n_sheets} aba(s) e {n_rows} linhas catalogadas."
            elif ext == "docx":
                preview_data = parse_docx(f, item_id)
                n_blocks = len(preview_data["blocks"])
                first_txt = preview_data["blocks"][0]["text"][:110] if preview_data["blocks"] else "Documento de texto"
                summary = first_txt + ("..." if len(first_txt) >= 110 else "")
                if n_blocks == 0 and preview_data["tables"]:
                    summary = f"Documento com {len(preview_data['tables'])} tabela(s) formatada(s)."
            elif ext in ("pptx", "pptm"):
                preview_data = parse_pptx(f, item_id)
                n_slides = preview_data["slideCount"]
                first_title = preview_data["slides"][0]["title"] if preview_data["slides"] else ""
                summary = f"Apresentação com {n_slides} slide(s)" + (f" — {first_title}" if first_title else ".")
        except Exception as e:
            preview_data = {"kind": ext, "error": str(e)}
            summary = f"Arquivo {ext.upper()} disponível para download."

        if preview_data is not None:
            (PREVIEWS_DIR / f"{item_id}.json").write_text(
                json.dumps(preview_data, ensure_ascii=False), encoding="utf-8"
            )

        office_items.append({
            "id": item_id,
            "type": item_type,
            "ext": ext.upper(),
            "title": clean_title(f.name),
            "student": student,
            "summary": summary,
            "downloadUrl": f"/downloads/{dl_name}",
            "previewUrl": f"/previews/{item_id}.json",
            "fileSizeKb": max(1, round(len(data) / 1024)),
            "updatedAt": datetime.fromtimestamp(mtime).strftime("%Y-%m-%d"),
        })

    if TEMP_PCS_DIR.exists():
        shutil.rmtree(TEMP_PCS_DIR, ignore_errors=True)

    catalog = {
        "games": GAMES,
        "activities": office_items,
    }
    (DATA_DIR / "catalog.json").write_text(
        json.dumps(catalog, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Catalog generated: {len(GAMES)} games, {len(office_items)} office activities.")


if __name__ == "__main__":
    main()
