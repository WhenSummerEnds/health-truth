# -*- coding: utf-8 -*-
"""检查 ADMIN_CONFIG 在浏览器中的值"""

from playwright.sync_api import sync_playwright
import time

with sync_playwright() as p:
    browser = p.chromium.launch(headless=False)
    page = browser.new_page()

    # 启用控制台日志
    page.on("console", lambda msg: print(f"Console: {msg.text}"))

    page.goto("http://localhost:3001")
    time.sleep(2)

    # 在控制台中检查 ADMIN_CONFIG
    page.evaluate("""
        console.log('Checking ADMIN_CONFIG...');
        // 尝试从全局变量中获取（如果有的话）
        if (typeof window !== 'undefined') {
            // 检查是否有导出的配置
            fetch('/src/adminConfig.ts')
                .then(r => r.text())
                .then(text => {
                    console.log('adminConfig.ts content:', text.substring(0, 500));
                })
                .catch(e => console.log('Cannot fetch adminConfig:', e));
        }
    """)

    time.sleep(3)
    browser.close()
