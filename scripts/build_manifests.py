#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
地山教育｜9to16-youtube-video 統一清單建置腳本（本機預覽與 GitHub Actions 共用唯一基準）
自動掃描 episodes/*.json、themes/*.css、blocks/*.js，產出一致格式與排序的：
  - manifest.json
  - plugins-manifest.json
"""

import glob
import json
import os
import re
import sys
from pathlib import Path


def build_episodes_manifest(root: Path) -> list:
    ep_dir = root / "episodes"
    entries = []
    if ep_dir.exists():
        for p in sorted(ep_dir.glob("*.json")):
            try:
                data = json.loads(p.read_text(encoding="utf-8"))
            except Exception as exc:
                print(f"⚠️  略過無法解析的集數檔 {p.name}: {exc}", file=sys.stderr)
                continue
            meta = data.get("meta", {})
            scenes = data.get("scenes", [])
            total_sec = round(sum(s.get("duration", 5000) for s in scenes) / 1000)
            entries.append({
                "id": p.stem,
                "title": meta.get("title", p.stem),
                "channel": meta.get("channel", "未分類"),
                "duration": meta.get("duration", f"{total_sec}s"),
                "date": meta.get("date", ""),
                "accent": meta.get("accent", "#38bdf8"),
                "sceneCount": len(scenes),
            })
    entries.sort(key=lambda x: (x.get("date", ""), x.get("id", "")), reverse=True)
    (root / "manifest.json").write_text(
        json.dumps(entries, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return entries


def build_plugins_manifest(root: Path) -> dict:
    themes = []
    for path_str in sorted(glob.glob(str(root / "themes" / "*.css"))):
        p = Path(path_str)
        theme_id = p.stem
        with p.open("r", encoding="utf-8") as f:
            head = "".join(f.readlines()[:15])
        m_label = re.search(r"@theme-label:\s*(.+?)\s*\*/", head)
        m_light = re.search(r"@theme-light:\s*(true|false)", head, re.I)
        m_trans = re.search(r"@theme-transition:\s*(slide|fade)", head, re.I)
        themes.append({
            "id": theme_id,
            "label": m_label.group(1).strip() if m_label else f"🎨 主題：{theme_id} (T)",
            "light": (m_light.group(1).lower() == "true") if m_light else False,
            "transition": m_trans.group(1).lower() if m_trans else "fade",
            "file": f"themes/{p.name}",
        })

    # 統一主題排序（對齊 v3.1：emerald-gold 最優先，確保本機與雲端輸出完全一致）
    theme_priority = {"emerald-gold": 0, "pixel-retro": 1, "editorial-ppt": 2}
    themes.sort(key=lambda t: (theme_priority.get(t["id"], 99), t["id"]))

    block_files = [
        f"blocks/{Path(p).name}"
        for p in sorted(glob.glob(str(root / "blocks" / "*.js")))
    ]

    def block_sort_key(rel: str):
        name = os.path.basename(rel)
        if name == "core-blocks.js":
            return (0, name)
        if name == "custom-blocks.js":
            return (2, name)
        return (1, name)

    block_files.sort(key=block_sort_key)
    manifest = {"themes": themes, "blocks": block_files}
    (root / "plugins-manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return manifest


def main() -> int:
    root = Path(__file__).resolve().parent.parent
    episodes = build_episodes_manifest(root)
    plugins = build_plugins_manifest(root)
    print(
        f"✅ 清單建置完成：manifest.json（{len(episodes)} 集）、"
        f"plugins-manifest.json（{len(plugins['themes'])} 主題 / {len(plugins['blocks'])} 積木）"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
