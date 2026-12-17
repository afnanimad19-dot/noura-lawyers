#!/usr/bin/env python3
"""
Patches the compiled legacy React bundle (no source available) so the existing site
shows the four Google Ads services instead of the original five, with links that
perform a full page load to the static landing pages.

Usage:  python3 legacy/patch-bundle.py
Reads   legacy/original/index-CQYVqsuf.js  (never modified)
Writes  public/assets/index-<hash>.js and updates public/index.html
"""
import hashlib, json, os, re, sys, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'legacy/original/index-CQYVqsuf.js')
ASSETS = os.path.join(ROOT, 'public/assets')
INDEX = os.path.join(ROOT, 'public/index.html')

services = [
  {"slug": "real-estate-lawyers-dubai", "title": "Real Estate & Property Disputes",
   "short": "Real Estate & Property Dispute Lawyers in Dubai",
   "tags": ["Off-Plan", "Developer Claims", "Rental Disputes", "Litigation"],
   "summary": "Off-plan and developer disputes, refund claims, rental and tenancy cases and property litigation before the Dubai courts, RERA and the Rental Dispute Centre.",
   "image": "/media/services/real-estate-construction.jpg"},
  {"slug": "family-divorce-lawyers-dubai", "title": "Family & Divorce Law",
   "short": "Family & Divorce Lawyers in Dubai",
   "tags": ["Divorce", "Child Custody", "Settlements", "Expat Families"],
   "summary": "Discreet guidance through divorce, child custody, financial settlements and personal status matters for UAE residents, expatriates and international families.",
   "image": "/media/services/family-matrimonial.jpg"},
  {"slug": "debt-recovery-lawyers-dubai", "title": "Debt Recovery & Financial Disputes",
   "short": "Debt Recovery & Debt Collection Lawyers in Dubai",
   "tags": ["Unpaid Invoices", "Cheques", "Banking", "Enforcement"],
   "summary": "Commercial debt recovery, unpaid invoices, cheque disputes, banking claims and judgment enforcement across the UAE and abroad.",
   "image": "/media/services/corporate-transactional.jpg"},
  {"slug": "criminal-lawyers-dubai", "title": "Criminal Defence",
   "short": "Criminal Defence Lawyers in Dubai",
   "tags": ["Investigations", "Fraud", "Cybercrime", "Appeals"],
   "summary": "Representation in criminal investigations, fraud and financial crime, cybercrime, court proceedings and appeals before all courts of the UAE.",
   "image": "/media/home/courtroom.jpg"},
]
# Fields the old detail page expects; the detail route now redirects, these are only for safety.
for s_ in services:
    s_.update({"overviewHeading": s_["short"], "overviewParas": [s_["summary"]], "whyParas": [], "items": []})

s = open(SRC, encoding='utf-8').read()

def replace_once(old, new, label):
    global s
    n = s.count(old)
    if n != 1:
        sys.exit(f"patch '{label}': expected 1 occurrence, found {n}")
    s = s.replace(old, new)

# 1. Services data array
i = s.find('const Pi=['); j = s.find('}],tC=e=>Pi.find(')
assert i > 0 and j > i, 'Pi array not found'
s = s[:i] + 'const Pi=' + json.dumps(services, ensure_ascii=False) + s[j + 2:]

# 2. Links -> landing pages with a full page load (react-router Link reloadDocument)
replace_once('d.jsx(qe,{to:`/services/${l.slug}`,className:"block px-4', 'd.jsx(qe,{to:`/${l.slug}`,reloadDocument:!0,className:"block px-4', 'nav dropdown link')
replace_once('d.jsxs(qe,{to:`/services/${n}`,className:"group block overflow-hidden', 'd.jsxs(qe,{to:`/${n}`,reloadDocument:!0,className:"group block overflow-hidden', 'service card link')
replace_once('d.jsxs(qe,{to:`/services/${c.slug}`,className:"group relative', 'd.jsxs(qe,{to:`/${c.slug}`,reloadDocument:!0,className:"group relative', 'related service link')

# 3. Old detail route: redirect known slugs to the landing page, unknown to /services
replace_once('function jC(){const{slug:e}=kx(),t=e?tC(e):void 0;if(!t)return',
             'function jC(){const{slug:e}=kx(),t=e?tC(e):void 0;if(t)return window.location.replace("/"+t.slug),null;if(!t)return', 'detail redirect')

# 4. Contact form service options
replace_once('const CC=["Real Estate & Construction","Compensation & Insurance","Corporate & Transactional","Family & Matrimonial Law","Intellectual Property","Dispute Resolution"]',
             'const CC=' + json.dumps([x["title"] for x in services]), 'form options')

# 5a. Grids: four services read better as 2x2 / 4-across than a 3-column grid with an orphan
old_grid = 'sm:grid-cols-2 lg:grid-cols-3",children:Pi.map('
if s.count(old_grid) != 2: sys.exit('patch grid: expected 2 occurrences, found %d' % s.count(old_grid))
s = s.replace(old_grid, 'sm:grid-cols-2 xl:grid-cols-4",children:Pi.map(')

# 5. Hero stat
replace_once('value:"6",label:"Core practice areas"', 'value:"4",label:"Core practice areas"', 'stat')

# 6. Write with a new content hash so long-lived caches never serve the old bundle
h = hashlib.sha256(s.encode('utf-8')).hexdigest()[:8]
out_name = f'index-{h}.js'
for old in glob.glob(os.path.join(ASSETS, 'index-*.js')):
    os.remove(old)
open(os.path.join(ASSETS, out_name), 'w', encoding='utf-8').write(s)

html = open(INDEX, encoding='utf-8').read()
html = re.sub(r'/assets/index-[A-Za-z0-9_-]+\.js', f'/assets/{out_name}', html)
html = re.sub(r'content="Noura Lawyers is a leading law firm based in the heart of Dubai, providing legal advice and representation across [^"]+"',
              'content="Noura Lawyers is a leading law firm based in the heart of Dubai, providing legal advice and representation in real estate and property disputes, family and divorce law, debt recovery and criminal defence."', html)
open(INDEX, 'w', encoding='utf-8').write(html)
print('wrote', out_name)
