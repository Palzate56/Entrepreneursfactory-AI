"""Run against an unconfigured local guest server on port 3217."""
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    page = browser.new_page()
    page.set_default_timeout(10000)
    page.goto("http://127.0.0.1:3217/idea-lab")
    answer = page.locator("textarea").first
    answer.fill("Curso de finanzas")
    picker = page.locator("nav select")
    picker.select_option("es")
    expect(answer).to_have_value("Curso de finanzas")
    expect(page.get_by_role("status")).to_contain_text("Guardado en este navegador")
    page.reload()
    expect(page.locator("html")).to_have_attribute("lang", "es")
    expect(answer).to_have_value("Curso de finanzas")
    page.locator("header a[href='/dashboard']").click()
    page.locator(".plan-box summary").click()
    with page.expect_download() as download:
        page.get_by_text("Descargar HTML").click()
    html = download.value.path().read_text()
    assert 'lang="es"' in html and "Curso de finanzas" in html and "La oportunidad" in html
    page.set_viewport_size({"width": 390, "height": 844})
    page.locator("button.mobile").click()
    picker.select_option("en")
    expect(page.locator(".ef-plan")).to_contain_text("The opportunity")
    expect(page.locator(".ef-plan")).to_contain_text("Curso de finanzas")
    browser.close()
