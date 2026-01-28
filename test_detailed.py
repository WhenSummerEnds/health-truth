from playwright.sync_api import sync_playwright
import sys

def test_detailed_interactions():
    """Test detailed interactions of the healthtruth app"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # Capture console logs
        console_messages = []
        def on_console(msg):
            console_messages.append(f"{msg.type}: {msg.text}")
        page.on("console", on_console)

        try:
            print("="*60)
            print("DETAILED INTERACTION TEST - HealthTruth App")
            print("="*60)

            # 1. Navigate to app
            print("\n[1/7] Navigating to http://localhost:3000...")
            page.goto('http://localhost:3000', timeout=10000)
            page.wait_for_load_state('networkidle', timeout=10000)

            # 2. Check header elements
            print("\n[2/7] Checking header elements...")
            title = page.title()
            print(f"  - Page Title: {title}")

            # Check for logo/title
            has_healthtruth_text = page.locator('text=HealthTruth').count() > 0
            print(f"  - Has 'HealthTruth' text: {has_healthtruth_text}")

            # Check for subtitle
            has_subtitle = page.locator('text=智能健康辟谣助手').count() > 0
            print(f"  - Has subtitle: {has_subtitle}")

            # 3. Check main content area
            print("\n[3/7] Checking main content...")
            has_intro = page.locator('text=辨别健康信息的真伪').count() > 0
            print(f"  - Has intro text: {has_intro}")

            has_description = page.locator('text=遇到可疑的养生文章').count() > 0
            print(f"  - Has description: {has_description}")

            # 4. Check input form
            print("\n[4/7] Checking input form...")
            has_textarea = page.locator('textarea').count() > 0
            print(f"  - Has textarea: {has_textarea}")

            has_placeholder = page.locator('textarea[placeholder*="喝柠檬水"]').count() > 0
            print(f"  - Has placeholder: {has_placeholder}")

            # Check image upload area
            has_upload_area = page.locator('text=上传截图').count() > 0
            print(f"  - Has upload area: {has_upload_area}")

            # Check submit button
            submit_btn = page.locator('button:has-text("开始鉴别")')
            has_submit_btn = submit_btn.count() > 0
            print(f"  - Has submit button: {has_submit_btn}")

            # 5. Test text input interaction
            print("\n[5/7] Testing text input...")
            textarea = page.locator('#rumor-input')
            if textarea.count() > 0:
                test_text = "每天喝八杯水真的健康吗？"
                textarea.fill(test_text)
                print(f"  - Entered test text: '{test_text}'")

                # Verify text was entered
                entered_value = textarea.input_value()
                if entered_value == test_text:
                    print(f"  - Text input verified: OK")
                else:
                    print(f"  - Text input verification: FAILED")

            # 6. Test button states
            print("\n[6/7] Testing button states...")

            # Check if button is enabled when text is entered
            submit_btn = page.locator('button:has-text("开始鉴别")')
            is_enabled = submit_btn.is_enabled()
            print(f"  - Submit button enabled (with text): {is_enabled}")

            # Clear text and check if button is disabled
            textarea.fill("")
            page.wait_for_timeout(100)
            is_disabled_after_clear = not submit_btn.is_enabled()
            print(f"  - Submit button disabled (empty): {is_disabled_after_clear}")

            # 7. Check footer
            print("\n[7/7] Checking footer elements...")
            has_disclaimer = page.locator('text=本工具结果仅供参考').count() > 0
            print(f"  - Has disclaimer: {has_disclaimer}")

            has_admin_link = page.locator('text=Admin').count() > 0
            print(f"  - Has Admin link: {has_admin_link}")

            has_copyright = page.locator('text=HealthTruth AI').count() > 0
            print(f"  - Has copyright: {has_copyright}")

            # Take final screenshot
            screenshot_path = 'D:/王勐/trae/healthtruth---智能健康辟谣/test_screenshot_detailed.png'
            page.screenshot(path=screenshot_path, full_page=True)
            print(f"\n  - Screenshot saved: {screenshot_path}")

            # Summary
            print("\n" + "="*60)
            checks = [
                ("HealthTruth text", has_healthtruth_text),
                ("Subtitle", has_subtitle),
                ("Intro text", has_intro),
                ("Description", has_description),
                ("Textarea", has_textarea),
                ("Placeholder", has_placeholder),
                ("Upload area", has_upload_area),
                ("Submit button", has_submit_btn),
                ("Text input works", entered_value == test_text if textarea.count() > 0 else False),
                ("Button state change", is_enabled and is_disabled_after_clear),
                ("Disclaimer", has_disclaimer),
                ("Admin link", has_admin_link),
                ("Copyright", has_copyright),
            ]

            passed = sum(1 for _, result in checks if result)
            total = len(checks)

            print(f"SUMMARY: {passed}/{total} checks passed")
            print("="*60)

            for name, result in checks:
                status = "[PASS]" if result else "[FAIL]"
                print(f"  {status} {name}")

            if passed == total:
                print(f"\n[SUCCESS] All UI components are working correctly!")
                return 0
            else:
                print(f"\n[WARNING] {total - passed} check(s) failed")
                return 1

        except Exception as e:
            print(f"\n[ERROR] {e}")
            import traceback
            traceback.print_exc()
            return 1
        finally:
            browser.close()

if __name__ == '__main__':
    sys.exit(test_detailed_interactions())
