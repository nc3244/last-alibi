"""Optional developer UI check. Requires Python Playwright + installed Chrome.

Not an external playtest. Start npm start, then run with an interpreter that
has Playwright installed. Screenshots stay in ignored artifacts/browser/.
"""
import json
import hashlib
import subprocess
from datetime import datetime, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "artifacts" / "browser"
OUT.mkdir(parents=True, exist_ok=True)

def action(page, callback, endpoint="action"):
    with page.expect_response(lambda r: f"/{endpoint}" in r.url and r.request.method == "POST") as response:
        callback()
    assert response.value.ok, response.value.text()
    result = response.value.json()
    page.wait_for_timeout(70)
    return result["state"]

def tab(page, name):
    page.locator(f".nav-button[data-tab={name}]").click()

def sweep(page, camera):
    tab(page, "cameras")
    page.locator(f"[data-camera={camera}]").click()
    return action(page, lambda: page.locator('[data-action=sweep]').click())

def open_rules(page):
    page.locator('#case-intro-title').wait_for()
    page.get_by_role('button', name='Continue to the rules').click()
    page.locator('.rules-modal').wait_for()

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", headless=True)
    desktop = browser.new_context(viewport={"width": 1440, "height": 1000}, device_scale_factor=1, accept_downloads=True)
    page = desktop.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    created = []
    page.on('request', lambda r: created.append(r.url) if r.method == 'POST' and r.url.endswith('/api/sessions') else None)
    # Inspect the actual app's audio graph without adding a debug API to the game.
    page.add_init_script('''
      window.__audioContexts = [];
      const NativeAudioContext = window.AudioContext;
      window.AudioContext = class extends NativeAudioContext {
        constructor(...args) { super(...args); window.__audioContexts.push(this); }
      };
      const originalConnect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function(target, ...args) {
        const result = originalConnect.call(this, target, ...args);
        if (target === this.context.destination && !window.__musicProbe) {
          const probe = this.context.createAnalyser(); probe.fftSize = 2048;
          originalConnect.call(this, probe); window.__musicProbe = probe;
        }
        return result;
      };
      window.__musicRms = () => {
        if (!window.__musicProbe) return 0;
        const samples = new Float32Array(window.__musicProbe.fftSize);
        window.__musicProbe.getFloatTimeDomainData(samples);
        return Math.sqrt(samples.reduce((sum, x) => sum + x*x, 0) / samples.length);
      };
    ''')
    page.goto("http://127.0.0.1:4173")
    page.wait_for_function('() => !document.querySelector("[data-action=review-rules]")?.disabled')
    assert len(created) == 0
    assert page.locator('.intro-evidence-board .worker-file').count() == 3
    assert 'elias reed' in page.locator('.dispatch-note').inner_text().lower()
    assert page.locator('.rules-modal').count() == 0
    assert page.evaluate('window.__audioContexts.length') == 0
    page.screenshot(path=str(OUT / "intro.png"), full_page=True)
    open_rules(page)
    page.wait_for_function('() => window.__audioContexts.length === 1 && window.__audioContexts[0].state === "running" && window.__musicRms() > 0.0001')
    page.locator('.rules-modal [data-action=sound]').click()
    page.wait_for_function('() => window.__audioContexts[0].state === "suspended"')
    assert page.locator('.rules-modal [data-action=sound]').get_attribute('aria-pressed') == 'false'
    page.locator('.rules-modal [data-action=sound]').click()
    page.wait_for_function('() => window.__audioContexts[0].state === "running" && window.__musicRms() > 0.0001')
    assert page.evaluate('window.__audioContexts.length') == 1
    page.screenshot(path=str(OUT / 'rules.png'), full_page=True)
    page.keyboard.press('Escape')
    assert page.locator('.rules-modal').count() == 0
    assert len(created) == 0
    open_rules(page)
    s = action(page, lambda: page.get_by_role('button', name='Begin the night shift').click(), 'sessions')
    assert [s['tick'], s['power'], len(s['evidence']), len(s['trace'])] == [0, 100, 1, 0]
    assert len(created) == 1
    page.locator('[data-action=sweep]').wait_for()
    assert 'before 0:00' in page.locator('.mission').inner_text()
    assert '0/3' in page.locator('.mission').inner_text()
    assert 179000 < s['remainingMs'] <= 180000
    page.get_by_role('button', name='Help', exact=True).click()
    assert page.locator('.rules-modal [data-countdown]').count() == 1
    page.wait_for_timeout(1200)
    active_id = page.evaluate('localStorage.getItem("last-alibi-session")')
    before_reload = page.request.get(f'http://127.0.0.1:4173/api/sessions/{active_id}').json()['state']['remainingMs']
    assert before_reload < s['remainingMs'] - 900
    page.get_by_role('button', name='Back to the game').click()
    page.reload()
    page.locator('[data-action=sweep]').wait_for()
    after_reload = page.request.get(f'http://127.0.0.1:4173/api/sessions/{active_id}').json()['state']['remainingMs']
    assert after_reload <= before_reload
    initial_words = len(page.locator('.game-shell').inner_text().split())
    page.screenshot(path=str(OUT / "terminal.png"), full_page=True)
    page.locator('[data-action=next-step]').click()
    s = action(page, lambda: page.locator('[data-action=ask-alibi]').click())
    assert s["claims"][-1]["claimId"] == "mara_denial"
    s = sweep(page, "dock")
    assert '1/3' in page.locator('.mission').inner_text()
    assert 'Mara' in page.locator('.clue-result').inner_text()
    tab(page, "intercom")
    page.locator('.show-evidence summary').click()
    page.locator('[data-show="dock-frame"]').check()
    page.locator('#question').fill("Earlier you said you stayed in the break room. Explain this.")
    s = action(page, lambda: page.locator('#question-form button').click())
    assert s["claims"][-1]["claimId"] == "mara_recall"
    page.screenshot(path=str(OUT / "remembered-interview.png"), full_page=True)
    s = sweep(page, "workshop")
    s = sweep(page, "breakroom")
    assert s["warning"] and s["tick"] == 5
    page.screenshot(path=str(OUT / "warning.png"), full_page=True)
    # Free panel switches, typing, and door selection must not change time.
    tab(page, "evidence")
    tab(page, "cameras")
    assert page.locator('#door-toggle').count() == 0
    power_before_defense = s['power']
    s = action(page, lambda: page.locator('[data-action=defend]').click())
    assert s['power'] == power_before_defense - 8
    assert s['attacksBlocked'] == 1 and s['tick'] == 6
    s = sweep(page, "corridor")
    assert '3/3' in page.locator('.mission').inner_text()
    assert 'Make your case now' in page.locator('.next-move').inner_text()
    tab(page, 'evidence')
    assert page.locator('.proof-slot.collected').count() == 3
    page.screenshot(path=str(OUT / 'clues-ready.png'), full_page=True)
    assert s['tick'] == 7 and s['phase'] == 'night'
    page.locator('.case-control [data-action=accuse-open]').click()
    page.locator('#accuse-title').wait_for()
    assert page.locator('.attached-proof.done').count() == 3
    assert page.locator('[data-action=accuse-submit]').is_disabled()
    page.locator('input[name=accused][value=mara]').check()
    page.locator('.auto-attached [data-record="dock-frame"]').click()
    page.locator('.detail-modal').wait_for()
    page.locator('[data-action=record-close]').click()
    assert page.locator('input[name=accused][value=mara]').is_checked()
    page.screenshot(path=str(OUT / 'case-submission.png'), full_page=True)
    s = action(page, lambda: page.locator('[data-action=accuse-submit]').click(), "accuse")
    assert s["outcome"] == "solved"
    page.screenshot(path=str(OUT / "solved.png"), full_page=True)
    page.reload()
    page.locator('#ending-title').wait_for()
    assert page.locator('#ending-title').inner_text() == 'You win.'
    with page.expect_download() as download:
        page.locator('.ending-buttons [data-action=export]').click()
    exported = json.loads(Path(download.value.path()).read_text())
    assert exported["state"]["outcome"] == "solved"
    assert "Earlier you said you stayed" not in json.dumps(exported)
    assert not page.evaluate('document.documentElement.scrollWidth > innerWidth')
    page.get_by_role('button', name='Review the terminal').click()
    page.get_by_role('button', name='Mute music').click()
    page.reload()
    page.locator('#ending-title').wait_for()
    page.get_by_role('button', name='Review the terminal').click()
    assert page.get_by_role('button', name='Enable music').get_attribute('aria-pressed') == 'false'
    assert page.evaluate('window.__audioContexts.length') == 0
    page.locator('[data-action=restart]').click()
    page.get_by_role('button', name='Review the case file').click()
    page.locator('.intro-evidence-board').wait_for()
    assert page.locator('.intro-evidence-board .worker-file').count() == 3
    page.get_by_role('button', name='Back to your current run').click()
    page.locator('#ending-title').wait_for()
    assert page.locator('#ending-title').inner_text() == 'You win.'
    desktop.close()

    mobile = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
    page = mobile.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto("http://127.0.0.1:4173")
    page.wait_for_function('() => !document.querySelector("[data-action=review-rules]")?.disabled')
    page.screenshot(path=str(OUT / 'mobile-context.png'), full_page=True)
    assert not page.evaluate('document.documentElement.scrollWidth > innerWidth')
    open_rules(page)
    page.locator('.play-options summary').click()
    page.locator('input[name=mode][value=scripted]').check()
    page.screenshot(path=str(OUT / 'mobile-rules.png'), full_page=True)
    assert not page.evaluate('document.documentElement.scrollWidth > innerWidth')
    s = action(page, lambda: page.get_by_role('button', name='Skip rules & start').click(), 'sessions')
    assert [s['tick'], s['power'], s['mode']] == [0, 100, 'scripted']
    page.locator('[data-action=sweep]').wait_for()
    page.screenshot(path=str(OUT / "mobile.png"), full_page=True)
    mobile_overflow = page.evaluate('document.documentElement.scrollWidth > innerWidth')
    assert not mobile_overflow, "Mobile horizontal overflow"
    tab(page, 'intercom')
    s = action(page, lambda: page.locator('[data-action=ask-alibi]').click())
    s = sweep(page, 'dock')
    tab(page, 'intercom')
    s = action(page, lambda: page.locator('[data-action=confront]').click())
    assert s['claims'][-1]['claimId'] == 'mara_revision'
    s = sweep(page, 'workshop')
    s = sweep(page, 'breakroom')
    lock_button = page.locator('[data-action=defend]').bounding_box()
    assert lock_button and lock_button['y'] >= 0 and lock_button['y'] + lock_button['height'] <= 844
    page.screenshot(path=str(OUT / 'mobile-warning.png'))
    s = action(page, lambda: page.locator('[data-action=sweep]').click())
    assert s["outcome"] == "breach"
    page.locator('#ending-title').wait_for()
    page.screenshot(path=str(OUT / "mobile-breach.png"), full_page=True)
    mobile.close()
    # Exercise the actual HTTP deadline/UI together without waiting three minutes.
    # The QA clock is controlled over stdin, never through a game HTTP endpoint.
    fixture = subprocess.Popen(['node', 'tools/clock-fixture.mjs'], cwd=ROOT, stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    try:
        fixture_url = 'http://127.0.0.1:' + str(json.loads(fixture.stdout.readline())['port'])
        timed = browser.new_context(viewport={'width': 1280, 'height': 900})
        timeout_page = timed.new_page()
        timeout_page.on('pageerror', lambda e: errors.append(str(e)))
        timeout_page.goto(fixture_url)
        open_rules(timeout_page)
        action(timeout_page, lambda: timeout_page.get_by_role('button', name='Skip rules & start').click(), 'sessions')
        for camera_id in ['dock', 'corridor', 'breakroom']:
            sweep(timeout_page, camera_id)
        timeout_page.locator('.case-control [data-action=accuse-open]').click()
        timeout_page.locator('input[name=accused][value=mara]').check()
        expired_id = timeout_page.evaluate('localStorage.getItem("last-alibi-session")')
        fixture.stdin.write(json.dumps({'advanceMs': 180000}) + '\n')
        fixture.stdin.flush()
        assert json.loads(fixture.stdout.readline())['advanced'] == 180000
        timeout_page.get_by_role('heading', name='Time’s up.').wait_for(timeout=5000)
        late = timeout_page.request.post(f'{fixture_url}/api/sessions/{expired_id}/accuse', data={'suspect':'mara', 'evidenceIds':['dock-frame','badge-log','break-frame']}).json()
        assert late['state']['outcome'] == 'timeout'
        timeout_page.screenshot(path=str(OUT / 'timeout.png'))
        timed.close()
    finally:
        fixture.stdin.close()
        fixture.wait(timeout=5)
    browser.close()
    assert not errors, errors
    report = {
        "kind": "developer-browser-check-not-external-playtest",
        "build": "0.4.0", "configuration": "case-180s-v1", "browser": "installed Google Chrome via Playwright",
        "desktop": "1440x1000; interview recall, four camera buffers, warned defense, immediate case win at action 7, reload, trace download passed",
        "mobile": "390x844; no horizontal overflow; unprotected breach and ending passed",
        "pageErrors": errors, "liveCalls": 0, "apiCostUsd": 0
    }
    report['verifiedAt'] = datetime.now(timezone.utc).isoformat()
    report['uiSha256'] = hashlib.sha256(b''.join((ROOT / 'public' / name).read_bytes() for name in ['app.js', 'audio.js', 'guidance.js', 'onboarding.css', 'play.css'])).hexdigest()
    report['clarity'] = 'Persistent win checklist and 0/3 counter; next-step guidance; one-click warned defense; three clue slots; automatic evidence attachments and immediate case submission; explicit win/loss result'
    report['initialCameraScreenWords'] = initial_words
    report['onboarding'] = 'Context evidence board precedes rules; back/Escape free; both read-and-start and skip-and-start preserve tick 0 and power 100; mode selection and restart/resume passed'
    report['timer'] = 'Real countdown decreases; reload preserves remaining time; supported case wins immediately; controlled-clock expiry during accusation rejects late submission'
    report['music'] = 'No autoplay before gesture; actual audio graph produces a nonzero signal; mute suspends audio; unmute reuses one context; mute preference survives reload'
    (ROOT / "artifacts" / "browser-verification.json").write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps(report, indent=2))
