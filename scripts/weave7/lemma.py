import json,zeyrek,logging
logging.disable(logging.CRITICAL)
d=json.load(open('freq7.json'))
a=zeyrek.MorphAnalyzer()
tr=[]
for w in d['tr'][:9000]:
    try: res=a.analyze(w)[0]
    except Exception: continue
    ok=any(r.lemma==w and r.pos in('Noun','Adj','Adv') and r.morphemes in (['Noun','A3sg'],['Adj'],['Adv']) for r in res)
    prop=any('Prop' in (r.pos or '') for r in res)
    if ok and not prop: tr.append(w)
enset=set(d['en'])
en=[]
for w in d['en']:
    if w.endswith(('ing','ed')) : continue
    if w.endswith('s') and (w[:-1] in enset or w[:-2] in enset or len(w)>3 and w.endswith('ies')): continue
    if w.endswith('ly') and not w in ('already',): pass
    en.append(w)
json.dump({'en':en[:3000],'tr':tr[:3000]},open('cand.json','w'),ensure_ascii=False)
print(len(en),len(tr)); print(' '.join(tr[:300])); print(' '.join(tr[1500:1700])); print(' '.join(en[:150]))
