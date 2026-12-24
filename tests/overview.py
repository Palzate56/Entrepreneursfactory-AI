"""Check the dashboard using a local guest server on port 3238."""
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.set_default_timeout(6000)
    page.add_init_script("""localStorage.setItem('efai-v1', JSON.stringify({
      'brand-lab':['Cafe','','Orange'],
      'idea-lab':['a','b','c'],
      'coach:idea-lab':['2026-01-01','current','Interview buyers'],
      'coach:brand-lab':['2026-01-01','stale','Outdated idea']
    }))""")
    page.goto("http://127.0.0.1:3238/dashboard")
    expect(page.locator(".progress-ring")).to_have_text("28%")
    expect(page.get_by_text("Interview buyers").first).to_be_visible()
    expect(page.get_by_text("Outdated idea")).to_have_count(0)
    assert page.evaluate("document.body.scrollWidth <= innerWidth")
    page.get_by_text("Continue worksheet", exact=True).click()
    expect(page.locator("#answer-1")).to_be_focused()
    page.goto("http://127.0.0.1:3238/dashboard")
    expect(page.locator(".milestone")).to_have_count(6)
    page.evaluate("""localStorage.setItem('efai-projects-v2',JSON.stringify([{id:'demo',notes:Object.fromEntries(
      [...document.querySelectorAll('.milestone')].map(e=>[e.pathname.slice(1),['a','b','c']]))}]))""")
    page.reload()
    expect(page.locator(".progress-ring")).to_have_text("100%")
    page.get_by_text("Review plan", exact=True).click()
    expect(page.locator(".folio")).to_have_count(6)
    page.emulate_media(media="print")
    expect(page.locator(".progress-ring")).to_be_hidden()
    expect(page.locator(".folio").last).to_be_visible()
    browser.close()
