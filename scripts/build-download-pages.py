# -*- coding: utf-8 -*-
"""Render crawlable localized landing pages. Run from repository root."""
from pathlib import Path
from html import escape as e
import json
BASE='https://quicktimeoutsupport-cmd.github.io/quick-timeout-privacy/apps/'
# Platform-specific facts are intentionally separate from common presentation.
APPS=[
 dict(slug='quick-timeout',code='qt',icon='quick-timeout',names=['빠른 화면시간','Quick Timeout'],ids={'android':'com.developerbonney.quicktimeout','ios':'6809292356'},headline=['30분 동안 화면을 켜 두세요','Keep your screen on for 30 minutes'],copy={
     'android':['그림을 그리다 참고 사진이 꺼지나요? 두 권한을 허용하고 ‘독서 30분’을 누르세요. 1분부터 8시간까지 직접 설정할 수도 있어요.',
                'Sketching from a photo? Allow both permissions, then tap Reading for a 30-minute screen timeout. Or choose 1 minute to 8 hours.'],
     'ios':['그림을 그리기 전에 30분을 누르세요. 작은 화면 속 화면(PiP) 창을 열어 둔 채 사진으로 돌아가세요. 1분부터 8시간까지 직접 설정할 수도 있어요.',
            'Sketching from a photo? Tap 30 min, then return to the photo with Picture in Picture open. You can also choose 1 minute to 8 hours.']},
     limits={'android':['시스템 설정 변경과 알람 및 리마인더 권한이 필요합니다. 자동 복원을 켜면 선택한 시간이 지난 뒤 화면 꺼짐 시간이 15초로 돌아옵니다. 이전 설정과 다를 수 있습니다.','Requires Modify system settings and Alarms & reminders access. With Auto restore on, the screen timeout returns to 15 seconds after the selected duration, which may differ from your previous setting.'],'ios':['iPhone·iPad의 자동 잠금 설정을 변경하지 않습니다. PiP 창을 닫거나 다른 앱에서 미디어를 재생하면 세션이 끝날 수 있습니다.','Does not change iPhone or iPad Auto-Lock settings. Closing PiP or playing media in another app may end the session.']},guides={'android':'quick-timeout-android','ios':'quick-timeout'},privacy='quick-timeout-privacy/privacy-policy.html'),
 dict(slug='app-break',code='ab',icon='app-break',names=['앱 잠시 멈춤','App Break'],ids={'android':'com.developerbonney.pause'},headline=['“하나만 더”가 길어지는 밤이라면.','When “one more” turns into a late night.'],copy={'android':['자꾸 열게 되는 앱에 사용 한도를 정해 보세요. 정한 한도에 도달하면 잠시 쉬어 가도록 도와줍니다.','Set a usage limit for the apps you keep opening. App Break helps you pause when you reach the limit you chose.']},limits={'android':['안내에 따라 필요한 권한을 허용해 주세요. 먼저 짧은 한도로 멈춤 안내가 표시되는지 확인하세요. 휴대폰과 Android 버전에 따라 설정이 다를 수 있습니다.','Follow the permission guidance and try a short limit first to check the pause prompt. Settings can vary by phone and Android version.']},guides={'android':'app-break'},privacy='app-break-privacy/privacy-policy.html'),
 dict(slug='link-now',code='ln',icon='link-now',names=['바로 연결','Link Now'],ids={'android':'com.developerbonney.linknow'},headline=['자주 쓰는 이어폰, 또 설정에서 찾고 있나요?','Your headphones. Without the hunt.'],copy={'android':['자주 쓰는 블루투스 오디오 기기를 저장하고, 기기 카드에서 연결 과정을 시작하세요.','Save your familiar Bluetooth audio devices and open their connection flow from device cards.']},limits={'android':['먼저 Android 설정에서 페어링하고 기기 전원을 켜 주세요. 기본 모드는 시스템 블루투스 설정을 사용합니다. 연결 도우미는 별도 설정이 필요하며 동작은 기기에 따라 달라질 수 있습니다.','Pair in Android settings first and keep the device powered on. Basic mode uses system Bluetooth settings. The connection helper needs separate setup; behavior can vary by device.']},guides={'android':'link-now'},privacy='linknow-privacy/privacy-policy.html'),
 dict(slug='eat-run',code='er',icon='eat-run',names=['먹빼','EAT.RUN.'],ids={'android':'com.developerbonney.eatrun','ios':'6813880654'},headline=['뛰기 전, 오늘의 음식을 거리로 살펴보세요.','Before your run, see your day in kilometres.'],copy={'both':['입력한 음식의 열량에서 하루 필요 에너지 추정치를 뺀 뒤, 초과분을 예상 러닝 거리로 보여줍니다. 오늘 활동을 생각해 보는 재미있는 참고로 써 보세요.','EAT.RUN. subtracts your estimated full-day energy needs from the food you enter, then turns only the surplus into an estimated running distance. A playful way to think about today’s activity.']},limits={'both':['입력한 열량이 하루 필요량 이하면 0km로 표시됩니다. 추정치는 운동 처방이나 체중 감량 약속이 아니며, 실제 달린 거리를 측정하지 않습니다. 음식을 운동으로 갚아야 한다는 뜻도 아닙니다.','At or below estimated daily needs, the result is 0 km. This estimate is not a training prescription or weight-loss promise and does not track completed runs. Food does not need to be paid back through exercise.']},guides={'both':'eat-run-distance'},privacy='eat-run-privacy/privacy-policy.html'),
 dict(slug='lumo-tilt',code='lt',icon='lumo-tilt',names=['루모 틸트','LumoTilt'],ids={'android':'com.lumotilt.prototype','ios':'6823873526'},headline=['골인 바로 앞에서, 한 번만 더!','So close to the goal. One more try?'],copy={'both':['휴대폰을 기울여 빛나는 구슬을 골인 링으로 옮겨 보세요. 아슬아슬한 구간을 지나 골인하는 재미를 즐겨 보세요.','Tilt your phone to guide a glowing marble into the goal ring. Ease past a tricky turn and go for the finish.']},limits={'both':['싱글플레이 게임입니다. 기울이기 대신 드래그 조작도 사용할 수 있습니다. 이용 전 해당 스토어의 연령등급을 확인하세요.','A single-player game, with drag controls as an alternative to tilting. Check the age rating in your store before downloading.']},guides={'both':'lumo-tilt'},privacy='lumo-tilt-privacy/privacy.html'),
 dict(slug='readmori',code='rm',icon='readmori',names=['리드모리','Readmori'],ids={'android':'com.readmori.readmori','ios':'6821009705'},headline=['그 문장, 어느 책이었더라?','You remember the line. But which book?'],copy={'both':['책 속 문장을 촬영하고, 남기고 싶은 부분과 내 생각을 함께 저장하세요. 책별로 모아 두거나 검색으로 다시 찾을 수 있어요.','Photograph a passage, keep the lines that matter and add your thoughts. Browse your notes by book or search for a passage later.']},limits={'both':['한국어·영어 글자 인식을 지원합니다. 인식한 내용은 원문과 비교해 확인하세요. 노트는 기기에 저장되므로 앱 삭제나 기기 변경 전 백업이 필요합니다.','Text recognition supports Korean and English. Check recognized text against the page. Notes are stored on your device, so keep a backup before deleting the app or changing devices.']},guides={'both':'readmori'},privacy='quick-timeout-privacy/readmori/privacy-policy.html')
]
# Describe the task in search and shared-link previews, including the OS.
FEATURES = {
    'qt': {
        'android': ('화면 꺼짐 시간 설정', 'Screen timeout timer'),
        'ios': ('PiP로 화면 켜두기', 'Keep the screen awake with PiP'),
    },
    'ab': {'android': ('앱별 사용 시간 제한', 'App usage limits')},
    'ln': {'android': ('블루투스 오디오 기기 연결', 'Bluetooth audio device shortcuts')},
    'er': {'both': ('오늘의 예상 러닝 거리 계산', 'Estimate today’s running distance')},
    'lt': {'both': ('기울여 즐기는 구슬 미로', 'Tilt-controlled marble maze')},
    'rm': {'both': ('책 속 문장을 촬영해 독서노트에 저장', 'Capture book passages and reading notes')},
}


def store_url(platform, store_id, language):
    if platform == 'android':
        return f'https://play.google.com/store/apps/details?id={store_id}&hl={language}'
    country = 'kr' if language == 'ko' else 'us'
    return f'https://apps.apple.com/{country}/app/id{store_id}'


def reading_example(lang):
    title, detail, alt = {
        'ko': ('42쪽에서 한 문장만 남기기',
               '촬영한 문장에서 기억하고 싶은 한 줄을 고르세요. 페이지 번호와 내 생각을 적어 두면 나중에 왜 그 문장을 골랐는지도 떠올릴 수 있어요.',
               '리드모리에서 42쪽의 한 문장을 선택하고 내 메모를 적은 화면'),
        'en': ('Save one line from page 42',
               'Pick a sentence from the page you photographed. Add the page number and a note about why you chose it.',
               'Readmori with one sentence selected on page 42 and a personal note below'),
    }[lang]
    return (f'<section class="note"><h2>{title}</h2><p>{detail}</p>'
            f'<img class="screen" src="images/readmori-ios-{lang}.png" width="1320" height="2868" '
            f'alt="{alt}" loading="lazy" decoding="async"></section>')


def screenshot(code, platform, lang):
    if code == 'lt':
        src = f'images/lumo-tilt-{platform}-{lang}.jpg'
        width, height = (368 if platform == 'ios' else 450), 800
        alt = ('이슬 정원의 구슬과 소용돌이 두 개, 골인 링' if lang == 'ko'
               else 'Dew Garden with a marble, two purple swirls and the goal ring')
    elif code == 'qt':
        src = f'../guides/assets/qt-assembly-{platform}-{lang}.png'
        if platform == 'ios':
            width, height = 1320, 2868
            alt = 'iPhone에서 10분, 30분, 45분 또는 직접 설정을 고르는 화면' if lang == 'ko' else 'iPhone with 10, 30 and 45 minute options and Custom'
            label = 'iPhone에서 30분 선택하기' if lang == 'ko' else 'Find 30 min on iPhone'
        else:
            width, height = 1080, 2340
            alt = '독서 30분과 자동 복원이 선택된 Android 화면' if lang == 'ko' else 'Android with Reading set to 30 minutes and Auto restore on'
            label = 'Android에서 독서 30분 선택하기' if lang == 'ko' else 'Find Reading on Android'
        return (f'<figure><figcaption>{label}</figcaption><div class="preview">'
                f'<img class="screen" src="{src}" width="{width}" height="{height}" alt="{e(alt)}">'
                '</div></figure>')
    else:
        return ''
    return (f'<img class="screen" src="{src}" width="{width}" height="{height}" '
            f'alt="{e(alt)}" loading="lazy" decoding="async">')


out=Path('apps/download'); out.mkdir(exist_ok=True)
manifest=[]
for app in APPS:
 for platform,storeid in app['ids'].items():
  for i,lang in enumerate(['ko','en']):
   other='en' if lang=='ko' else 'ko'; name=app['names'][i]; headline=app['headline'][i]
   copy=app['copy'].get(platform,app['copy'].get('both'))[i]; limit=app['limits'].get(platform,app['limits'].get('both'))[i]
   slug=f"{app['slug']}-{platform}-{lang}.html"; canonical=BASE+'download/'+slug
   guide=app['guides'].get(platform,app['guides'].get('both'))
   store = store_url(platform, storeid, lang)
   alternate_store = ''
   for other_platform, other_id in app['ids'].items():
    if other_platform != platform:
     other_label = 'Google Play' if other_platform == 'android' else 'App Store'
     device = 'Android' if other_platform == 'android' else 'iPhone · iPad'
     label = f'{device}용 {other_label}' if lang == 'ko' else f'{other_label} for {device}'
     alternate_store = f'<a class="other-store" href="{e(store_url(other_platform, other_id, lang))}">{label}</a>'
   icon=app['icon']+(f'-{lang}' if app['code']=='er' else '')+'.png'
   platformlabel='Android' if platform=='android' else 'iPhone · iPad'
   cta=('Google Play에서 다운로드' if platform=='android' else 'App Store에서 다운로드') if lang=='ko' else ('Get it on Google Play' if platform=='android' else 'Download on the App Store')
   features = FEATURES[app['code']]
   feature = features.get(platform, features.get('both'))[i]
   title = f'{name} · {feature} ({platformlabel})'
   large_card = app['code'] == 'lt' or (app['code'] == 'qt' and platform == 'ios')
   preview_url = BASE + ('download/previews/' + slug.replace('.html', '.jpg') if large_card else 'icons/' + icon)
   preview_alt = f'{name} · {feature} ({platformlabel})' if large_card else name
   preview_size = '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' if large_card else ''
   # Safari chooses whether to display the native banner. Keep normal store links.
   banner = f'<meta name="apple-itunes-app" content="app-id={storeid}">\n' if platform == 'ios' else ''
   qt = app['code'] == 'qt'
   qt_assets = '<link rel="stylesheet" href="quick-timeout.css"><script defer src="quick-timeout.js"></script>' if qt else ''
   lead, close = ('<div class="lead">', '</div>') if qt else ('', '')
   preview = screenshot(app['code'], platform, lang)
   example = '가구 조립할 때 사용하기' if lang == 'ko' else 'Try it while assembling furniture'
   related = f'<a href="../guides/quick-timeout-assembly-{lang}.html">{example} →</a>' if qt else ''
   html=f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
{banner}<title>{e(title)}</title><meta name="description" content="{e(copy)}">
<link rel="canonical" href="{canonical}">
<link rel="alternate" hreflang="ko" href="{BASE}download/{app['slug']}-{platform}-ko.html">
<link rel="alternate" hreflang="en" href="{BASE}download/{app['slug']}-{platform}-en.html">
<meta property="og:type" content="website"><meta property="og:locale" content="{'ko_KR' if lang=='ko' else 'en_US'}">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(copy)}"><meta property="og:url" content="{canonical}">
<meta property="og:image" content="{preview_url}"><meta property="og:image:alt" content="{e(preview_alt)}">{preview_size}
<meta name="twitter:card" content="{'summary_large_image' if large_card else 'summary'}"><meta name="theme-color" content="#f7f7f2">
<link rel="stylesheet" href="download.css">{qt_assets}<script defer src="attribution.js?v=20261120"></script><script defer src="../discovery-navigation.js?v=20261120"></script></head>
<body data-app="{app['code']}" data-platform="{platform}" data-store-id="{storeid}">
<header><a class="brand" href="../?lang={lang}">Bonney Apps</a><a id="language" href="{app['slug']}-{platform}-{other}.html" lang="{other}" hreflang="{other}">{'English' if lang=='ko' else '한국어'}</a></header>
<main>{lead}<div class="identity"><img src="../icons/mobile/{icon}" width="64" height="64" alt=""><div><p class="name">{e(name)}</p><p class="platform">{platformlabel}</p></div></div>
<h1>{e(headline)}</h1><p class="intro">{e(copy)}</p>
<a id="download" class="cta" href="{e(store)}">{cta}<span aria-hidden="true"> ↗</span></a>
<p class="price">{'무료 · 앱 내 광고 포함' if lang=='ko' else 'Free · Contains ads'}</p>
{alternate_store}{reading_example(lang) if app['code'] == 'rm' and platform == 'ios' else ''}{close}{preview if qt else ''}
<section class="note"><h2>{'시작하기 전에' if lang=='ko' else 'Before you start'}</h2><p>{e(limit)}</p><a href="../guides/{guide}-{lang}.html">{'사용 방법 보기' if lang=='ko' else 'Read the guide'} <span aria-hidden="true">→</span></a>{related}</section>
{'' if qt else preview}
</main><footer><a href="https://quicktimeoutsupport-cmd.github.io/{app['privacy']}">{'개인정보처리방침' if lang=='ko' else 'Privacy policy'}</a><a href="mailto:quicktimeout.support@gmail.com">{'문의' if lang=='ko' else 'Contact'}</a></footer>
</body></html>
'''
   (out/slug).write_text(html)
   manifest.append(dict(path='apps/download/'+slug,code=app['code'],platform=platform,lang=lang,storeId=storeid,url=canonical))
(out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(f'Rendered {len(manifest)} pages')
# Keep new crawlable URLs discoverable without changing historical campaign URLs.
import xml.etree.ElementTree as ET
ns='http://www.sitemaps.org/schemas/sitemap/0.9'
ET.register_namespace('',ns)
for sitemap in [Path('sitemap.xml'),Path('apps/guides/sitemap.xml')]:
 tree=ET.parse(sitemap); root=tree.getroot()
 existing={node.find('{'+ns+'}loc').text:node for node in root}
 for lang in ['ko','en']:
  guideurl=BASE+f'guides/quick-timeout-android-{lang}.html'
  if guideurl in existing:
   node=existing[guideurl]; modified=node.find('{'+ns+'}lastmod')
   if modified is None: modified=ET.SubElement(node,'{'+ns+'}lastmod')
   modified.text=max(modified.text or '', '2026-11-13')
 if sitemap==Path('sitemap.xml'):
  for page in manifest:
   node = existing.get(page['url'])
   if node is None:
    node = ET.SubElement(root, '{'+ns+'}url')
    ET.SubElement(node, '{'+ns+'}loc').text = page['url']
   modified = node.find('{'+ns+'}lastmod')
   if modified is None:
    modified = ET.SubElement(node, '{'+ns+'}lastmod')
   modified.text = max(modified.text or '', '2027-01-01' if page['code']=='qt' else '2026-12-25' if page['code']=='rm' and page['platform']=='ios' else '2026-12-12')
 ET.indent(tree,space='  ');tree.write(sitemap,encoding='utf-8',xml_declaration=True)
