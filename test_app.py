from playwright.sync_api import sync_playwright
import sys

def test_app():
    """Test if the healthtruth application works"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # Capture console logs
        console_messages = []
        def on_console(msg):
            console_messages.append(f"{msg.type}: {msg.text}")
        page.on("console", on_console)

        try:
            print("Navigating to http://localhost:3000...")
            page.goto('http://localhost:3000', timeout=10000)

            print("Waiting for page to load...")
            page.wait_for_load_state('networkidle', timeout=10000)

            # Check page title
            title = page.title()
            print(f"Page title: {title}")

            # Check if page has content
            content = page.content()
            has_content = len(content) > 1000
            print(f"Page content length: {len(content)} chars")

            # Check for React root
            has_react_root = page.locator('#root').count() > 0
            print(f"Has #root element: {has_react_root}")

            # Take screenshot
            screenshot_path = 'D:/王勐/trae/healthtruth---智能健康辟谣/test_screenshot.png'
            page.screenshot(path=screenshot_path, full_page=True)
            print(f"Screenshot saved to: {screenshot_path}")

            # Check for any errors in console
            errors = [msg for msg in console_messages if 'error' in msg.lower()]
            if errors:
                print(f"\nConsole errors found:")
                for error in errors[:5]:
                    print(f"  - {error}")

            # Overall result
            print("\n" + "="*50)
            if has_react_root and has_content:
                print("[PASS] TEST PASSED: App is working!")
                print(f"   - Title: {title}")
                print(f"   - Has #root: {has_react_root}")
                print(f"   - Content loaded: {has_content}")
                if not errors:
                    print(f"   - No console errors")
                else:
                    print(f"   - Console errors: {len(errors)}")
                return 0
            else:
                print("[FAIL] TEST FAILED: App may have issues")
                return 1

        except Exception as e:
            print(f"[ERROR] ERROR: {e}")
            return 1
        finally:
            browser.close()

if __name__ == '__main__':
    sys.exit(test_app())
