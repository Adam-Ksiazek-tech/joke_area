import json
from typing import List, Dict

def load_json_file(file_path: str) -> List[Dict]:
    with open(file_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    flat_list = []
    if isinstance(data, list):
        for item in data:
            if isinstance(item, list):
                flat_list.extend(item)
            else:
                flat_list.append(item)
    return flat_list
