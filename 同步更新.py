# -*- coding: utf-8 -*-
"""
跨学科认知体系 · 一键同步脚本
=================================
把 Excel 总库作为唯一“数据母本”，自动刷新交互网页（code_artifact.html）。

使用方式：双击「同步更新.bat」，或在本文件夹运行  python 同步更新.py

每次运行会依次完成：
  1. 自动备份 Excel 与网页到「备份/时间戳/」（只轮换自动备份，保留最近 10 份）
  2. 把「个人迭代扩展录入池」中填写完整的新词条并入「全域核心词条总库」（自动编号），并清空录入池对应行
  3. 如果在本文件夹或「下载」文件夹里找到网页导出的「认知星图_学习进度_*.json」，
     把其中的掌握状态、阅读状态（未读/在读/已读/重读精读）及个人笔记写回 Excel
  4. 自动补全「导图短名」列，并同步刷新各分表标题中的词条/样板/桥梁/书单统计文案
  5. 用 Excel 最新内容重新生成网页内嵌数据

注意：运行前请先关闭 Excel / WPS 中打开的总库文件，否则无法保存。
"""
import copy
import datetime as dt
import glob
import json
import os
import re
import shutil
import sys

try:
    import openpyxl
    from openpyxl.packaging.custom import StringProperty
except ImportError:
    print('缺少 openpyxl，请先运行：pip install openpyxl')
    sys.exit(1)

BASE = os.path.dirname(os.path.abspath(__file__))
XL = os.path.join(BASE, '跨学科认知体系总库_80学科核心词条与大师著作.xlsx')
HTML = os.path.join(BASE, 'code_artifact.html')

LEVELS = ['未开始', '初识概念', '已入导图', '融会贯通']
BOOK_LEVELS = ['未读', '在读', '已读', '重读精读']
TIERS = ['1-基石公理', '2-核心机制', '3-结构与方法', '4-模型与命题']
S_OVERVIEW, S_BRIDGE, S_LIB, S_BOOK, S_POOL, S_STATE = (
    '全景80学科与大师著作总览', '跨学科同构连接桥梁', '全域核心词条总库',
    '大师级必读著作殿堂', '个人迭代扩展录入池', '个人专题与记忆曲线')
SYNC_PROP = 'progress_synced_at'
HDR = 5  # 各分表的表头行号（总览表除外）


def s(v):
    return '' if v is None else str(v).strip()


def short_name(name):
    """去掉括号里的补充说明，得到适合导图节点的短名"""
    t, prev = str(name), None
    while prev != t:
        prev = t
        t = re.sub(r'（[^（）]*）', '', t)
        t = re.sub(r'\([^()]*\)', '', t)
    t = re.sub(r'\s+', ' ', t).strip(' ：:，,')
    return t if len(t) >= 2 else str(name)


def copy_style(src, dst):
    dst.font, dst.fill, dst.border = copy.copy(src.font), copy.copy(src.fill), copy.copy(src.border)
    dst.alignment, dst.number_format = copy.copy(src.alignment), src.number_format


def data_rows(ws, start=HDR + 1):
    """返回首列非空的数据行号列表"""
    return [r for r in range(start, ws.max_row + 1) if s(ws.cell(r, 1).value)]


# ───────────────────────── 1. 备份 ─────────────────────────
def backup():
    d = os.path.join(BASE, '备份', dt.datetime.now().strftime('%Y%m%d_%H%M%S'))
    os.makedirs(d, exist_ok=True)
    for f in (XL, HTML):
        if os.path.exists(f):
            shutil.copy2(f, d)
    # 只轮换自动备份（时间戳命名的文件夹），手动保留的其他文件夹不动
    olds = sorted(p for p in glob.glob(os.path.join(BASE, '备份', '*'))
                  if re.match(r'\d{8}_\d{6}$', os.path.basename(p)))
    for o in olds[:-10]:
        shutil.rmtree(o, ignore_errors=True)
    print(f'[1/5] 已备份到 备份\\{os.path.basename(d)}')


# ───────────────────────── 2. 录入池并入总库 ─────────────────────────
def merge_pool(wb, disc_by_name):
    pool, lib = wb[S_POOL], wb[S_LIB]
    lib_rows = data_rows(lib)
    max_no = {}
    for r in lib_rows:
        m = re.match(r'(D\d{2,3})-(\d+)$', s(lib.cell(r, 1).value))
        if m:
            max_no[m.group(1)] = max(max_no.get(m.group(1), 0), int(m.group(2)))
    existing = {(s(lib.cell(r, 3).value), s(lib.cell(r, 6).value)) for r in lib_rows}
    tpl = lib_rows[-1]
    last = tpl
    merged, skipped = [], []
    for r in range(HDR + 1, pool.max_row + 1):
        vals = [pool.cell(r, c).value for c in range(1, 12)]
        zh, disc_name = s(vals[5]), s(vals[2])
        if not zh or s(vals[0]).startswith('[Example]') or '示例行' in s(vals[8]):
            continue
        disc = disc_by_name.get(disc_name)
        tier = s(vals[3])
        if not disc:
            skipped.append(f'第{r}行「{zh}」：学科名称「{disc_name}」与总览表不一致')
            continue
        if tier not in TIERS:
            skipped.append(f'第{r}行「{zh}」：四层概念角色需从下拉框选择（{" / ".join(TIERS)}）')
            continue
        if (disc_name, zh) in existing:
            skipped.append(f'第{r}行「{zh}」：总库中该学科已有同名词条')
            continue
        code = disc['code']
        cid = s(vals[0])
        if not re.match(rf'{code}-\d+$', cid):
            max_no[code] = max_no.get(code, 0) + 1
            cid = f'{code}-{max_no[code]:03d}'
        prompt = s(vals[8]) or (f'请从第一性原理出发，解释{disc_name}中的「{zh}」解决了什么核心问题、'
                                f'成立前提与反例边界在哪里，并给出两个跨学科的类比映射。')
        row = [cid, disc['domain'], disc_name, tier, s(vals[4]) or '个人扩展', zh, s(vals[6]),
               s(vals[7]), prompt, s(vals[9]) or '未开始', s(vals[10]), short_name(zh)]
        last += 1
        for c, v in enumerate(row, 1):
            cell = lib.cell(last, c)
            cell.value = v
            copy_style(lib.cell(tpl, c), cell)
        lib.row_dimensions[last].height = lib.row_dimensions[tpl].height
        existing.add((disc_name, zh))
        for c in range(1, 12):
            pool.cell(r, c).value = None
        merged.append(f'{cid} {zh}')
    lib.auto_filter.ref = f'A{HDR}:L{last}'
    print(f'[2/5] 录入池：并入 {len(merged)} 条' + (('：' + '、'.join(merged)) if merged else ''))
    for msg in skipped:
        print('      ⚠ 未并入 ' + msg)


# ───────────────────────── 3. 导入网页导出的学习进度与笔记 ─────────────────────────
def get_prop(wb, name):
    try:
        for p in wb.custom_doc_props.props:
            if p.name == name:
                return p.value
    except Exception:
        pass
    return None


def set_prop(wb, name, value):
    try:
        props = wb.custom_doc_props
        for p in list(props.props):
            if p.name == name:
                props.props.remove(p)
        props.append(StringProperty(name=name, value=str(value)))
    except Exception as e:
        print('      ⚠ 无法记录同步时间：', e)


def import_progress(wb):
    synced_at = int(get_prop(wb, SYNC_PROP) or 0)
    dirs = [BASE, os.path.join(os.path.expanduser('~'), 'Downloads')]
    files = []
    for d in dirs:
        for f in glob.glob(os.path.join(d, '认知星图_学习进度_*.json')):
            try:
                p = json.load(open(f, encoding='utf-8'))
                if p.get('app') == 'cog-starmap' and int(p.get('exportedAt', 0)) > synced_at:
                    files.append((int(p['exportedAt']), f, p))
            except Exception as e:
                print(f'      ⚠ 跳过无法读取的进度文件 {f}：{e}')
    if not files:
        print('[3/5] 没有发现新的网页进度文件（如需写回，请先在网页右上角点「导出进度」）')
        return synced_at
    lib, book = wb[S_LIB], wb[S_BOOK]
    lib_rows = data_rows(lib)
    lib_row = {s(lib.cell(r, 1).value): r for r in lib_rows}
    book_row = {s(book.cell(r, 1).value): r for r in data_rows(book)}
    existing_pairs = {(s(lib.cell(r, 3).value), s(lib.cell(r, 6).value)) for r in lib_rows}
    max_no = {}
    for r in lib_rows:
        m = re.match(r'(D\d{2,3})-(\d+)$', s(lib.cell(r, 1).value))
        if m:
            max_no[m.group(1)] = max(max_no.get(m.group(1), 0), int(m.group(2)))
    ov = wb[S_OVERVIEW]
    disc_by_code = {}
    for r in range(1, ov.max_row + 1):
        c = s(ov.cell(r, 1).value)
        if re.match(r'D\d{2,3}$', c):
            disc_by_code[c] = {'domain': s(ov.cell(r, 2).value), 'name': s(ov.cell(r, 3).value)}

    latest_c, latest_b, new_items = {}, {}, []
    latest_srs, latest_cols, latest_cols_t = {}, None, -1
    for _, f, p in sorted(files):
        for cid, v in (p.get('concepts') or {}).items():
            if cid not in latest_c or v.get('t', 0) >= latest_c[cid].get('t', 0):
                latest_c[cid] = v
        for bid, v in (p.get('books') or {}).items():
            if bid not in latest_b or v.get('t', 0) >= latest_b[bid].get('t', 0):
                latest_b[bid] = v
        for nc in (p.get('newConcepts') or []):
            if isinstance(nc, dict) and nc.get('code') and nc.get('zh'):
                new_items.append(nc)
        for cid, sv in (p.get('srs') or {}).items():
            if isinstance(sv, dict) and (cid not in latest_srs or sv.get('last', 0) >= latest_srs[cid].get('last', 0)):
                latest_srs[cid] = sv
        if isinstance(p.get('collections'), list) and int(p.get('exportedAt', 0)) >= latest_cols_t:
            latest_cols = p.get('collections')
            latest_cols_t = int(p.get('exportedAt', 0))

    # 先将网页端「＋ 录新词」捕获的新词条正式编号并写入总库
    n_new = 0
    tpl = lib_rows[-1]
    last_lib = tpl
    tier_colors = {
        '1-基石公理': ('FFE0F2FE', 'FF075985'),
        '2-核心机制': ('FFDCFCE7', 'FF166534'),
        '3-结构与方法': ('FFFEF3C7', 'FF92400E'),
        '4-模型与命题': ('FFF3E8FF', 'FF6B21A8'),
    }
    for nc in new_items:
        code = s(nc.get('code'))
        zh = s(nc.get('zh'))
        dmeta = disc_by_code.get(code)
        if not dmeta or not zh or (dmeta['name'], zh) in existing_pairs:
            continue
        tier = s(nc.get('tier')) if s(nc.get('tier')) in TIERS else TIERS[0]
        max_no[code] = max_no.get(code, 0) + 1
        cid = f'{code}-{max_no[code]:03d}'
        st = s(nc.get('status')) if s(nc.get('status')) in LEVELS else '初识概念'
        row = [cid, dmeta['domain'], dmeta['name'], tier, s(nc.get('branch')) or '个人扩展',
               zh, s(nc.get('ref')) or '个人沉淀', s(nc.get('essence')), s(nc.get('prompt')),
               st, s(nc.get('note')), s(nc.get('short')) or short_name(zh)]
        last_lib += 1
        for col, val in enumerate(row, 1):
            cell = lib.cell(last_lib, col)
            cell.value = val
            copy_style(lib.cell(tpl, col), cell)
            if col == 4 and tier in tier_colors:
                from openpyxl.styles import PatternFill
                bg, fg = tier_colors[tier]
                cell.fill = PatternFill('solid', fgColor=bg)
                nf = copy.copy(lib.cell(tpl, col).font)
                nf.color = fg
                nf.bold = True
                cell.font = nf
        lib.row_dimensions[last_lib].height = lib.row_dimensions[tpl].height
        existing_pairs.add((dmeta['name'], zh))
        lib_row[cid] = last_lib
        n_new += 1
    if n_new:
        lib.auto_filter.ref = f'A{HDR}:L{last_lib}'

    nc = nb = 0
    for cid, v in latest_c.items():
        if cid in lib_row:
            r = lib_row[cid]
            if 'lvl' in v and 0 <= int(v['lvl']) < len(LEVELS):
                lib.cell(r, 10).value = LEVELS[int(v['lvl'])]
            if 'note' in v and v['note'] is not None:
                lib.cell(r, 11).value = str(v['note'])
            nc += 1
    for bid, v in latest_b.items():
        if bid in book_row:
            r = book_row[bid]
            cell = book.cell(r, 9)
            if v.get('status') in BOOK_LEVELS:
                cell.value = v['status']
            elif 'read' in v:
                if v['read']:
                    if s(cell.value) not in ('已读', '重读精读'):
                        cell.value = '已读'
                elif s(cell.value) in ('已读', '重读精读'):
                    cell.value = '未读'
            if 'note' in v and v['note'] is not None:
                book.cell(r, 10).value = str(v['note'])
            nb += 1
    # 同步保存遗忘曲线（SRS/费曼自述）与个人专题收藏夹到独立工作表
    n_srs = n_col = 0
    if latest_srs or latest_cols is not None:
        if S_STATE not in wb.sheetnames:
            st_ws = wb.create_sheet(S_STATE)
            st_ws['A1'] = '个人专题收藏夹与科学遗忘曲线档案（由网页端「导出进度」自动双向同步）'
            st_ws['A3'] = '记录类型'
            st_ws['B3'] = '标识ID'
            st_ws['C3'] = '名称或词条'
            st_ws['D3'] = '摘要信息（费曼自述 / 专题描述）'
            st_ws['E3'] = '结构化同步载荷(JSON)'
            st_ws.column_dimensions['A'].width = 14
            st_ws.column_dimensions['B'].width = 18
            st_ws.column_dimensions['C'].width = 28
            st_ws.column_dimensions['D'].width = 48
            st_ws.column_dimensions['E'].width = 60
        else:
            st_ws = wb[S_STATE]
        # 读出已有记录进行合并，避免局部导出覆盖历史
        merged_srs, merged_cols = {}, []
        for r in range(4, st_ws.max_row + 1):
            kind = s(st_ws.cell(r, 1).value)
            rid = s(st_ws.cell(r, 2).value)
            raw = s(st_ws.cell(r, 5).value)
            if not raw:
                continue
            try:
                obj = json.loads(raw)
            except Exception:
                continue
            if kind == 'SRS' and rid:
                merged_srs[rid] = obj
            elif kind == 'COLLECTION' and isinstance(obj, dict):
                merged_cols.append(obj)
        for cid, sv in latest_srs.items():
            if cid not in merged_srs or sv.get('last', 0) >= merged_srs[cid].get('last', 0):
                merged_srs[cid] = sv
        if latest_cols is not None:
            merged_cols = latest_cols
        # 清空旧数据行后重写
        if st_ws.max_row >= 4:
            st_ws.delete_rows(4, st_ws.max_row - 3)
        rr = 4
        for col_obj in merged_cols:
            st_ws.cell(rr, 1).value = 'COLLECTION'
            st_ws.cell(rr, 2).value = s(col_obj.get('id'))
            st_ws.cell(rr, 3).value = s(col_obj.get('name'))
            st_ws.cell(rr, 4).value = f'{s(col_obj.get("desc"))}（共 {len(col_obj.get("items") or [])} 词）'
            st_ws.cell(rr, 5).value = json.dumps(col_obj, ensure_ascii=False, separators=(',', ':'))
            rr += 1
            n_col += 1
        for cid in sorted(merged_srs.keys()):
            sv = merged_srs[cid]
            st_ws.cell(rr, 1).value = 'SRS'
            st_ws.cell(rr, 2).value = cid
            zh_lbl = s(lib.cell(lib_row[cid], 6).value) if cid in lib_row else cid
            st_ws.cell(rr, 3).value = zh_lbl
            st_ws.cell(rr, 4).value = s(sv.get('feynman')) or f'复习{sv.get("reps", 0)}次 · 间隔{sv.get("interval", 0)}天'
            st_ws.cell(rr, 5).value = json.dumps(sv, ensure_ascii=False, separators=(',', ':'))
            rr += 1
            n_srs += 1

    newest = max(t for t, _, _ in files)
    set_prop(wb, SYNC_PROP, newest)
    names = '、'.join(os.path.basename(f) for _, f, _ in sorted(files))
    extra = f'、{n_srs} 条记忆曲线、{n_col} 个个人专题' if (n_srs or n_col) else ''
    print(f'[3/5] 已从 {names} 写入 {n_new} 条网页新词、更新 {nc} 个词条状态/笔记、{nb} 本书状态/笔记{extra}')
    return newest


# ───────────────────────── 4/5. 刷新表头统计并生成网页数据 ─────────────────────────
def build_data(wb, synced_at):
    ov = wb[S_OVERVIEW]
    domains, disciplines = [], []
    hdr_row = next(r for r in range(1, 30) if s(ov.cell(r, 1).value) == '编号')
    for r in range(hdr_row + 1, ov.max_row + 1):
        code = s(ov.cell(r, 1).value)
        if not re.match(r'D\d{2,3}$', code):
            continue
        dom = s(ov.cell(r, 2).value)
        if dom not in domains:
            domains.append(dom)
        target = ov.cell(r, 6).value
        disciplines.append({'code': code, 'domain': dom, 'name': s(ov.cell(r, 3).value),
                            'en': s(ov.cell(r, 11).value), 'essence': s(ov.cell(r, 4).value),
                            'target': target if isinstance(target, (int, float)) else None})
    by_name = {d['name']: d for d in disciplines}
    codes = {d['code'] for d in disciplines}

    ws = wb[S_BRIDGE]
    bridges = []
    for r in data_rows(ws):
        v = [ws.cell(r, c).value for c in range(1, 7)]
        bc = [c for c in dict.fromkeys(re.findall(r'\bD\d{2,3}\b', s(v[2]))) if c in codes]
        bridges.append({'id': s(v[0]), 'title': s(v[1]), 'codes': bc, 'terms': s(v[3]),
                        'mech': s(v[4]), 'prompt': s(v[5])})

    ws = wb[S_BOOK]
    books = []
    for r in data_rows(ws):
        v = [ws.cell(r, c).value for c in range(1, 12)]
        d = by_name.get(s(v[2]))
        if not d:
            print(f'      ⚠ 书单第{r}行学科「{s(v[2])}」未在总览表中找到，已跳过')
            continue
        b_concepts = list(dict.fromkeys(re.findall(r'\bD\d{2,3}-\d{3}\b', s(v[10]))))
        books.append({'id': s(v[0]), 'code': d['code'], 'domain': d['domain'], 'disc': d['name'],
                      'title': s(v[4]), 'author': s(v[5]), 'stage': s(v[3]), 'value': s(v[6]),
                      'prompt': s(v[7]), 'status': s(v[8]) or '未读', 'note': s(v[9]),
                      'concepts': b_concepts})

    ws = wb[S_LIB]
    concepts, fixed_short = [], 0
    disc_counts = {}
    for r in data_rows(ws):
        v = [ws.cell(r, c).value for c in range(1, 13)]
        cid = s(v[0])
        code = cid.split('-')[0]
        if code not in codes:
            print(f'      ⚠ 总库第{r}行编号「{cid}」不属于任何学科，已跳过')
            continue
        short = s(v[11])
        if not short:
            short = short_name(s(v[5]))
            ws.cell(r, 12).value = short
            fixed_short += 1
        disc_counts[code] = disc_counts.get(code, 0) + 1
        concepts.append({'id': cid, 'code': code, 'domain': s(v[1]), 'disc': s(v[2]), 'tier': s(v[3]),
                         'branch': s(v[4]) or '未分组', 'zh': s(v[5]), 'short': short, 'ref': s(v[6]),
                         'essence': s(v[7]), 'prompt': s(v[8]), 'status': s(v[9]) or '未开始',
                         'note': s(v[10])})

    # 自动刷新 Excel 标题中的统计数字，避免文案与实际数据脱节
    n_c, n_b, n_br, n_d = len(concepts), len(books), len(bridges), len(disciplines)
    n_flag = sum(1 for c in codes if disc_counts.get(c, 0) >= 50)
    n_super = sum(1 for c in codes if disc_counts.get(c, 0) >= 180)
    n_skel = n_d - n_flag
    ov['A1'] = f'个人跨学科认知体系总库 · {len(domains)} 大人类文明门类 × {n_d} 核心学科全景图与大师著作总览'
    ov['A2'] = f'全学科 100% 已点亮核心词库（共 {n_c:,} 个核心元词条 + {n_b} 部大师必读经典 + {n_br} 条跨学科同构桥梁）'
    ov['C7'] = f'{n_d} 个学科核心殿堂 100% 全部就位'
    ov['E7'] = (f'✦ 全部 {n_flag} 座百词殿堂大圆满（含 {n_super} 座 200 词超级旗舰）'
                if n_skel == 0 else f'含 {n_flag} 个百词深挖殿堂样板 + {n_skel} 个十二词基石骨架')
    wb[S_LIB]['A1'] = f'全域 {n_d} 学科核心元词条总库（共 {n_c:,} 个核心锚点 · {len(domains)} 大门类全覆盖）'
    wb[S_BRIDGE]['A1'] = f'跨学科底层同构连接桥梁（{n_br} 条打通东西方哲宗、音乐艺术、临床医疗与数理AI的超维枢纽）'
    wb[S_BOOK]['A1'] = f'{n_d} 学科大师级奠基与必读著作殿堂（共 {n_b} 部人类经典 · 按「入门破冰 → 学科基石 → 高阶巅峰 → 当代前沿」四阶严选）'

    valid_cids = {c['id'] for c in concepts}
    for b in books:
        b['concepts'] = [cid for cid in b.get('concepts', []) if cid in valid_cids]

    daily_articles = load_daily_articles(valid_cids)

    synced_srs, synced_cols = {}, []
    if S_STATE in wb.sheetnames:
        st_ws = wb[S_STATE]
        for r in range(4, st_ws.max_row + 1):
            kind, rid, raw = s(st_ws.cell(r, 1).value), s(st_ws.cell(r, 2).value), s(st_ws.cell(r, 5).value)
            if not raw:
                continue
            try:
                obj = json.loads(raw)
            except Exception:
                continue
            if kind == 'SRS' and rid:
                synced_srs[rid] = obj
            elif kind == 'COLLECTION' and isinstance(obj, dict):
                synced_cols.append(obj)

    print(f'[4/5] 导图短名：补全 {fixed_short} 条；百词殿堂样板：{n_flag} 个；跨界桥梁：{n_br} 条；每日精读：{len(daily_articles)} 篇')
    meta = {
        'builtAt': dt.datetime.now().strftime('%Y-%m-%d %H:%M'),
        'progressSyncedAt': synced_at,
        'levels': LEVELS,
        'bookLevels': BOOK_LEVELS,
    }
    return {'meta': meta, 'domains': domains, 'disciplines': disciplines, 'bridges': bridges,
            'books': books, 'concepts': concepts, 'dailyArticles': daily_articles,
            'syncedSrs': synced_srs, 'syncedCollections': synced_cols}


def load_daily_articles(valid_cids):
    """自动扫描「每日认知拓展/*.md」解析深度长文、关联总库词条与文末检验题"""
    daily_dir = os.path.join(BASE, '每日认知拓展')
    if not os.path.isdir(daily_dir):
        return []
    articles = []
    for fn in sorted(os.listdir(daily_dir)):
        if not fn.endswith('.md') or fn == '学习记录.md':
            continue
        fp = os.path.join(daily_dir, fn)
        try:
            txt = open(fp, encoding='utf-8').read()
        except Exception:
            continue
        m_title = re.search(r'^#\s+(.+)$', txt, re.M)
        title = m_title.group(1).strip() if m_title else os.path.splitext(fn)[0]
        m_num = re.search(r'第\s*(\d+)\s*篇', fn + ' ' + title)
        aid = f'DAY-{int(m_num.group(1)):03d}' if m_num else f'DAY-{len(articles) + 1:03d}'
        m_theme = re.search(r'\*\*主题\*\*[：:]\s*(.+)', txt)
        m_date = re.search(r'\*\*日期\*\*[：:]\s*([^\s*（(]+)', txt)
        m_diff = re.search(r'\*\*难度\*\*[：:]\s*([^\n*]+?)(?:\s*\*\*|$)', txt)
        m_dur = re.search(r'\*\*预计用时\*\*[：:]\s*([^\n]+)', txt)
        # 优先提取头部声明词条，再补充正文全部合法词条
        cids = [c for c in dict.fromkeys(re.findall(r'\bD\d{2,3}-\d{3}\b', txt)) if c in valid_cids]
        # 提取费曼大白话一句话精要（若无则取第 1 个引用块）
        m_feyn = re.search(r'\*\*费曼大白话版\*\*[^\n]*\n+>\s*(.+)', txt)
        summary = m_feyn.group(1).strip() if m_feyn else (m_theme.group(1).strip() if m_theme else title)
        # 提取核心章节大纲与正文（截去参考来源之前即可保持轻量精炼）
        body_main = re.split(r'\n##\s+9｜检验三问', txt, maxsplit=1)[0].strip()
        headings = [h.strip() for h in re.findall(r'^##\s+(.+)$', body_main, re.M)]
        # 提取检验三问（题目 + 参考答案解析）
        quiz_md, ans_md = '', ''
        m_quiz_sec = re.search(r'##\s+9｜检验三问[\s\S]*?(?=\n##\s+10｜|\Z)', txt)
        if m_quiz_sec:
            qblock = m_quiz_sec.group(0)
            m_det = re.search(r'<details>[\s\S]*?<summary>[\s\S]*?</summary>([\s\S]*?)</details>', qblock)
            if m_det:
                ans_md = m_det.group(1).strip()
                quiz_md = qblock[:m_det.start()].strip()
            else:
                quiz_md = qblock.strip()
        # 匹配关联实验模拟器（根据文件名、标题、主题与摘要自动绑定）
        sim_key = ''
        theme_str = m_theme.group(1).strip() if m_theme else title
        low = (fn + ' ' + title + ' ' + theme_str + ' ' + summary).lower()
        if '信息熵' in low or '香农熵' in low or '热力学熵' in low:
            sim_key = 'entropy'
        elif '谢林' in low or '隔离相变' in low:
            sim_key = 'schelling'
        elif '群体免疫' in low or '传染动力学' in low or 'sir' in low or '基本再生数' in low:
            sim_key = 'sir'
        elif '囚徒困境' in low or '一报还一报' in low or '重复博弈' in low or '合作的演化' in low:
            sim_key = 'pd'
        elif '遍历' in low or '凯利' in low:
            sim_key = 'ergodicity'
        elif '肥尾' in low or '极限定理' in low or '幂律' in low:
            sim_key = 'fattail'
        elif '贝叶斯' in low or '假阳性' in low:
            sim_key = 'bayes'
        elif '延迟' in low or '啤酒游戏' in low or '反馈' in low:
            sim_key = 'delay'
        elif '回归均值' in low or '均值回归' in low:
            sim_key = 'regression'
        elif '路径依赖' in low or '报酬递增' in low:
            sim_key = 'pathdep'
        articles.append({
            'id': aid,
            'file': fn,
            'title': title,
            'theme': m_theme.group(1).strip() if m_theme else title,
            'date': m_date.group(1).strip() if m_date else '',
            'difficulty': m_diff.group(1).strip() if m_diff else 'L2→L3',
            'duration': m_dur.group(1).strip() if m_dur else '30–40 分钟',
            'concepts': cids,
            'summary': summary,
            'headings': headings,
            'body': body_main,
            'quizMd': quiz_md,
            'answerMd': ans_md,
            'simKey': sim_key,
        })
    return articles


def write_html(data):
    html = open(HTML, encoding='utf-8').read()
    js = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    new, n = re.subn(r'^([ \t]*)const DATA = .*;[ \t\r]*$', lambda m: f'{m.group(1)}const DATA = {js};', html,
                     count=1, flags=re.M)
    if n != 1:
        raise RuntimeError('网页中没有找到 “const DATA = ...;” 这一行，无法写入数据')
    open(HTML, 'w', encoding='utf-8', newline='\n').write(new)
    idx_html = os.path.join(BASE, 'index.html')
    if os.path.exists(idx_html):
        open(idx_html, 'w', encoding='utf-8', newline='\n').write(new)
    lit = sum(1 for c in data['concepts'] if c['status'] != '未开始')
    print(f'[5/5] 网页已刷新：{len(data["disciplines"])} 学科 · {len(data["concepts"])} 词条'
          f'（Excel 中已点亮 {lit}）· {len(data["bridges"])} 条桥梁 · {len(data["books"])} 部著作')


def main():
    if not os.path.exists(XL):
        print('找不到总库文件：', XL)
        sys.exit(1)
    backup()
    wb = openpyxl.load_workbook(XL)
    ov = wb[S_OVERVIEW]
    disc_by_name = {}
    for r in range(1, ov.max_row + 1):
        code = s(ov.cell(r, 1).value)
        if re.match(r'D\d{2,3}$', code):
            disc_by_name[s(ov.cell(r, 3).value)] = {'code': code, 'domain': s(ov.cell(r, 2).value)}
    merge_pool(wb, disc_by_name)
    synced_at = import_progress(wb)
    data = build_data(wb, synced_at)
    try:
        wb.save(XL)
    except PermissionError:
        print('\n✗ 无法保存 Excel：请先关闭 Excel / WPS 中打开的总库文件，再重新运行。')
        sys.exit(1)
    write_html(data)
    print('\n✓ 同步完成。用浏览器刷新 code_artifact.html 即可看到最新内容。')


if __name__ == '__main__':
    main()
