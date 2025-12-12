import json
from pathlib import Path
from typing import List, Any

class JSONLoader:
    @staticmethod
    def load(path: str) -> List[Any]:
        file_path = Path(path)

        if not file_path.exists():
            raise FileNotFoundError(f"Brak pliku: {path}")

        with open(file_path, "r", encoding="utf-8") as f:
            data = json.load(f)

        # data = lista tablic → spłaszczenie
        flattened = []
        for block in data:
            if isinstance(block, list):
                flattened.extend(block)
            else:
                flattened.append(block)

        return flattened
