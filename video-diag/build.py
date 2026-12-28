"""生成 video-diag 书签产物：script-diag.js（注入主脚本 @match 规则）、install.html、bookmarklet*.txt"""
import json
import pathlib
import re
import urllib.parse

d = pathlib.Path(__file__).resolve().parent
root = d.parent


def minify(code: str) -> str:
    lines = []
    for line in code.splitlines():
        s = line.strip()
        if not s or s.startswith('//'):
            continue
        lines.append(s)
    return ' '.join(lines)


def to_url(code: str) -> str:
    return 'javascript:' + urllib.parse.quote(code, safe="!'()*-._~")


def main() -> None:
    src_main = (root / 'html5-video-tools.user.js').read_text(encoding='utf-8')
    hdr = src_main.split('// ==/UserScript==')[0]
    rules = {
        'match': re.findall(r'^// @match\s+(\S+)', hdr, re.M),
        'include': re.findall(r'^// @include\s+(\S+)', hdr, re.M),
        'exclude': re.findall(r'^// @exclude\s+(\S+)', hdr, re.M),
    }

    # 1) 视频诊断书签
    src1 = (d / 'diag-src.js').read_text(encoding='utf-8')
    url1 = to_url(minify(src1))

    # 2) 脚本诊断书签（注入规则快照）
    tpl = (d / 'script-diag.tpl.js').read_text(encoding='utf-8')
    built = tpl.replace('__RULES__', json.dumps(rules, ensure_ascii=False))
    (d / 'script-diag.js').write_text(built, encoding='utf-8')
    url2 = to_url(minify(built))

    # 3) 安装页
    inst = (d / 'install.tpl.html').read_text(encoding='utf-8')
    inst = inst.replace('__BM_URL__', url1).replace('__BM2_URL__', url2)
    (d / 'install.html').write_text(inst, encoding='utf-8')

    (d / 'bookmarklet.txt').write_text(url1, encoding='utf-8')
    (d / 'bookmarklet2.txt').write_text(url2, encoding='utf-8')
    print('bookmarklet1 (video):', len(url1), 'chars | bookmarklet2 (script):', len(url2), 'chars | rules:', {k: len(v) for k, v in rules.items()})


if __name__ == '__main__':
    main()
