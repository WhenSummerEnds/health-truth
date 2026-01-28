# -*- coding: utf-8 -*-
"""
快速测试脚本 - 直接测试 10 条健康谣言
"""

from playwright.sync_api import sync_playwright
import time
import sys

# 设置输出编码
if sys.platform == 'win32':
    import codecs
    sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer, 'strict')

# 判定映射
VERDICT_MAP = {
    "事实 • 真实": "TRUE",
    "谣言 • 虚假": "FALSE",
    "有误导性": "MISLEADING",
    "无法判断 / 非健康话题": "UNPROVEN"
}

# 10 条测试用例
TEST_CASES = [
    ("酸性体质容易得癌症", "FALSE"),
    ("每天喝八杯水真的健康吗", "MISLEADING"),
    ("维生素C可以预防感冒", "MISLEADING"),
    ("手机辐射会导致脑癌", "FALSE"),
    ("微波炉加热食物会产生致癌物", "FALSE"),
    ("隔夜菜不能吃会致癌", "MISLEADING"),
    ("阿司匹林可以预防心脏病", "TRUE"),
    ("喝咖啡会抑制生长发育", "FALSE"),
    ("左侧睡觉会压迫心脏", "FALSE"),
    ("接种疫苗会导致自闭症", "FALSE"),
]

with sync_playwright() as p:
    browser = p.chromium.launch(headless=False, slow_mo=1000)
    page = browser.new_page()

    print("=" * 60)
    print("HealthTruth 快速准确率测试")
    print("=" * 60)

    # 先访问并清除 localStorage
    page.goto("http://localhost:3001")
    time.sleep(2)

    # 检查是否有设置弹窗，如果有则关闭
    try:
        close_button = page.query_selector("button[aria-label='Close'], button[class*='close'], .absolute.inset-0")
        if close_button:
            page.keyboard.press("Escape")
            time.sleep(1)
    except:
        pass

    # 检查 localStorage 中的 API Keys
    stored_keys = page.evaluate("localStorage.getItem('ht_api_keys')")
    print(f"localStorage ht_api_keys: {stored_keys}")

    page.evaluate("localStorage.clear()")
    page.reload()
    time.sleep(3)

    # 再次检查并关闭设置弹窗
    try:
        page.keyboard.press("Escape")
        time.sleep(1)
    except:
        pass

    correct = 0
    incorrect = 0

    for i, (input_text, expected) in enumerate(TEST_CASES, 1):
        print(f"\n[{i}/10] {input_text}")
        print(f"预期: {expected}")

        try:
            # 确保页面加载完成
            page.wait_for_load_state("networkidle", timeout=10000)

            # 输入并提交
            page.fill("textarea", input_text)
            time.sleep(1)

            # 检查按钮是否可用
            page.wait_for_selector("button:not(:disabled)", timeout=5000)
            time.sleep(0.5)

            page.click("button:has-text('开始鉴别')")

            # 等待结果 - 查找任何 h1 元素（页面可能有多个）
            print("  等待AI分析...")
            try:
                page.wait_for_selector("h1", timeout=90000)
            except:
                print("  超时：未找到结果")

            time.sleep(3)

            # 获取所有 h1 元素
            h1_elements = page.query_selector_all("h1")
            h1_texts = [h.text_content() for h in h1_elements]
            print(f"  所有H1: {h1_texts}")

            # 找到判定结果（非 "HealthTruth" 的 H1）
            actual = None
            for h1 in h1_texts:
                for cn, code in VERDICT_MAP.items():
                    if cn in h1:
                        actual = code
                        break
                if actual:
                    break

            if actual:
                print(f"  实际: {actual}")
                if actual == expected:
                    print("  [OK] 正确")
                    correct += 1
                else:
                    print(f"  [X] 错误")
                    incorrect += 1
            else:
                print("  [?] 无法识别判定结果")
                # 截图
                page.screenshot(path=f"debug_{i}.png")
                print(f"  已截图: debug_{i}.png")
                incorrect += 1

            # 刷新页面重置
            print("  刷新页面...")
            page.reload()
            time.sleep(3)

        except Exception as e:
            print(f"  [ERROR] {e}")
            incorrect += 1
            try:
                page.reload()
                time.sleep(3)
            except:
                pass

    print("\n" + "=" * 60)
    print(f"结果: {correct}/{10} 正确, 准确率: {correct*10}%")
    print("=" * 60)

    browser.close()
