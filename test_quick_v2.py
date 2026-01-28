# -*- coding: utf-8 -*-
"""
快速测试脚本 V2 - 改进版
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
    browser = p.chromium.launch(headless=False, slow_mo=500)
    page = browser.new_page()

    print("=" * 60)
    print("HealthTruth 快速准确率测试 V2")
    print("=" * 60)

    page.goto("http://localhost:3001")
    time.sleep(3)

    correct = 0
    total = len(TEST_CASES)

    for i, (input_text, expected) in enumerate(TEST_CASES, 1):
        print(f"\n[{i}/{total}] {input_text}")
        print(f"预期: {expected}")

        try:
            # 检查并关闭设置弹窗
            modal = page.query_selector(".fixed.inset-0")
            if modal:
                print("  检测到弹窗，按 Escape 关闭...")
                page.keyboard.press("Escape")
                time.sleep(1)

            # 检查是否还有弹窗
            modal_after = page.query_selector(".fixed.inset-0")
            if modal_after:
                print("  弹窗仍然存在，点击背景关闭...")
                try:
                    page.click(".absolute.inset-0")
                    time.sleep(1)
                except:
                    pass

            # 确保页面加载完成（移除 networkidle 检查，Vite HMR 会导致持续活动）
            time.sleep(1)

            # 查找主输入框（不在设置弹窗内的）
            # 设置弹窗内的输入框在 .fixed 容器内，主输入框在外层
            textarea = page.query_selector("textarea:not(.fixed *)")
            if not textarea:
                # 如果找不到，尝试查找第一个 textarea
                textarea = page.query_selector("textarea")

            if textarea:
                textarea.fill(input_text)
                time.sleep(1)
            else:
                print("  [ERROR] 找不到输入框")
                continue

            # 检查按钮是否可用
            submit_button = page.query_selector("button:not(:disabled):has-text('开始鉴别')")
            if not submit_button:
                print("  [ERROR] 提交按钮不可用")
                continue

            # 点击提交按钮
            page.click("button:has-text('开始鉴别')")

            # 等待结果
            print("  等待AI分析...")
            try:
                # 等待非 "HealthTruth" 的 H1 出现
                page.wait_for_function("""
                    () => {
                        const h1s = document.querySelectorAll('h1');
                        for (let h1 of h1s) {
                            const text = h1.textContent;
                            if (text !== 'HealthTruth' && text.includes('•')) {
                                return true;
                            }
                        }
                        return false;
                    }
                """, timeout=60000)
            except:
                print("  超时：未找到结果")

            time.sleep(2)

            # 获取所有 h1 元素
            h1_elements = page.query_selector_all("h1")
            h1_texts = [h.text_content() for h in h1_elements]
            print(f"  所有H1: {h1_texts}")

            # 找到判定结果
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

                # 点击 Logo 重置页面状态
                print("  重置页面...")
                try:
                    logo = page.query_selector("text=HealthTruth")
                    if logo:
                        logo.click()
                        time.sleep(2)
                except:
                    page.reload()
                    time.sleep(3)
            else:
                print("  [?] 无法识别判定结果")
                page.screenshot(path=f"debug_{i}.png")

        except Exception as e:
            print(f"  [ERROR] {e}")
            import traceback
            traceback.print_exc()

    print("\n" + "=" * 60)
    print(f"结果: {correct}/{total} 正确, 准确率: {int(correct/total*100)}%")
    print("=" * 60)

    time.sleep(2)
    browser.close()
