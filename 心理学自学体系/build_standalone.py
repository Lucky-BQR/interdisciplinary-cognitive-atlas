# -*- coding: utf-8 -*-
"""
心智奥德赛 (Psyche Odyssey) · 全库完整性校验与单文件便携离线版打包脚本
用法：python build_standalone.py
作用：
  1. 检查所有模块化 JS/CSS 文件是否存在且 UTF-8 编码合法；
  2. 将 css/style.css、data/01..05.js、js/lab_experiments.js、js/app.js 内联进单个 HTML，
     输出「心智奥德赛_独立单文件版.html」，方便单文件随身拷贝分享。
"""

import base64
from pathlib import Path

ROOT = Path(__file__).resolve().parent

REQUIRED_FILES = [
    "index.html",
    "css/style.css",
    "data/01_curriculum.js",
    "data/02_concepts_schools.js",
    "data/03_roundtable_cases.js",
    "data/04_effects_studies.js",
    "data/05_scales_emotions.js",
    "data/06_v2_expansion.js",
    "data/07_v3_concepts.js",
    "data/08_v3_cases_books.js",
    "js/lab_experiments.js",
    "js/app.js",
    "icon.svg",
]


def build():
    missing = [f for f in REQUIRED_FILES if not (ROOT / f).exists()]
    if missing:
        raise FileNotFoundError(f"缺少必要文件: {missing}")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "css/style.css").read_text(encoding="utf-8")
    svg_bytes = (ROOT / "icon.svg").read_bytes()
    svg_b64 = base64.b64encode(svg_bytes).decode("ascii")

    html = html.replace(
        '<link rel="icon" type="image/svg+xml" href="icon.svg" />',
        f'<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,{svg_b64}" />',
    )
    html = html.replace('<link rel="manifest" href="manifest.json" />', "")
    html = html.replace(
        '<link rel="stylesheet" href="css/style.css" />',
        f"<style>\n{css}\n</style>",
    )

    scripts = [
        "data/01_curriculum.js",
        "data/02_concepts_schools.js",
        "data/03_roundtable_cases.js",
        "data/04_effects_studies.js",
        "data/05_scales_emotions.js",
        "data/06_v2_expansion.js",
        "data/07_v3_concepts.js",
        "data/08_v3_cases_books.js",
        "js/lab_experiments.js",
        "js/app.js",
    ]

    for sp in scripts:
        code = (ROOT / sp).read_text(encoding="utf-8")
        # 防止 JS 字符串中若出现 </script> 提前闭合标签
        safe_code = code.replace("</script>", "<\\/script>")
        tag = f'<script src="{sp}"></script>'
        if tag not in html:
            raise ValueError(f"在 index.html 中未找到标签: {tag}")
        html = html.replace(tag, f"<script>\n{safe_code}\n</script>", 1)

    out_path = ROOT / "心智奥德赛_独立单文件版.html"
    out_path.write_text(html, encoding="utf-8")
    size_kb = out_path.stat().st_size / 1024
    print(f"[OK] 单文件离线版构建完成: {out_path.name} ({size_kb:.1f} KB)")


if __name__ == "__main__":
    build()
