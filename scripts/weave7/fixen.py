import json
d=json.load(open('cand.json'));f=json.load(open('freq7.json'))
full=set(w.strip() for w in open('dl/package/words.txt'))
en=[]
for w in f['en']:
    if w.endswith(('ing','ed')):continue
    if w.endswith('s') and (w[:-1] in full or (w.endswith('es') and w[:-2] in full) or (w.endswith('ies') and w[:-3]+'y' in full)):continue
    if w.endswith(('er','est')) and (w[:-2] in full or w[:-3] in full) and w not in('another','however','whether','further','number','teacher','brother','officer','manager','captain','weather','chapter','partner','monster','soldier','theater','theatre','printer','speaker','charter','counter','dinner','pointer'):continue
    en.append(w)
d['en']=en[:2500]
json.dump(d,open('cand.json','w'),ensure_ascii=False);print(len(en))
