import json
from pathlib import Path

def json_to_jsonl(input_path: str, output_path: str):
    """
    Konwertuje plik JSON (tablice lub lista tablic) do JSONL.
    Każdy rekord w osobnej linii.
    """
    input_file = Path(input_path)
    output_file = Path(output_path)

    if not input_file.exists():
        raise FileNotFoundError(f"Plik {input_path} nie istnieje")

    with input_file.open("r", encoding="utf-8") as f:
        try:
            content = json.load(f)
        except json.JSONDecodeError as e:
            raise ValueError(f"Błąd parsowania JSON: {e}")

    # Spłaszczamy listę list do jednej listy
    flat_list = []
    if isinstance(content, list):
        for item in content:
            if isinstance(item, list):
                flat_list.extend(item)
            else:
                flat_list.append(item)
    else:
        raise ValueError("Top-level JSON musi być listą lub listą list")

    # Zapis do JSONL
    with output_file.open("w", encoding="utf-8") as f:
        for obj in flat_list:
            f.write(json.dumps(obj, ensure_ascii=False) + "\n")

    print(f"Zapisano {len(flat_list)} rekordów do {output_file}")
