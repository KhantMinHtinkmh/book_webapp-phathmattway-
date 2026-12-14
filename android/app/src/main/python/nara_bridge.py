"""Phonemize text for Nara Mini v1 (frontend only; ONNX runs in Kotlin)."""
import re

from frontend.english import to_tokens
from frontend.my_numbers import verbalize
from frontend.nara_frontend import phonemize, prepare_names


def split_speech(text, limit=200):
    units = []
    for sentence in re.split(r"(?<=[။!?…\n])\s*", text):
        for clause in re.split(r"(?<=၊)\s*", sentence):
            while len(clause) > limit:
                cut = clause.rfind(" ", 0, limit)
                if cut <= 0:
                    cut = limit
                units.append(clause[:cut])
                clause = clause[cut:].strip()
            if clause.strip():
                units.append(clause.strip())
    pieces = []
    current = ""
    for unit in units:
        if current and len(current) + 1 + len(unit) > limit:
            pieces.append(current)
            current = unit
        else:
            current = f"{current} {unit}".strip()
    if current:
        pieces.append(current)
    return pieces


def phoneme_pieces(text: str):
    if not text or not text.strip():
        return []
    text = verbalize(text)
    out = []
    for piece in split_speech(text):
        chars = phonemize(to_tokens(prepare_names(piece)))
        if chars.strip():
            out.append(chars)
    return out
