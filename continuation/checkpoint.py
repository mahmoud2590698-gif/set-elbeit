from pathlib import Path
import json,shutil,sys
n=int(sys.argv[1]);ids=[int(i) for i in sys.argv[2:]];r=Path('/downloads/set-elbeit-handoff');p=r/'project';a=json.loads((p/'implementation-ledger.json').read_text())
for row in a:
 if row['n'] in ids:row['status']='prototype';row['acceptance']='منطق مستقل بحسب الوصف، اختبارات أمثلة وحدود ورفض ومسح وزوال نتيجة على320/390/1280 وفحص بصري. محلي مؤقت دون تكامل خارجي. الحدود موضحة في الشاشة.'
assert sum(v['status']=='prototype' for v in a)==n,(sum(v['status']=='prototype' for v in a),n)
(p/'implementation-ledger.json').write_text(json.dumps(a,ensure_ascii=False,indent=2))
if Path(f'/tmp/test{n}.json').exists():shutil.copy(f'/tmp/test{n}.json',p/'TEST-RESULTS.txt')
