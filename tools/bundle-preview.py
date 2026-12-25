# Builds dist/preview.html: one self-contained page with an in-page stand-in for the server.
import re,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); rd=lambda f:open(os.path.join(R,'public',f),encoding='utf-8').read()
def mod(f):
    s=rd(f); s=re.sub(r'^import .*?;\n','',s,flags=re.M); return s
def wrap(name,f,deps):
    s=mod(f); names=re.findall(r'^export (?:async )?(?:const|function|let) (\w+)',s,re.M); s=re.sub(r'^export \{ load \};\n','',s,flags=re.M)
    if f=='api.js': names.append('load')
    s=re.sub(r'^export ','',s,flags=re.M); return f'const {name} = (() => {{\n{deps}\n{s}\nreturn {{ {", ".join(names)} }};\n}})();\n'
# join the recordings into files of about 1 MB
import json,shutil
D=os.path.join(R,'dist','pack'); shutil.rmtree(D,ignore_errors=True); os.makedirs(D); packs={}; buf=b''; name=None; n=0
A=os.path.join(R,'public','audio')
for l in ('ar','en'):
    order=re.findall(r'"id":"([a-z0-9-]+)","g"',rd('data.js')); rank={k:i for i,k in enumerate(order)}
    fs=sorted(os.listdir(os.path.join(A,l)),key=lambda f:(rank.get(re.sub(r'^(price-(eg|fo)|hours)-','',f[:-4]),-1),f))
    for f in fs+[None]:
        if f is None or name is None or len(buf)>1000000:
            if name: open(os.path.join(R,'dist',name),'wb').write(buf)
            n+=1; name=f'pack/{l}{n}.mp3'; buf=b''
            if f is None: name=None; continue
        b=open(os.path.join(A,l,f),'rb').read(); packs[l+'/'+f[:-4]]=[name,len(buf),len(b)]; buf+=b
js='window.MASAR_PREVIEW = true;\nwindow.MASAR_PACKS = '+json.dumps(packs,separators=(',',':'))+';\n'+wrap('data','data.js','')+wrap('info','info.js','')+wrap('details','details.js','')+wrap('fair','fair.js','')+wrap('audio','audio.js','')+wrap('seasons','seasons.js','')+wrap('access','access.js','')+wrap('food','food.js','')+wrap('arrive','arrive.js','')+wrap('core','core.js','const { PLACES } = data, { INFO } = info, { ramadanHours, seasonOn } = seasons, { ACCESS } = access;')+wrap('stories','stories.js','')+wrap('i18n','i18n.js','const { BASE_UI } = data;')+wrap('art','art.js','')+wrap('prompts','prompts.js','')+wrap('photos','photos.js','')+wrap('map','map.js','')+wrap('stay','stay.js','')+wrap('events','events.js','')+wrap('walks','walks.js','')+wrap('phrases','phrases.js','')+wrap('packs','packs.js','const { byId } = core, { STYLE } = food;')+wrap('api','api.js','const { free, nights } = stay, { check, cairoNow, byId, answer } = core, { STORIES } = stories, { seePrompt, trPrompt } = prompts;')+wrap('features','features.js','const { byId } = core, { media } = photos, { ICON, chev, scene } = art, { GOVS } = data, { FAIR, TAXI, judge } = fair, { LANGS, base } = i18n;')+wrap('trips','trips.js','const { byId, schedule } = core, { GOVS } = data, { ICON, chev, stamp } = art, { nights } = stay, { EVENTS, upcoming, during } = events, { WALKS, metres, arrived, walkLen } = walks, { PHRASES } = phrases, { PACKS, TIERS, LEGS, LEG_SRC, COST_READ, packCost, packDays } = packs, { RATE } = food;')
js+='{\nconst { GOVS, PLACES } = data, { byId, makePlan, replan, dayCost, toHM, check, travel, visitMins, hoursOn, packPlan, unpackPlan, dayDate, NOON } = core, { SEASONS, seasonOn, hotMonth, ramadanHours } = seasons, { ACCESS } = access, { VISA, MONEY, CASH, NETS, SIMS, RULES, TIPS, READ } = arrive, { FOOD, DISHES, budget, RATE, COST_SRC, RIDE_SRC } = food, { STORIES } = stories, { INFO, GOV_INFO, GOV_MORE } = info, { DETAILS } = details, { CLIPS } = audio, { WIKI, media } = photos, { draw } = map, { features: features_ } = features, { trips: trips_ } = trips, { pickText, base, LANGS, VOICE } = i18n, { POSTMARK, stamp, scene, BOAT, ICON, LOGO, GLOBE, cover, chev, mark } = art;\n'+mod('app.js').replace('= features({','= features_({').replace('= trips({','= trips_({')+'\n}'
assert '</script' not in js
h=rd('index.html'); h=re.sub(r'<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n','',h); h=h.replace('<link rel="stylesheet" href="fonts.css">','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rakkas&family=Alexandria:wght@400;500;600;700;800&family=Golos+Text:wght@400;600;800&family=Noto+Sans+SC:wght@400;700&display=swap">'); h=h.replace('<title>مسار</title>','<title>مسار</title>\n<meta name="claude:search" content="Interactive prototype of a tour guide app for Egypt. The home screen is the Nile: scroll from the coast to the south, open a governorate, hear a place\'s story, plan a day, and check a claim that a place is closed.">').replace('<link rel="stylesheet" href="style.css">','<style>'+rd('style.css')+'</style>').replace('<script type="module" src="app.js"></script>','<script>\n'+js+'\n</script>')
os.makedirs(os.path.join(R,'dist'),exist_ok=True); open(os.path.join(R,'dist','preview.html'),'w',encoding='utf-8').write(h); print(len(h)//1024,'KB')
