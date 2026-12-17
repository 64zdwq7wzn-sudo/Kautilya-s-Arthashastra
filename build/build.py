#!/usr/bin/env python3
"""Assemble the single-file site: site/index.html plus icon and social-preview assets.

Inputs: orig/original.html (PostHog snippet, kept verbatim), orig/style.css (embedded @font-face blocks),
build/style.css, build/logo.svg, build/js/*.js, src/data.json (built and validated by src/build_data.py).
"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
B, O, S = ROOT / 'build', ROOT / 'orig', ROOT / 'site'
S.mkdir(exist_ok=True)

orig = (O / 'original.html').read_text(encoding='utf-8').split('\n')
# PostHog: the first <script> block in the head, kept exactly as the original site ships it.
i0 = next(i for i, l in enumerate(orig) if l.strip() == '<script>')
i1 = next(i for i in range(i0, len(orig)) if orig[i].strip() == '</script>')
posthog = '\n'.join(orig[i0:i1 + 1])
assert 'posthog.init' in posthog and 'kautilya-treasury.vercel.app' in posthog

fontcss = (O / 'style.css').read_text(encoding='utf-8').split('\n')
end = next(i for i, l in enumerate(fontcss) if l.startswith(':root'))
fonts = '\n'.join(fontcss[:end]).strip()
assert fonts.count('@font-face') == 13

css = (B / 'style.css').read_text(encoding='utf-8')
logo = (B / 'logo.svg').read_text(encoding='utf-8').strip()
logo_inline = logo.replace('<svg ', '<svg aria-hidden="true" focusable="false" ', 1)
data = json.loads((ROOT / 'src' / 'data.json').read_text(encoding='utf-8'))
js = '\n'.join(p.read_text(encoding='utf-8') for p in sorted((B / 'js').glob('*.js')))
data_js = 'window.KT=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';'

TITLE = "Kautilya's Treasury · Arthaśāstra Book II, Chapters V–XII"
DESC = ("Follow one payment through Kautilya's treasury, read Book II Chapters V–XII, step through their procedures, "
        "and try the forty ways of embezzlement against their controls. Every claim cites its verse in Kangle's edition.")

html = f'''<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{TITLE}</title>
<meta name="description" content="{DESC}">
<meta name="theme-color" content="#10132A">
<meta name="color-scheme" content="dark light">
<link rel="canonical" href="https://kautilya-treasury.vercel.app/">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:title" content="Kautilya's Treasury">
<meta property="og:description" content="Follow one payment through Kautilya's treasury and try the forty ways to steal it. Arthaśāstra Book II, Chapters V–XII, every claim cited to its verse.">
<meta property="og:url" content="https://kautilya-treasury.vercel.app/">
<meta property="og:image" content="https://kautilya-treasury.vercel.app/og.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="The Kautilya's Treasury seal: a shaven head with the śikhā above a palm-leaf manuscript, beside the title.">
<meta name="twitter:card" content="summary_large_image">
<script>
// Theme before first paint: the visitor's saved choice, else their system preference, else the dark archive.
(function(){{try{{var t=localStorage.getItem('kt-theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.setAttribute('data-theme',t);}}catch(e){{}}}})();
</script>
{posthog}
<style>
{fonts}
{css}
</style>
</head>
<body>
<a class="skip" href="#view">Skip to content</a>
<svg width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="ink"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.8 1.3" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></svg>
<header class="top">
  <h1 class="sr">Kautilya's Treasury: Arthaśāstra Book II, Chapters V–XII</h1>
  <div class="top-in">
    <a class="brand" href="#trail">{logo_inline}<span><b>Kautilya's Treasury</b><small lang="sa">कौटिलीयम् अर्थशास्त्रम् · २.५–२.१२</small></span></a>
    <nav class="tabs" aria-label="Sections">
      <span class="ind" aria-hidden="true"></span>
      <a href="#trail">Money trail</a>
      <a href="#chapters">Chapters</a>
      <a href="#processes">Procedures</a>
      <a href="#fraud-lab">Fraud Lab</a>
      <a href="#glossary">Glossary</a>
      <a href="#method">Method</a>
    </nav>
    <button class="theme-btn" type="button" aria-label="Switch theme"></button>
  </div>
  <span class="progress" aria-hidden="true"></span>
</header>
<main id="view" tabindex="-1"></main>
<footer>
  <div class="in">
    {logo_inline}
    <div>
      <p><b>Arthaśāstra</b>, Book II, Chapters V–XII. Sanskrit: Kangle's edition as the SARIT e-text (CC BY-SA 3.0). Translations quoted: Kangle 1963 (primary) and Shamasastry 1915. Quotes are short and cited by verse; inferences are marked <b>Our reading</b>; modern comparisons are labelled as ours.</p>
      <p>Privacy: PostHog counts visits and which views, methods and controls are used. It keeps a random ID in your browser and records nothing you type, no page text and no screen recordings. Your theme choice is kept only in this browser.</p>
      <p><a href="#method">Method and sources</a></p>
    </div>
  </div>
</footer>
<script>{data_js}</script>
<script>
{js}
</script>
</body>
</html>
'''
(S / 'index.html').write_text(html, encoding='utf-8')
(S / 'favicon.svg').write_text(logo + '\n', encoding='utf-8')
print('site/index.html', len(html.encode('utf-8')) // 1024, 'KB')
