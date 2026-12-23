# -*- coding: utf-8 -*-
"""
第 001 篇配套实验：遍历性（时间平均 vs 系综平均）与凯利仓位
运行：python day001_遍历性模拟.py   （仅依赖 Python 标准库）
"""
import math
import random

UP, DOWN = 1.5, 0.6      # 每轮财富 ×1.5 或 ×0.6，概率各 50%
N_PLAYERS, N_ROUNDS = 10_000, 100

def simulate(fraction: float, seed: int = 1):
    """每轮只押当前财富的 fraction 比例，返回 N_PLAYERS 个玩家的终值（已排序）"""
    random.seed(seed)
    wealth = [1.0] * N_PLAYERS
    for _ in range(N_ROUNDS):
        wealth = [w * (1 + fraction * ((UP if random.random() < 0.5 else DOWN) - 1)) for w in wealth]
    return sorted(wealth)

def report(fraction: float):
    w = simulate(fraction)
    mean = sum(w) / N_PLAYERS
    median = w[N_PLAYERS // 2]
    win = sum(x > 1 for x in w) / N_PLAYERS
    top1 = sum(w[-N_PLAYERS // 100:]) / sum(w)
    g = 0.5 * math.log(1 + fraction * (UP - 1)) + 0.5 * math.log(1 + fraction * (DOWN - 1))
    print(f"押注比例 f={fraction:>4.2f} | 理论每轮对数增长率 g={g:+.4f} | "
          f"均值 {mean:10.4f} | 中位数 {median:10.6f} | 盈利人数占比 {win:6.2%} | 最富1%占总财富 {top1:6.2%}")

if __name__ == "__main__":
    print("系综平均（每轮期望倍数）:", 0.5 * UP + 0.5 * DOWN)
    print("时间平均（每轮几何平均倍数）:", round(math.sqrt(UP * DOWN), 4))
    print("-" * 120)
    for f in (1.0, 0.5, 0.25, 0.10):
        report(f)
    # 思考：把 UP/DOWN 改成加法（每轮 +0.5 或 -0.4 固定金额），时间平均与系综平均还会分离吗？
