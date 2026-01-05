import re

# regex do mnożenia (x lub *)
MULTIPLY_REGEX = re.compile(r"(\d+)\s*[x*]\s*(\d+)", re.IGNORECASE)
# regex do zwykłych liczb
NUMBER_REGEX = re.compile(r"\b\d+\b")

def calculate_text_value(text: str) -> int:
    if not text:
        return 0

    s = text.lower()

    # 0️⃣ usuń nawiasy
    s = re.sub(r'\([^)]*\)', '', s)

    # 1️⃣ JEŚLI JEST "=", bierzemy wynik po "="
    if "=" in s:
        after_eq = s.split("=")[-1]
        nums = re.findall(r'\d+', after_eq)
        return int(nums[0]) if nums else 0

    total = 0

    # 2️⃣ usuń mapy: b3x, a2b, d3v
    s = re.sub(r'\b[a-z]+\d+[a-z]?\b', '', s)

    # 3️⃣ normalizacja mnożenia
    s = s.replace('x', '*')

    # 4️⃣ policz mnożenia
    for a, b in re.findall(r'(\d+)\s*\*\s*(\d+)', s):
        total += int(a) * int(b)

    # usuń policzone mnożenia
    s = re.sub(r'\d+\s*\*\s*\d+', '', s)

    # 5️⃣ dodaj pozostałe liczby (>=10)
    for num in re.findall(r'\b\d{2,}\b', s):
        total += int(num)

    return total

def deprecated_calculate_text_value(text: str) -> int:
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
