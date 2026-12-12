"""Downloads Google Sans Flex (falls back to Roboto Flex) as a variable woff2 at build time."""
import os, re, sys, urllib.request
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=30).read()
for fam, axes in [('Google+Sans+Flex', 'opsz,wght@6..144,100..1000'), ('Google+Sans+Flex', 'wght@100..1000'), ('Roboto+Flex', 'opsz,wght@8..144,100..1000')]:
    try:
        css = get(f'https://fonts.googleapis.com/css2?family={fam}:{axes}&display=swap').decode()
    except Exception as e:
        print('skip', fam, axes, e); continue
    blocks = re.findall(r'/\* ([\w-]+) \*/\s*@font-face\s*{(.*?)}', css, re.S)
    got = 0
    for subset, body in blocks:
        if subset not in ('latin', 'latin-ext'): continue
        url = re.search(r'url\((.*?)\)', body).group(1)
        open(os.path.join(out, f'brand-{subset}.woff2'), 'wb').write(get(url)); got += 1
    if got:
        print('font:', fam.replace('+', ' '), axes); break
