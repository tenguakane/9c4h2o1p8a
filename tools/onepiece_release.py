#!/usr/bin/env python3
"""Validate and package One Piece releases. No external Python dependencies.

Usage (run with a real checkout of the deployed repository as --base):
  python tools/onepiece_release.py STAGING --base DEPLOYED --stamp --out update.zip
  python tools/onepiece_release.py update.zip --base DEPLOYED
STAGING contains the candidate index.html and new/changed files only.
--stamp synchronizes build markers in candidate modules with their versioned paths.
Without --stamp a mismatch is an error. Unchanged modules are not repackaged.
Never edit an existing versioned JS path in place; copy it to a new revision.
"""
import argparse, re, sys, zipfile
from pathlib import Path, PurePosixPath
from html.parser import HTMLParser
from urllib.parse import urlsplit

SPECS = (
    ('wk-encyclopedia1116', 'data-wk-encyclopedia-build', '__wkEncyclopediaBuild'),
    ('wk-deck-timeline', 'data-wk-deck-build', '__wkDeckBuild'),
)

def fail(message):
    raise ValueError(message)

class Source:
    def __init__(self, path):
        self.path = Path(path) if path else None
        self.zip = zipfile.ZipFile(self.path) if self.path and self.path.is_file() else None
        if self.zip:
            names = [n for n in self.zip.namelist() if not n.endswith('/')]
            if len(names) != len(set(names)): fail('Duplicate paths in ZIP')
            self.names = set(names)
            for n in names:
                if PurePosixPath(n).is_absolute() or '..' in PurePosixPath(n).parts or '\\' in n:
                    fail('Unsafe ZIP path: ' + n)
        else: self.names = None
    def read(self, name):
        if not self.path: return None
        if self.zip: return self.zip.read(name) if name in self.names else None
        p = self.path / name
        return p.read_bytes() if p.is_file() else None
    def paths(self):
        if self.zip: return sorted(self.names)
        return sorted(p.relative_to(self.path).as_posix() for p in self.path.rglob('*') if p.is_file() and '.git' not in p.relative_to(self.path).parts)

class Tags(HTMLParser):
    def __init__(self): super().__init__(); self.scripts={}
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=='script' and a.get('id') in {s[0] for s in SPECS}:
            if a['id'] in self.scripts: fail('Duplicate script id: '+a['id'])
            self.scripts[a['id']]=a

def main():
    ap=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('candidate');ap.add_argument('--base');ap.add_argument('--stamp',action='store_true');ap.add_argument('--out');args=ap.parse_args()
    src,base=Source(args.candidate),Source(args.base)
    if args.out and not args.base: fail('--out requires a deployed baseline')
    if args.stamp and not args.out: fail('--stamp requires --out (source is never modified)')
    h=src.read('index.html')
    if not h: fail('index.html missing from candidate')
    h=h.decode('utf-8'); markers=re.findall(r'<!--wk-ver:(\d{1,2}\.\d{1,2}\.\d{4})\s*·\s*(\d+)-->',h)
    if len(markers)!=1: fail('Expected exactly one site version marker')
    site=int(markers[0][1]); tags=Tags();tags.feed(h); overrides={}
    if 'id="wk-site-version1721"' not in h or '__wkSiteVersion' not in h: fail('Independent site-version bootstrap missing')
    for name,attr,marker in SPECS:
        a=tags.scripts.get(name,{})
        url=urlsplit(a.get('src',''));p=url.path.removeprefix('./'); m=re.fullmatch(r'assets/js/v(\d+)/'+re.escape(name)+r'\.js',p)
        if not m: fail('Missing or invalid script path: '+name)
        rev=m[1]
        if int(rev)>site or a.get(attr)!=rev or a.get('data-wk-static-js')!=rev or url.query!='v='+rev: fail('HTML version/path/attributes mismatch: '+name)
        for ref,q in re.findall(r'assets/js/v(\d+)/'+re.escape(name)+r'\.js(?:\?v=(\d+))?',h):
            if ref!=rev or q!=rev: fail('Stale preload or reference: '+name)
        own=src.read(p); data=own if own is not None else base.read(p)
        if data is None: fail('Required module missing: '+p)
        s=data.decode('utf-8'); pattern=r'(window\.'+marker+r'\s*=\s*")[0-9]+("\s*;)'
        matches=list(re.finditer(pattern,s))
        if len(matches)!=1: fail('Expected exactly one literal module marker: '+marker)
        actual=re.search(r'"(\d+)"',matches[0][0])[1]
        if actual!=rev:
            if args.stamp and own is not None:
                s=re.sub(pattern,lambda m:m[1]+rev+m[2],s);data=s.encode('utf-8');overrides[p]=data
                print(f'STAMP {name}: {actual} -> {rev}')
            else: fail(f'{name}: declared {rev}, actual {actual}')
        if name=='wk-encyclopedia1116' and not re.search(r'const\s+WIKI_VERSION\s*=\s*String\(window\.__wkSiteVersion',s): fail('WIKI_VERSION must be derived from the page, not the resource revision')
        print(f'OK {name} revision {rev} (site {site})')
    if args.out:
        changed={}
        for p in src.paths():
            data=overrides.get(p)
            if data is None: data=src.read(p)
            old=base.read(p)
            if old==data: continue
            if old is not None and re.match(r'assets/js/v\d+/',p): fail('Existing versioned module modified in place: '+p)
            changed[p]=data
        if 'index.html' not in changed: fail('Candidate index.html unchanged from deployed baseline')
        out=Path(args.out)
        with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
            for p,data in sorted(changed.items()): z.writestr(p,data)
        with zipfile.ZipFile(out) as z:
            if z.testzip(): fail('ZIP CRC check failed')
        print(f'PACKED {out}: {len(changed)} files')
    print('PASS: release version contract')

if __name__=='__main__':
    try: main()
    except (ValueError,OSError,zipfile.BadZipFile,UnicodeError) as e:
        print('RELEASE BLOCKED:',e,file=sys.stderr);sys.exit(1)
