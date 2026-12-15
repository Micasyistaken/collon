import sys,json
from wordfreq import top_n_list, zipf_frequency
out={}
en=set(w.strip() for w in open('dl/package/words.txt') if len(w.strip())==7 and w.strip().isalpha() and w.strip().islower())
out['en']=[w for w in top_n_list('en',60000) if w in en]
tr=[w for w in top_n_list('tr',80000) if len(w)==7 and all(c in 'abcçdefgğhıijklmnoöprsştuüvyz' for c in w)]
out['tr']=tr
json.dump(out,open('freq7.json','w'),ensure_ascii=False)
print(len(out['en']),len(out['tr']));print(out['en'][:40]);print(out['tr'][:80])
