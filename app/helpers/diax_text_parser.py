import re

# regex do mnożenia (x lub *)
MULTIPLY_REGEX = re.compile(r"(\d+)\s*[x*]\s*(\d+)", re.IGNORECASE)
# regex do zwykłych liczb
NUMBER_REGEX = re.compile(r"\b\d+\b")


def calculate_text_value(text: str) -> int:
    """
    Parsuje wartość liczbową z tekstu:
    - 2x90 -> 180
    - 2*60 -> 120
    - 90 + 30 -> 120
    Obsługuje wiele fragmentów w jednym tekscie:
    "B1O 3x90  A2B 50 c3y 2*60" -> 3*90 + 50 + 2*60 = 430
    """
    total = 0
    used_numbers = []

    # 1️⃣ mnożenia
    for match in MULTIPLY_REGEX.findall(text):
        a, b = map(int, match)
        total += a * b
        used_numbers.extend([a, b])

    # 2️⃣ dodajemy pozostałe liczby (które nie były użyte w mnożeniu)
    for n_str in NUMBER_REGEX.findall(text):
        n = int(n_str)
        if n not in used_numbers:
            total += n

    return total
