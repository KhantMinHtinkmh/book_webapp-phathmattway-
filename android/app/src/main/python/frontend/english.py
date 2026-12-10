# Modified for the Phat Hmat Tway Android app: English G2P is optional.
# Upstream: YeeNyunn/nara-mini-v1 (Apache-2.0).
import re
_LATIN = re.compile('[A-Za-z]')
_LATIN_RUN = re.compile("[A-Za-z][A-Za-z'\\-. ]*[A-Za-z]|[A-Za-z]")
_g2p = None

def _en_g2p():
    global _g2p
    if _g2p is None:
        try:
            from misaki import espeak
            _g2p = espeak.EspeakG2P(language='en-us')
        except Exception:
            def _passthrough(word):
                return word, None
            _g2p = _passthrough
    return _g2p

def to_tokens(text: str) -> str:
    if not _LATIN.search(text):
        return text
    out, last = ([], 0)
    for m in _LATIN_RUN.finditer(text):
        out.append(text[last:m.start()])
        ps, _ = _en_g2p()(m.group(0))
        ps = ps.replace('̩', '')
        out.append(ps.strip())
        last = m.end()
    out.append(text[last:])
    return re.sub('  +', ' ', ''.join(out)).strip()
