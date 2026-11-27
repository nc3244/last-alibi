"""Record a silent developer gameplay segment for the owner's narrated review.

Requires Python Playwright and installed Chrome. Refuses a live-enabled server.
This is neither a human playtest nor a finished narrated course recording.
"""
import json
import time
from pathlib import Path
from urllib.request import urlopen
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'artifacts' / 'recordings'
OUT.mkdir(parents=True, exist_ok=True)
BASE = 'http://127.0.0.1:4173'
health = json.loads(urlopen(BASE + '/api/health').read())
if health.get('provider') != 'local-rules':
    raise SystemExit('Refusing automatic capture on a live-enabled server. Use the offline build.')

def pause(page, seconds=4):
    page.wait_for_timeout(seconds * 1000)

def act(page, selector):
    with page.expect_response(lambda r: r.request.method == 'POST' and '/action' in r.url) as response:
        page.locator(selector).click()
    result = response.value.json()
    assert response.value.ok, result
    pause(page)
    return result['state']

def camera(page, name):
    page.locator('.nav-button[data-tab=cameras]').click()
    page.locator(f'[data-camera={name}]').click()
    return act(page, '[data-action=sweep]')

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True)
    context = browser.new_context(viewport={'width':1280,'height':800}, record_video_dir=str(OUT), record_video_size={'width':1280,'height':800})
    page = context.new_page()
    began = time.monotonic()
    page.goto(BASE)
    page.get_by_role('button', name='Continue to the rules').wait_for()
    pause(page)
    page.get_by_role('button', name='Continue to the rules').click()
    pause(page)
    page.get_by_role('button', name='Begin the night shift').click()
    page.locator('[data-action=sweep]').wait_for()
    pause(page)
    page.locator('.nav-button[data-tab=intercom]').click()
    act(page, '[data-action=ask-alibi]')
    camera(page, 'dock')
    page.locator('.nav-button[data-tab=intercom]').click()
    act(page, '[data-action=confront]')
    camera(page, 'workshop')
    warned = camera(page, 'breakroom')
    assert warned['warning']
    act(page, '[data-action=defend]')
    ready = camera(page, 'corridor')
    assert ready['phase'] == 'night'
    page.locator('.nav-button[data-tab=evidence]').click()
    pause(page, 7)
    page.locator('.case-control [data-action=accuse-open]').click()
    pause(page)
    page.locator('input[name=accused][value=mara]').check()
    pause(page, 3)
    with page.expect_response(lambda r: r.request.method == 'POST' and '/accuse' in r.url) as response:
        page.locator('[data-action=accuse-submit]').click()
    assert response.value.json()['state']['outcome'] == 'solved'
    pause(page, 6)
    duration = round(time.monotonic() - began, 1)
    video = page.video
    context.close()
    target = OUT / 'last-alibi-v0.4.0-gameplay.webm'
    video.save_as(str(target))
    browser.close()
    report = {'kind':'silent-developer-gameplay-capture', 'path':str(target.relative_to(ROOT)), 'approximatelySeconds':duration, 'build':health['version'], 'configuration':'case-180s-v1', 'audio':False, 'humanPlaytest':False, 'liveModelEvidence':False, 'finalNarratedRecording':False, 'liveCalls':0}
    (ROOT/'artifacts'/'recording-manifest.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps(report,indent=2))
