"""Build the self-contained HTML for the GitHub Pages project site."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'src'
OUTPUT = ROOT / 'docs'
SCRIPTS = ('render', 'silk', 'software', 'architecture', 'layout', 'garden', 'estate', 'atlas', 'ui', 'navigation', 'app')


def read(name):
    return (SOURCE / name).read_text(encoding='utf-8')


def build():
    code = '\n'.join(read(name + '.js') for name in SCRIPTS)
    page = read('page.html').replace('<!--LETTERING-->', read('lettering.svg'))
    html = page.replace('/*STYLE*/', read('style.css')).replace('/*CODE*/', code)
    OUTPUT.mkdir(exist_ok=True)
    (OUTPUT / 'index.html').write_bytes(html.encode('utf-8'))
    (OUTPUT / '.nojekyll').touch()


if __name__ == '__main__':
    build()
