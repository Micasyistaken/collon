"""Refresh only the reviewed, bounded CC0/Unlicense football records. Offline cache optional."""
import csv, json, pathlib, tempfile, urllib.request
from datetime import date
ROOT=pathlib.Path(__file__).resolve().parents[2]
cache=pathlib.Path(tempfile.gettempdir())/'collon-football-cc0'
cache.mkdir(exist_ok=True)
sources={}
def load(key,repo,rev,path):
    sources[key]=f'https://github.com/{repo}/blob/{rev}/{path}'
    dest=cache/(rev+'-'+path.split('/')[-1])
    if not dest.exists():
        with urllib.request.urlopen(f'https://raw.githubusercontent.com/{repo}/{rev}/{path}',timeout=25) as r:
            dest.write_bytes(r.read())
    return dest.read_text(encoding='utf-8-sig')
def table(key):
    return list(csv.DictReader(load(key,'martj42/international_results','ca84241bb3eed854a1956a2fab442fe4daad40dd',key+'.csv').splitlines()))
matches=table('results')
goals=table('goalscorers')
women=list(csv.DictReader(load('women','martj42/womens-international-results','f5b425a1685704ff849e963d4cef6a44d9c748c6','results.csv').splitlines()))
def key(r):return r['date'],r['home_team'],r['away_team']
penmap={key(r):r['winner'] for r in table('shootouts')}
women_pens={key(r):r['winner'] for r in csv.DictReader(load('womenPens','martj42/womens-international-results','f5b425a1685704ff849e963d4cef6a44d9c748c6','shootouts.csv').splitlines())}
wc={key(r) for r in matches if r['tournament']=='FIFA World Cup' and '1958'<=r['date']<'2023'}
goals=[r for r in goals if key(r) in wc and r['own_goal']=='FALSE']
players={}
for name in 'Miroslav Klose|Ronaldo|Lionel Messi|Kylian Mbappé|Jürgen Klinsmann|Gary Lineker|Gabriel Batistuta|Thomas Müller|Roberto Baggio|Christian Vieri|David Villa|Rudi Völler|Rivaldo|Cristiano Ronaldo|Neymar|Harry Kane|Luis Suárez|Diego Maradona|Lothar Matthäus|Bebeto|Hristo Stoichkov|Dennis Bergkamp|Thierry Henry|Davor Šuker|Diego Forlán|Arjen Robben|Robin van Persie|Asamoah Gyan|Wesley Sneijder|James Rodríguez|Enner Valencia|Ivan Perišić|Roger Milla|Romário|Henrik Larsson|Raúl|Zinedine Zidane|Landon Donovan|Pelé|Gerd Müller|Eusébio|Johan Cruyff|Franz Beckenbauer|Andrés Iniesta|Pauleta|Luka Modrić|Mohamed Salah|Didier Drogba|Son Heung-min|Keisuke Honda|Tim Cahill|Samuel Eto’o|Sadio Mané|Hakan Şükür|Javier Hernández|David Beckham|Wayne Rooney|Kaká|Ronaldinho|Gareth Bale|Robert Lewandowski|Zlatan Ibrahimović|Gonzalo Higuaín|Ángel Di María|Paul Pogba|Antoine Griezmann|Richarlison|Xabi Alonso|Fernando Torres|Hidetoshi Nakata|Sami Al-Jaber|Yaya Touré'.split('|'):
    scoring=[r for r in goals if r['scorer'].replace("'",'’')==name]
    if not scoring:continue
    assert len({r['team'] for r in scoring})==1,name
    r=scoring[-1]
    players[name]=[r['team'],r['date']]
# Audited final fixtures only. Use actual match year, including postponed tournaments.
events={'Copa América':[1993,1995,1997,1999,2001,2004,2007,2011,2015,2016,2019,2021,2024],
'African Cup of Nations':[1998,2000,2002,2004,2006,2008,2010,2012,2013,2015,2017,2019,2022,2024],
'AFC Asian Cup':[1992,1996,2000,2004,2007,2011,2015,2019,2024],
'Gold Cup':[2000,2002,2003,2005,2007,2009,2011,2013,2015,2017,2019,2021,2023,2025],
'Oceania Nations Cup':[2012,2016,2024],
'FIFA World Cup':list(range(1966,2023,4)),
'UEFA Euro':list(range(1992,2017,4))+[2021,2024],
'Women':list(range(1991,2024,4))}
finals=[]
for cup,years in events.items():
    for y in years:
        data=women if cup=='Women' else matches
        r=max((x for x in data if x['date'].startswith(str(y)) and x['tournament']==('FIFA World Cup' if cup=='Women' else cup)),key=key)
        day,a,b=key(r)
        h,g=int(r['home_score']),int(r['away_score'])
        if h==g:
            win=(women_pens if cup=='Women' else penmap)[key(r)]
        else:win=a if h>g else b
        assert win in [a,b]
        finals.append([cup,day,win,b if win==a else a,h==g])
leagues={}
for code,teams in dict(es='Real Madrid CF|FC Barcelona|Club Atlético de Madrid|Valencia CF|Sevilla FC|Villarreal CF|Athletic Club|Real Sociedad de Fútbol|Girona FC',
it='AC Milan|AS Roma|Juventus FC|FC Internazionale Milano|SSC Napoli|SS Lazio|Atalanta BC|ACF Fiorentina',
fr='Paris Saint-Germain FC|Olympique de Marseille|AS Monaco FC|Olympique Lyonnais|Lille OSC|OGC Nice',
de='Bayer 04 Leverkusen|Borussia Dortmund|FC Bayern München|RB Leipzig|VfB Stuttgart|VfL Wolfsburg|Eintracht Frankfurt',
pt='FC Porto|Sport Lisboa e Benfica|Sporting Clube de Portugal|Sporting Clube de Braga',
nl='AFC Ajax|PSV|Feyenoord Rotterdam|AZ').items():
    games=json.loads(load(code,'openfootball/football.json','d2e7f3a19cc33c927bc094a6206e6251475cfa20','2023-24/'+code+'.1.json'))['matches']
    clubs={m['team1'] for m in games}
    assert all(t in clubs for t in teams.split('|'))
    leagues[code]=teams.split('|')
fixture_goals={}
for r in goals:
    if r['date'] not in {d for c,d,*_ in finals if c=='FIFA World Cup'}:continue
    fixture_goals.setdefault(r['date'],[]).append([r['scorer'],int(r['minute'])])
snapshot=dict(at=str(date.today()),sources=sources,players=players,finals=finals,leagues=leagues,goals=fixture_goals)
assert len(players)>=50 and len(finals)>=80
dest=ROOT/'server/duel/football-records.js'
dest.write_bytes(('// Generated by scripts/duel/football.py. International results and OpenFootball: CC0. Women: Unlicense.\nexport default '+json.dumps(snapshot,ensure_ascii=False,indent=1)+';\n').encode())
print(len(players),len(finals),sorted({t for f in finals for t in f[2:4]}|{t for t,d in players.values()}))
