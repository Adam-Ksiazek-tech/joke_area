import os
from datetime import datetime
from collections import defaultdict
from typing import Dict


def skasuj_export_diax_grouped_by_sender(collection, output_path: str):
    today = datetime.now().strftime("%Y-%m-%d")

    safe_path = output_path.replace("..", "")
    final_path = safe_path.replace("{date}", today)

    os.makedirs(os.path.dirname(final_path), exist_ok=True)

    grouped = defaultdict(set)

    cursor = collection.find(
        {},
        {"_id": 0, "sender.name": 1, "text": 1}
    )

    for doc in cursor:
        sender = doc.get("sender", {}).get("name")
        text = doc.get("text")
        if sender and text:
            grouped[sender].add(text)

    with open(final_path, "w", encoding="utf-8") as f:
        for sender, texts in sorted(grouped.items()):
            f.write(f"=== {sender} ===\n")
            for t in sorted(texts):
                f.write(f"- {t}\n")
            f.write("\n")

    return {
        "status": "ok",
        "file": final_path
    }
