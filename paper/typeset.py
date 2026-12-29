"""One manuscript, Letter reading copy and a continuous phone edition.

Python 3.10+, Pandoc with MathML, XeLaTeX and Poppler. No network.
Use --check to audit the source, proof links and print pagination.
"""
import argparse
from hashlib import sha256
from html import escape
import os
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory

here = Path(__file__).resolve().parent
root = here.parent
dest = root / 'site/paper'
pdf = dest / 'how-long.pdf'
# Pin the files readers can reach from the notes, including theorem lines.
reading = '412993ed3b6d56167b63d589a67b79e7380e0f0e'
repo = f'https://github.com/Protonk/ordinary/blob/{reading}/'
source = (here / 'how-long.md').read_text()
title = source.splitlines()[0][2:]
note = re.compile(r'\^(\d+a?)\^')
number = re.compile(r'^\*\*(\d+a?)\.\*\*', re.M)
link = re.compile(r'(?<!!)\[([^\]]+)\]\(([^)]+)\)')
plate = re.compile(r'!\[([^]]+)\]\(([^)]+)\)')


def target(m):
    label, address = m.groups()
    if address.startswith('https://'):
        return m[0]
    path, _, anchor = address.partition('#')
    f = (here / path).resolve()
    if not f.is_file():
        raise ValueError(f)
    if f.suffix in ('.lean', '.v'):
        line = f.read_text().splitlines()[int(anchor.removeprefix('L'))-1]
        if not re.search(r'\b[Tt]heorem ' + re.escape(label) + r'\b', line):
            raise ValueError(f'Check the statement at {address} for {label}')
    return f'[{label}]({repo}{f.relative_to(root)}' + (f'#{anchor}' if anchor else '') + ')'


def sections():
    used = set()
    for i, text in enumerate(source.split('\n## ')[1:], 1):
        heading, rest = text.split('\n', 1)
        body, notes = rest.split('\n---\n')
        labels = number.findall(notes)
        if (not heading.startswith(f'{i}. ') or not labels or
                used.intersection(labels) or len(labels) != len(set(labels)) or
                sorted(note.findall(text)) != sorted(labels)):
            raise ValueError(f'Inspection needed on page {i}')
        used.update(labels)
        for _, name in plate.findall(text):
            if not (here / name).is_file():
                raise ValueError(name)
        yield i, heading, link.sub(target, body), link.sub(target, notes)


def convert(text, kind):
    args = ['pandoc', '--wrap=none', '--from=markdown-implicit_figures',
            '--fail-if-warnings', '--to='+kind]
    if kind == 'html5':
        args += ['--math-method=mathml']
    return subprocess.check_output(args, input=text, text=True).strip()


def latex(text):
    # Give all tables, notes and pictures the same page as their text.
    s = convert(text, 'latex')
    s = s.replace(r'\begin{longtable}[]', r'\centerline{\begin{tabular}')
    s = s.replace('\\endhead\n\\bottomrule\\noalign{}\n\\endlastfoot\n', '')
    s = s.replace(r'\end{longtable}', r'\bottomrule\end{tabular}}')
    s = s.replace('−', r'\ensuremath{-}')
    s = re.sub(r'\\textsuperscript\{(\d+a?)\}', r'\\hypertarget{ref\1}{}\\hyperlink{n\1}{\\textsuperscript{\1}}', s)
    s = re.sub(r'^\\textbf\{(\d+a?)\.\}', r'\\hypertarget{n\1}{}\\hyperlink{ref\1}{\\textbf{\1.}}', s, flags=re.M)
    def arrange(m):
        paths = re.findall(r'\{(\.\./site/[^{}]+jpg)\}', m[0])
        width = '.79' if len(paths)==1 else '.415'
        images = r'\hspace{.015\linewidth}'.join(
            r'\includegraphics[width='+width+r'\linewidth]{'+f[8:]+'}' for f in paths)
        return r'\centerline{'+images+'}'
    return re.sub(r'^\\pandocbounded.*$', arrange, s, flags=re.M)


def print_book(pages):
    preamble = (here / 'page.tex').read_text()
    leaves = []
    for i, heading, body, notes in pages:
        leaves.append(r'\leaf{'+str(i)+'}{'+heading+'}{'+'\n'+latex(body)+'\n}{\n'+latex(notes)+'\n}')
    tex = preamble + '\n'.join(leaves) + '\n\\end{document}\n'
    with TemporaryDirectory() as work:
        for _, image in plate.findall(source):
            to = Path(work, image[8:])
            to.parent.mkdir(parents=True, exist_ok=True)
            to.write_bytes((here/image).read_bytes())
        name = 'ordinary-' + sha256(tex.encode()).hexdigest()[:16]
        Path(work, name+'.tex').write_text(tex)
        env = dict(os.environ, SOURCE_DATE_EPOCH='1798588800', FORCE_SOURCE_DATE='1', TZ='UTC')
        for _ in range(2):
            run = subprocess.run(['xelatex', '-no-shell-escape', '-halt-on-error',
                                  '-interaction=nonstopmode', name+'.tex'], cwd=work, env=env,
                                 stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
            if run.returncode:
                raise RuntimeError(run.stdout[-1500:])
        for match in re.finditer(r'^(?:Page space|Overfull|Missing character).*',run.stdout,re.M):
            print(match[0])
        if re.search(r'^(?:Overfull|Missing character)', run.stdout, re.M):
            raise ValueError('Correct the typesetting before publication')
        pdf.write_bytes(Path(work, name+'.pdf').read_bytes())


def html(text):
    s = convert(text.replace('(../site/', '(../'), 'html5')
    s = re.sub(r'(<math display="block".*?</math>)', r'<span class="equation">\1</span>', s, flags=re.S)
    s = re.sub(r'<sup>(\d+a?)</sup>', r'<sup><a id="ref\1" href="#n\1">\1</a></sup>', s)
    s = re.sub(r'<p><strong>(\d+a?)\.</strong>',
               r'<p id="n\1"><a href="#ref\1" aria-label="Back to text \1">\1.</a>', s)
    s = s.replace('<p><img', '<p class="plate-row"><img')
    s = s.replace('<table>', '<div class="scroll"><table>').replace('</table>', '</table></div>')
    return s


def web(pages):
    out = []
    for i, heading, body, notes in pages:
        out.append(f'<section id="p{i}"><h2>{escape(heading)}</h2>\n{html(body)}\n'
                   f'<aside aria-label="Notes to section {i}">{html(notes)}</aside></section>')
    template = (here / 'page.html').read_text()
    return template.replace('@title', title).replace('@pages', '\n'.join(out))


def edition():
    files = [here / name for name in ['typeset.py', 'page.html', 'page.tex', 'how-long.md']]
    files.extend(here / image for _, image in plate.findall(source))
    return sha256(b''.join(sha256(f.read_bytes()).digest() for f in files)).hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    pages = list(sections())
    dest.mkdir(exist_ok=True)
    if not args.check:
        output = web(pages)
        print_book(pages)
        stamp = f'<!-- edition {edition()} pdf {sha256(pdf.read_bytes()).hexdigest()} -->'
        (dest/'index.html').write_text(output + stamp + '\n')
    text = subprocess.check_output(['pdftotext', pdf, '-'], text=True).split('\f')
    if len(text) != len(pages)+1:
        raise ValueError('A leaf was split')
    phone = (dest/'index.html').read_text()
    if not phone.endswith(f'<!-- edition {edition()} pdf {sha256(pdf.read_bytes()).hexdigest()} -->\n'):
        raise ValueError('Rebuild the reading copies with python3 paper/typeset.py')
    for i, heading, _, notes in pages:
        printed = ' '.join(text[i-1].split())
        if heading not in printed or f'<h2>{heading}</h2>' not in phone:
            raise ValueError(f'Missing section {i}')
        for label in number.findall(notes):
            if f'id="n{label}"' not in phone or f'{label}.' not in printed:
                raise ValueError(f'Missing note {label}')
    print(len(pages), 'pages. Section titles, local destinations and note numbers checked.')


if __name__ == '__main__':
    main()
