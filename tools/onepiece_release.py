#!/usr/bin/env python3
"""Validate and package One Piece releases. No external Python dependencies.

Usage (run with a real checkout of the deployed repository as --base):
  python tools/onepiece_release.py STAGING --base DEPLOYED --stamp --out update.zip
  python tools/onepiece_release.py update.zip --base DEPLOYED
STAGING contains the candidate index.html and new/changed files only.
Core encyclopedia and deck scripts must be inline. --stamp is retained for CLI compatibility; inline completion markers follow the HTML version. Unchanged files are not repackaged.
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

INLINE_UI = ('story-useful-cabin-card-view-logic', 'cabin-new-experience-logic', 'useful-article-images-and-view-fix-script', 'cabin-progress-dashboard-feature', 'wiki-collection-arc-statistics', 'wiki-cabin-redesign-script', 'wiki-story-tools-script', 'wiki-editor-tools-script')

INLINE_UI_1785 = ('story-article-photo-support', 'cabin-storyline-vertical-timeline', 'wiki-character-article-plus', 'wiki-cabin-compact-script', 'wiki-cabin-storyline-compact-script', 'wiki-cabin-extra-tabs', 'wiki-editor-plus', 'wiki-editor-comfort', 'wiki-editor-fill')

INLINE_UI_1786 = ('wiki-tilt', 'wiki-card-fx', 'wiki-medal-fx', 'wiki-gyro', 'wiki-settings', 'wiki-title-font', 'wiki-title-style-v1-js', 'wiki-card-style-v1-js', 'wiki-fx-groups', 'wiki-bolt-v1-js', 'wiki-fx-v5-js')

INLINE_UI_1787 = ('wk-profile-js', 'wk-mobile-live1236', 'wk-panorama1300')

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
        if tag=='script' and a.get('id') in ({s[0] for s in SPECS} | set(INLINE_UI) | set(INLINE_UI_1785) | set(INLINE_UI_1786) | set(INLINE_UI_1787) | {"wiki-cloud-module"}):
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
        if not a or 'src' in a or a.get(attr)!='inline': fail('Core runtime must be inline: '+name)
        match=re.search(r'<script\b[^>]*\bid="'+re.escape(name)+r'"[^>]*>([\s\S]*?)</script\s*>',h,re.I)
        if not match or not match[1].strip(): fail('Missing inline body: '+name)
        if not re.search(r'\b(?:window|w)\.'+marker+r'\s*=\s*v\[1\]',match[1]): fail('Missing completion marker: '+marker)
        if name=='wk-encyclopedia1116':
            if not re.search(r'const\s+WIKI_VERSION\s*=\s*String\(window\.__wkSiteVersion',match[1]): fail('WIKI_VERSION must be derived from the page')
            if re.search(r'assets/js/v\d+/wk-encyclopedia1116\.js',h): fail('External encyclopedia reference')
        print(f'OK {name} inline (site {site})')
    if site >= 1784:
        for name in INLINE_UI:
            a=tags.scripts.get(name,{})
            if not a or 'src' in a or 'data-wk-static-js' in a or a.get('data-wk-inline-js')!='1784':
                fail('UI runtime must be inline: '+name)
            match=re.search(r'<script\b[^>]*\bid="'+re.escape(name)+r'"[^>]*>([\s\S]*?)</script\s*>',h,re.I)
            if not match or not match[1].strip(): fail('Missing inline UI body: '+name)
    if site >= 1785:
        for name in INLINE_UI_1785 + ('wiki-cloud-module',):
            a=tags.scripts.get(name,{})
            if not a or 'src' in a or 'data-wk-static-js' in a or a.get('data-wk-inline-js')!='1785':
                fail('v1785 runtime must be inline: '+name)
            match=re.search(r'<script\b[^>]*\bid="'+re.escape(name)+r'"[^>]*>([\s\S]*?)</script\s*>',h,re.I)
            if not match or not match[1].strip(): fail('Missing inline body: '+name)
        if tags.scripts['wiki-cloud-module'].get('data-wk-cloud-validation')!='1759' or 'assets/js/v1602/wiki-cloud-module.js' in h:
            fail('Cloud source must be embedded with v1759 validator')
    if site >= 1786:
        for name in INLINE_UI_1786:
            a=tags.scripts.get(name,{})
            if not a or 'src' in a or 'data-wk-static-js' in a or a.get('data-wk-inline-js')!='1786':
                fail('v1786 runtime must be inline: '+name)
            match=re.search(r'<script\b[^>]*\bid="'+re.escape(name)+r'"[^>]*>([\s\S]*?)</script\s*>',h,re.I)
            if not match or not match[1].strip(): fail('Missing inline body: '+name)
    if site >= 1787:
        for name in INLINE_UI_1787:
            a=tags.scripts.get(name,{})
            if not a or 'src' in a or a.get('data-wk-inline-js')!='1787':
                fail('Friends navigation must be inline: '+name)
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
