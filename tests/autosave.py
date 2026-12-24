"""Run with Python Playwright against the isolated dev server described in README."""
import json
import shutil
import time
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import sync_playwright

base = "http://127.0.0.1:3217/"
url = base + "business-idea-lab"
row = {"id": "test", "revision": "initial", "notes": {}}
writes = []
held = []
mode = "hold"


def intercept(route):
    request = route.request
    if request.url.startswith(base):
        return route.continue_()
    if not request.url.startswith("https://test.invalid/rest/v1/ef_projects"):
        return route.abort()
    headers = {"Access-Control-Allow-Origin": "*"}
    if request.method == "GET":
        return route.fulfill(json=[row], headers=headers)
    assert request.method == "PATCH"
    writes.append(request.post_data_json)
    if mode == "offline":
        return route.abort()
    revision = parse_qs(urlsplit(request.url).query)["revision"][0]
    if revision != "eq." + row["revision"]:
        return route.fulfill(status=406, json={"code": "PGRST116"}, headers=headers)
    row.update(writes[-1])
    if mode == "hold":
        held.append(route)
        return
    route.fulfill(json=row, headers=headers)


def status(page, phase):
    page.locator(f'.save-status[data-phase="{phase}"]').wait_for(timeout=15000)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    context = browser.new_context(viewport={"width": 390, "height": 844})
    context.route("**/*", intercept)
    session = dict(user={"id": "test", "email": "test@example.invalid"},
                   access_token="mock", refresh_token="mock",
                   expires_at=int(time.time()) + 3600, token_type="bearer")
    context.add_init_script("localStorage.setItem('sb-test-auth-token',"
                            + json.dumps(json.dumps(session)) + ")")
    page = context.new_page()
    page.goto(url)
    field = page.locator("textarea").first
    field.fill("First")
    field.fill("Second")
    status(page, "dirty")
    status(page, "saving")
    field.fill("Typed during save")
    assert len(held) == 1
    mode = "online"
    held.pop().fulfill(json=row, headers={"Access-Control-Allow-Origin": "*"})
    status(page, "dirty")
    status(page, "saved")
    assert len(writes) == 2 and row["notes"]["business-idea-lab"][0] == "Typed during save"
    page.reload()
    status(page, "idle")
    assert field.input_value() == "Typed during save"
    assert page.locator("time").first.is_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    mode = "offline"
    field.fill("Retained")
    page.get_by_text("Save worksheet", exact=True).click()
    status(page, "failed")
    assert field.input_value() == "Retained"
    mode = "online"
    page.get_by_text("Try again", exact=True).click()
    status(page, "saved")
    assert row["notes"]["business-idea-lab"][0] == "Retained"
    second = context.new_page()
    second.goto(url)
    second.locator("textarea").first.fill("Other tab")
    status(second, "saved")
    field.fill("Older tab")
    status(page, "conflict")
    assert field.input_value() == "Older tab"
    assert row["notes"]["business-idea-lab"][0] == "Other tab"
    guest = browser.new_page()
    guest.route("**/*", intercept)
    guest.goto(url)
    guest.locator("textarea").first.fill("Local only")
    status(guest, "saved")
    assert "this browser" in guest.locator(".save-status").inner_text()
    guest.reload()
    status(guest, "idle")
    assert guest.locator("textarea").first.input_value() == "Local only"
    print("Autosave, delayed writes, reload, retry, two tabs and guest storage passed")
    browser.close()
