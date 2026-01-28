# -*- coding: utf-8 -*-
"""调试脚本：检查 ADMIN_CONFIG 在浏览器中的值"""

from playwright.sync_api import sync_playwright
import time

with sync_playwright() as p:
    browser = p.chromium.launch(headless=False)
    page = browser.new_page()

    page.goto("http://localhost:3001")
    time.sleep(2)

    # 清除 localStorage
    page.evaluate("localStorage.clear()")
    page.reload()
    time.sleep(2)

    # 检查页面上的 apiKeys state
    # 通过检查设置弹窗中的输入框值来判断
    deepseek_input = page.query_selector("input[name='deepseek'], input[id*='deepseek'], input[placeholder*='DeepSeek']")
    if deepseek_input:
        value = deepseek_input.input_value()
        print(f"DeepSeek input value: '{value}'")
    else:
        print("DeepSeek input not found")

    # 检查页面上是否有 "开始鉴别" 按钮且是否被禁用
    submit_button = page.query_selector("button:has-text('开始鉴别')")
    if submit_button:
        disabled = submit_button.is_disabled()
        print(f"Submit button disabled: {disabled}")

    # 尝试获取 React state（通过执行 JavaScript）
    react_state = page.evaluate("""
        () => {
            // 尝试从 React DevTools 或其他方式获取 state
            const rootElement = document.querySelector('#root');
            if (rootElement && rootElement._reactRootContainer) {
                const fiber = rootElement._reactRootContainer._internalRoot.current;
                return { hasReactFiber: true };
            }
            return { hasReactFiber: false };
        }
    """)
    print(f"React state: {react_state}")

    time.sleep(2)
    browser.close()
