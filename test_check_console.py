# -*- coding: utf-8 -*-
"""检查浏览器控制台的调试输出"""

from playwright.sync_api import sync_playwright
import time

with sync_playwright() as p:
    browser = p.chromium.launch(headless=False)
    page = browser.new_page()

    # 收集控制台消息
    console_messages = []

    def on_console(msg):
        text = msg.text
        console_messages.append(text)
        if 'DEBUG' in text or 'ADMIN' in text:
            print(f"CONSOLE: {text}")

    page.on("console", on_console)

    print("打开页面...")
    page.goto("http://localhost:3001")
    time.sleep(3)

    print("\n=== 调试消息 ===")
    for msg in console_messages:
        if 'DEBUG' in msg or 'ADMIN' in msg:
            print(msg)

    print("\n按 Enter 关闭浏览器...")
    input()

    browser.close()
