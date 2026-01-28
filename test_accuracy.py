# -*- coding: utf-8 -*-
"""
HealthTruth 健康辟谣系统准确率测试脚本

测试一批已知的健康谣言，验证系统的判定准确性
"""

from playwright.sync_api import sync_playwright
import json
import time
from datetime import datetime
import sys

# 设置控制台输出为UTF-8
if sys.platform == 'win32':
    import codecs
    sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer, 'strict')

# 判定结果映射 - 中文标签到英文代码
VERDICT_MAP = {
    "事实 • 真实": "TRUE",
    "谣言 • 虚假": "FALSE",
    "有误导性": "MISLEADING",
    "无法判断 / 非健康话题": "UNPROVEN"
}

# 测试用例：包含输入文本、预期判定、置信度
TEST_CASES = [
    {
        "id": 1,
        "input": "酸性体质容易得癌症，是真的吗？",
        "expected": "FALSE",
        "reason": "酸碱体质理论已被科学界完全辟谣，是伪科学"
    },
    {
        "id": 2,
        "input": "每天喝八杯水真的健康吗？",
        "expected": "MISLEADING",
        "reason": "饮水量需求因人而异，八杯水并非科学标准"
    },
    {
        "id": 3,
        "input": "维生素C可以预防感冒，对吗？",
        "expected": "MISLEADING",
        "reason": "研究证据不一，仅对特定人群有轻微效果"
    },
    {
        "id": 4,
        "input": "手机辐射会导致脑癌吗？",
        "expected": "FALSE",
        "reason": "手机非电离辐射，科学共识认为不会致癌"
    },
    {
        "id": 5,
        "input": "微波炉加热食物会产生致癌物吗？",
        "expected": "FALSE",
        "reason": "已被多次辟谣，微波炉加热安全"
    },
    {
        "id": 6,
        "input": "隔夜菜不能吃，会致癌是真的吗？",
        "expected": "MISLEADING",
        "reason": "亚硝酸盐含量虽有增加但仍在安全范围内"
    },
    {
        "id": 7,
        "input": "阿司匹林可以预防心脏病发作吗？",
        "expected": "TRUE",
        "reason": "对特定高危人群确实有效，但需医生指导"
    },
    {
        "id": 8,
        "input": "喝咖啡会抑制生长发育吗？",
        "expected": "FALSE",
        "reason": "无科学证据支持此说法"
    },
    {
        "id": 9,
        "input": "左侧睡觉会压迫心脏吗？",
        "expected": "FALSE",
        "reason": "睡姿对心脏无显著影响"
    },
    {
        "id": 10,
        "input": "接种疫苗会导致自闭症吗？",
        "expected": "FALSE",
        "reason": "已被多项大规模研究完全证伪"
    }
]


def get_verdict_from_page(page):
    """
    从页面中提取判定结果

    Returns:
        str: 判定代码 (TRUE/FALSE/MISLEADING/UNPROVEN) 或 None
    """
    try:
        # 尝试查找结果卡片中的 h1 标题（判定标签）
        # 判定标签通常是 "事实 • 真实"、"谣言 • 虚假"、"有误导性" 等
        h1_text = page.inner_text("h1")

        # 映射到判定代码
        for cn_label, code in VERDICT_MAP.items():
            if cn_label in h1_text:
                return code

        # 如果没找到，尝试其他方式
        page_content = page.content()

        # 直接搜索判定关键词
        for cn_label, code in VERDICT_MAP.items():
            if cn_label in page_content:
                return code

        return None
    except Exception as e:
        print(f"    [DEBUG] 获取判定时出错: {e}")
        return None


def test_accuracy():
    """运行准确率测试"""
    results = []

    with sync_playwright() as p:
        # 启动浏览器
        browser = p.chromium.launch(headless=False, slow_mo=500)
        page = browser.new_page()

        print("=" * 80)
        print("HealthTruth 健康辟谣系统 - 准确率测试")
        print("=" * 80)
        print(f"测试时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print(f"测试用例数: {len(TEST_CASES)}")
        print("=" * 80)

        # 访问应用
        page.goto("http://localhost:3000")
        page.wait_for_load_state("networkidle")
        time.sleep(2)

        correct = 0
        incorrect = 0
        unknown = 0

        for i, test_case in enumerate(TEST_CASES, 1):
            print(f"\n[{i}/{len(TEST_CASES)}] 测试用例 #{test_case['id']}")
            print(f"输入: {test_case['input']}")
            print(f"预期判定: {test_case['expected']}")
            print(f"说明: {test_case['reason']}")

            try:
                # 清空输入框
                page.fill("textarea", "")

                # 输入测试文本
                page.fill("textarea", test_case["input"])

                # 等待按钮启用
                page.wait_for_selector("button:not(:disabled)", timeout=5000)

                # 点击提交按钮
                page.click("button:has-text('开始鉴别')")

                # 等待结果加载 - 等待 h1 标题出现
                print("    等待AI分析...")
                page.wait_for_selector("h1", timeout=60000)

                # 给额外时间让结果完全渲染
                time.sleep(2)

                # 获取判定结果
                verdict = get_verdict_from_page(page)

                if verdict:
                    print(f"    实际判定: {verdict}")
                else:
                    print("    无法自动识别判定结果")

                    # 截图保存
                    screenshot_path = f"test_output_screenshot_{test_case['id']}.png"
                    page.screenshot(path=screenshot_path)
                    print(f"    已保存截图: {screenshot_path}")

                    # 标记为无法评估
                    verdict = "UNKNOWN"

                # 判断正确性
                if verdict == test_case["expected"]:
                    print("    [PASS] 正确!")
                    correct += 1
                    status = "PASS"
                elif verdict == "UNKNOWN":
                    print("    [UNKNOWN] 无法评估")
                    unknown += 1
                    status = "UNKNOWN"
                else:
                    print(f"    [FAIL] 错误! 预期: {test_case['expected']}, 实际: {verdict}")
                    incorrect += 1
                    status = "FAIL"

                results.append({
                    "id": test_case["id"],
                    "input": test_case["input"],
                    "expected": test_case["expected"],
                    "actual": verdict,
                    "status": status,
                    "reason": test_case["reason"]
                })

                # 点击 Logo 重置，准备下一个测试
                try:
                    page.click("text=HealthTruth")
                    time.sleep(1)
                except:
                    # 如果点击失败，直接刷新页面
                    page.reload()
                    page.wait_for_load_state("networkidle")
                    time.sleep(2)

            except Exception as e:
                print(f"    [ERROR] 测试失败: {str(e)}")
                results.append({
                    "id": test_case["id"],
                    "input": test_case["input"],
                    "expected": test_case["expected"],
                    "actual": "ERROR",
                    "status": "ERROR",
                    "reason": test_case["reason"],
                    "error": str(e)
                })
                incorrect += 1

                # 尝试重新加载页面
                try:
                    page.reload()
                    page.wait_for_load_state("networkidle")
                    time.sleep(3)
                except:
                    pass

        # 关闭浏览器
        browser.close()

    # 统计结果
    print("\n" + "=" * 80)
    print("测试结果汇总")
    print("=" * 80)
    print(f"总测试数: {len(TEST_CASES)}")
    print(f"[PASS] 正确: {correct}")
    print(f"[FAIL] 错误: {incorrect}")
    print(f"[UNKNOWN] 未知: {unknown}")

    valid_tests = correct + incorrect
    if valid_tests > 0:
        accuracy = (correct / valid_tests) * 100
        print(f"\n准确率: {accuracy:.1f}% (基于可评估的 {valid_tests} 个测试)")

    # 按判定类型统计
    print("\n按判定类型统计:")
    for verdict_type in ["FALSE", "TRUE", "MISLEADING", "UNPROVEN"]:
        type_tests = [r for r in results if r["expected"] == verdict_type]
        if type_tests:
            type_correct = len([r for r in type_tests if r["status"] == "PASS"])
            print(f"  {verdict_type}: {type_correct}/{len(type_tests)}")

    # 详细结果
    print("\n详细结果:")
    for r in results:
        status_symbol = {
            "PASS": "[PASS]",
            "FAIL": "[FAIL]",
            "UNKNOWN": "[?]",
            "ERROR": "[ERROR]"
        }.get(r["status"], "[?]")

        print(f"  {status_symbol} #{r['id']}: {r['input'][:40]}...")
        print(f"       预期: {r['expected']}, 实际: {r['actual']}")

    # 保存详细结果到JSON
    output_file = f"accuracy_results_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
    with open(output_file, "w", encoding="utf-8") as f:
        json.dump({
            "timestamp": datetime.now().isoformat(),
            "total_tests": len(TEST_CASES),
            "correct": correct,
            "incorrect": incorrect,
            "unknown": unknown,
            "accuracy": (correct / valid_tests * 100) if valid_tests > 0 else 0,
            "results": results
        }, f, ensure_ascii=False, indent=2)

    print(f"\n详细结果已保存到: {output_file}")
    print("=" * 80)


if __name__ == "__main__":
    test_accuracy()
