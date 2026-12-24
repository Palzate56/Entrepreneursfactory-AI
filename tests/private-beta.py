"""Production build with NEXT_PUBLIC_PRIVATE_BETA=true and test.invalid Supabase."""
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 390, "height": 844})
    base = "http://127.0.0.1:3255"
    page.route("https://test.invalid/**", lambda route: route.fulfill(json={}))
    for path in ("/dashboard", "/settings", "/idea-lab"):
        page.goto(base + path)
        expect(page.get_by_text("Private beta", exact=True)).to_be_visible()
        expect(page.locator("textarea, .progress-ring")).to_have_count(0)
    page.locator("button.mobile").click()
    page.locator("nav select").select_option("es")
    page.locator("button.mobile").click()
    expect(page.get_by_text("Beta privada", exact=True)).to_be_visible()
    page.locator("input[type=email]").fill("tester@example.invalid")
    with page.expect_request("https://test.invalid/auth/v1/otp*") as otp:
        page.locator("form button").first.click()
    assert otp.value.post_data_json["create_user"] is False
    browser.close()
