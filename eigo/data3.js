/* 医療英語道場 追加の教材データ その2（data.js より先に読み込む） */
(function () {
  var M = window.EIGO_MORE = window.EIGO_MORE || { W: [], P: [] };
  M.W = M.W.concat([
    { lv: 1, cat: '痛みとようす', s: `
sharp|鋭い（痛み）|
dull|鈍い（痛み）|
throbbing|ズキズキする|
burning|焼けるような|
stabbing|刺すような|
cramping|差し込むような|
aching|うずくような|
tingling|ピリピリする|
pressure|圧迫感|
tightness|締めつけ感|
constant|ずっと続く|
intermittent|断続的な|患者は on and off と言う
sudden|突然の|
gradual|だんだんの|
mild|軽い|
moderate|中くらいの|
severe|ひどい|
unbearable|耐えられない|
worse|悪くなった|
better|よくなった|
on and off|出たり引いたり|
pale|青白い|
swollen|腫れた|
bruised|あざになった|
itchy|かゆい|
sweaty|汗ばんだ|
stiff|こわばった|
weak|力が入らない|
shaky|ふるえる|
tired|疲れた|
dry|乾いた|
scab|かさぶた|
spots|斑点|` },
    { lv: 1, cat: '動作のことば', s: `
lie down|横になる|
sit up|起き上がる|
roll over|寝返りを打つ|
breathe in|息を吸う|
breathe out|息を吐く|
hold your breath|息を止める|
swallow|飲み込む|
squeeze|握る|
relax|力を抜く|
bend|曲げる|
straighten|伸ばす|
stand up|立ち上がる|
look up|上を見る|
open wide|大きく開ける|
take off|脱ぐ|
put on|着る|
roll up|まくる|
point to|指さす|
press|押す|
wiggle|小さく動かす|
walk|歩く|
lean forward|前かがみになる|` },
    { lv: 1, cat: '家族と生活', s: `
husband|夫|
wife|妻|
son|息子|
daughter|娘|
parents|両親|
relative|親戚|
partner|パートナー|
coworker|同僚|
job|仕事|
smoker|喫煙者|
alcohol|お酒（アルコール）|
exercise|運動|
diet|食事（ふだんの食生活）|体重を減らす食事という意味もある
sleep|睡眠|
address|住所|
phone number|電話番号|
emergency contact|緊急連絡先|
date of birth|生年月日|
age|年齢|
height|身長|
weight|体重|
nationality|国籍|
passport|パスポート|
hotel|ホテル|` },
    { lv: 2, cat: '患者のことば2', s: `
gas|おなら・ガス|医学用語は flatus
burp|げっぷ|医学用語は belching
bowel movement|排便|BM と略す
lightheaded|ふわっとする（立ちくらみ）|
winded|息が上がった|
the shakes|ふるえ|
a bad back|腰痛持ち|
a pulled muscle|筋を痛めた（肉離れ）|
a charley horse|こむら返り|
heart flutter|動悸（胸がバタバタする）|
the flu|インフルエンザ|
a stomach bug|おなかのかぜ（胃腸炎）|
water infection|尿路感染|イギリスの言い方
spotting|少量の出血（不正出血）|
feel off|なんとなく調子が悪い|
run down|疲れがたまった|
throw out my back|ぎっくり腰になる|
pass water|排尿する|ていねいな言い方
bring up phlegm|痰を出す|
blacked out|意識がとんだ|` },
    { lv: 2, cat: 'よくある病気3', s: `
hay fever|花粉症|医学用語は allergic rhinitis
strep throat|溶連菌による咽頭炎|
cold sore|口唇ヘルペス|
canker sore|口内炎|
sty|ものもらい|
pink eye|結膜炎（はやり目）|
bladder infection|膀胱炎|
asthma attack|喘息発作|
norovirus|ノロウイルス|
mumps|おたふくかぜ|
rubella|風疹|
whooping cough|百日咳|医学用語は pertussis
scarlet fever|猩紅熱|
mononucleosis|伝染性単核球症|
dengue fever|デング熱|
malaria|マラリア|
altitude sickness|高山病|
jet lag|時差ぼけ|
traveler's diarrhea|旅行者下痢症|
heat exhaustion|熱疲労（熱中症の中等症）|
carbon monoxide poisoning|一酸化炭素中毒|
food intolerance|食物不耐症|
irritable bowel syndrome|過敏性腸症候群|IBS と略す
anxiety attack|不安発作|` },
    { lv: 2, cat: '問診のことば', s: `
onset|発症|
duration|持続時間|
frequency|頻度|
severity|重症度|
location|部位|
radiation|放散|
trigger|きっかけ|
relieving factor|楽になる要因|
aggravating factor|悪くなる要因|
associated symptoms|随伴症状|
smoking history|喫煙歴|
drinking habits|飲酒習慣|
occupation|職業|
travel history|渡航歴|
sick contacts|周りの病人|
last meal|最後の食事|
last menstrual period|最終月経|LMP と略す
medication history|服薬歴|
surgical history|手術歴|
obstetric history|妊娠・出産歴|
review of systems|系統的レビュー|ROS と略す
social history|生活歴|` },
    { lv: 2, cat: '身体診察のことば', s: `
inspection|視診|
palpation|触診|
percussion|打診|
auscultation|聴診|
tenderness|圧痛|
reflex|反射|
light reflex|対光反射|
breath sounds|呼吸音|
heart sounds|心音|
capillary refill|毛細血管再充満時間|CRT と略す
skin turgor|皮膚の張り（ツルゴール）|
lymph node|リンパ節|
rectal exam|直腸診|
pelvic exam|内診|
neurological exam|神経学的診察|
mental status|精神状態・意識状態|
gait|歩き方（歩行）|
muscle strength|筋力|
sensation|感覚|
coordination|協調運動|` },
    { lv: 2, cat: 'けがと事故', s: `
car accident|交通事故|
bicycle accident|自転車事故|
sports injury|スポーツでのけが|
slip|滑る|
trip|つまずく|
drowning|溺水|
choking|窒息|
foreign body|異物|
smoke inhalation|煙の吸入|
electric shock|感電|
poisoning|中毒|
bee sting|ハチ刺され|
snake bite|ヘビにかまれた傷|
jellyfish sting|クラゲに刺された傷|
fishbone|魚の骨|
splinter|とげ|
broken tooth|折れた歯|
black eye|目のまわりのあざ|
seatbelt|シートベルト|
helmet|ヘルメット|` },
    { lv: 3, cat: '説明のことば', s: `
likely|おそらく|
possible|可能性がある|
unlikely|可能性は低い|
rule out|除外する|
confirm|確かめる（確定する）|
temporary|一時的な|
permanent|ずっと続く（永続的な）|
normal|正常な|
abnormal|異常な|
positive|陽性の|
negative|陰性の|
borderline|境界の（ぎりぎりの）|
elevated|上がっている|
decreased|下がっている|
stable|安定している|
critical|重篤な|
improving|よくなってきている|
worsening|悪くなってきている|
risk|リスク|
benefit|利点|
alternative|ほかの方法|
success rate|成功率|
recovery|回復|
outlook|見通し|` },
    { lv: 3, cat: '手術と処置', s: `
surgery|手術|operation とも言う
procedure|処置|
incision|切開|
scar|傷あと|
drain|ドレーン|
recovery room|回復室|
fasting|絶食|
pre-op|術前の|
post-op|術後の|
laparoscopic surgery|腹腔鏡手術|
open surgery|開腹手術・開放手術|
consent form|同意書|
wound care|傷の手当て|
dressing change|ガーゼ交換|
stitch removal|抜糸|
physical therapy|理学療法|
rehabilitation|リハビリ|
local anesthetic|局所麻酔薬|
sedation level|鎮静の深さ|
blood loss|出血量|` },
    { lv: 3, cat: '入院生活とお金', s: `
hospital room|病室|
nurse call button|ナースコール|
visiting hours|面会時間|
bedpan|差し込み便器|
urinal|尿器|
private room|個室|
shared room|大部屋|
discharge date|退院日|
hospital bill|入院費（請求額）|
invoice|請求書|
deposit|預かり金|
out-of-pocket|自己負担の|
estimate|見積もり|
travel insurance|旅行保険|
insurance claim|保険の請求|
referral letter|紹介状|
medical report|診療情報の書類|
discharge summary|退院サマリー|
fit-to-fly certificate|飛行機に乗れる診断書|
translation app|翻訳アプリ|` },
    { lv: 3, cat: '略語3', s: `
CC|主訴|chief complaint
HPI|現病歴|history of present illness
ROS|系統的レビュー|review of systems
A/P|評価と計画|assessment and plan
SOAP|カルテの書き方（主観・客観・評価・計画）|subjective, objective, assessment, plan
EMS|救急医療サービス（救急隊）|emergency medical services
ETA|到着予定時刻|estimated time of arrival
DOA|来院時心肺停止|dead on arrival
LMP|最終月経|last menstrual period
NSAIDs|非ステロイド性抗炎症薬|nonsteroidal anti-inflammatory drugs
EtOH|アルコール|ethanol
Sx|症状|symptoms
Fx|骨折|fracture
Bx|生検|biopsy
Abx|抗菌薬|antibiotics
BM|排便|bowel movement
GCS|グラスゴー・コーマ・スケール|Glasgow Coma Scale
CPA|心肺停止|cardiopulmonary arrest。英語圏では cardiac arrest がふつう` },
    { lv: 4, cat: '内分泌・代謝', s: `
type 1 diabetes|1型糖尿病|
type 2 diabetes|2型糖尿病|
diabetic ketoacidosis|糖尿病性ケトアシドーシス|DKA と略す
hypothyroidism|甲状腺機能低下症|
hyperthyroidism|甲状腺機能亢進症|
adrenal gland|副腎|
pituitary gland|下垂体|
hormone|ホルモン|
cortisol|コルチゾール|
obesity|肥満|
dyslipidemia|脂質異常症|
metabolic syndrome|メタボリックシンドローム|
glucose meter|血糖測定器|
insulin pump|インスリンポンプ|` },
    { lv: 4, cat: '血液・腫瘍', s: `
leukemia|白血病|
lymphoma|リンパ腫|
iron deficiency anemia|鉄欠乏性貧血|
bleeding tendency|出血しやすさ（出血傾向）|
bone marrow|骨髄|
tumor|腫瘍|
cancer|がん|
chemotherapy|化学療法（抗がん剤治療）|
radiation therapy|放射線治療|
immunotherapy|免疫療法|
tumor marker|腫瘍マーカー|
hair loss|脱毛|
blood clot|血栓|
neutropenia|好中球減少|` },
    { lv: 4, cat: '眼・耳鼻咽喉', s: `
cornea|角膜|
retina|網膜|
glaucoma|緑内障|
cataract|白内障|
eye pain|目の痛み|
vision loss|視力低下|
corneal abrasion|角膜のきず|
eardrum|鼓膜|
hearing loss|難聴|
earwax|耳あか|
vocal cords|声帯|
peritonsillar abscess|扁桃周囲膿瘍|
nasal congestion|鼻づまり（鼻閉）|
allergic rhinitis|アレルギー性鼻炎|
sinus|副鼻腔|
eye pressure|眼圧|` },
    { lv: 4, cat: '救急・蘇生', s: `
airway|気道|
breathing|呼吸|
circulation|循環|
unresponsive|反応がない|
pulseless|脈がない|
AED|自動体外式除細動器|automated external defibrillator
bag-valve mask|バッグバルブマスク|
epinephrine|アドレナリン|イギリスでは adrenaline
shock|ショック|
fluid resuscitation|輸液蘇生|
primary survey|一次評価|
secondary survey|二次評価|
cervical collar|頸椎カラー|
backboard|バックボード|
tourniquet|止血帯（ターニケット）|
massive bleeding|大量出血|
hypothermia|低体温症|
recovery position|回復体位|
code blue|コードブルー（院内急変）|` },
    { lv: 4, cat: 'くすり2', s: `
acetaminophen|アセトアミノフェン|イギリスでは paracetamol
ibuprofen|イブプロフェン|
aspirin|アスピリン|
antacid|制酸薬|
proton pump inhibitor|プロトンポンプ阻害薬|PPI と略す
cough medicine|咳止め|
decongestant|鼻づまりの薬|
sleeping pill|睡眠薬|
birth control pill|経口避妊薬（ピル）|
antidepressant|抗うつ薬|
blood pressure medicine|血圧の薬|医学用語は antihypertensive
statin|スタチン（コレステロールの薬）|
nitroglycerin|ニトログリセリン|
EpiPen|エピペン（アドレナリン自己注射薬）|商品名
vaccine|ワクチン|
antiviral|抗ウイルス薬|
loading dose|初回の多めの量（負荷量）|
tapering|少しずつ減らすこと|` }
  ]);
  M.P = M.P.concat([
    { lv: 1, sc: '動作のお願い', sp: 'dr', s: `
Please lie on your back.|あおむけに寝てください。
Please lie on your stomach.|うつぶせに寝てください。
Please turn onto your left side.|左を下にして横になってください。
Please sit up slowly.|ゆっくり起き上がってください。
Breathe in deeply and hold it.|大きく吸って、止めてください。
Breathe out slowly.|ゆっくり吐いてください。
Cough for me, please.|咳をしてみてください。
Relax your arm.|腕の力を抜いてください。
Look straight ahead.|まっすぐ前を見てください。
Close your eyes.|目を閉じてください。` },
    { lv: 1, sc: '電話と救急車', sp: 'dr', s: `
This is the emergency department. How can I help you?|救急外来です。どうされましたか。
Is the patient breathing?|患者さんは息をしていますか。
What's your address?|住所を教えてください。
Please stay on the line.|電話を切らずにお待ちください。
An ambulance is on the way.|救急車が向かっています。
Please bring all of your medicines with you.|飲んでいる薬をすべて持ってきてください。` },
    { lv: 1, sc: 'ようすを伝える', sp: 'pt', s: `
It started this morning.|今朝から始まりました。
It hurts all the time.|ずっと痛いです。
It's getting worse.|どんどん悪くなっています。
It's a little better now.|今は少しよくなりました。
It hurts when I walk.|歩くと痛いです。
I can't sleep because of the pain.|痛くて眠れません。
I've never had this before.|こんなことは初めてです。
My skin is red and hot.|皮膚が赤くて熱を持っています。
I feel tired all the time.|いつも疲れています。
I've lost my appetite.|食欲がありません。` },
    { lv: 2, sc: '腹痛を聞く', sp: 'dr', s: `
Where exactly is the pain? Show me with one finger.|痛いのは正確にはどこですか。指1本で示してください。
Have you had any diarrhea or constipation?|下痢や便秘はありますか。
When was your last bowel movement?|最後にお通じがあったのはいつですか。
Is there any blood in your stool?|便に血は混じっていますか。
Have you been able to pass gas?|おならは出ていますか。
Does eating make it better or worse?|食べると楽になりますか、悪くなりますか。
Does the pain move to your back?|痛みは背中に響きますか。
Have you had any surgery on your stomach?|お腹の手術を受けたことはありますか。
Is the pain worse when you walk or jump?|歩いたり跳んだりすると、痛みは強くなりますか。
Any pain or burning when you urinate?|おしっこのときに痛みや焼ける感じはありますか。` },
    { lv: 2, sc: '頭痛・めまいを聞く', sp: 'dr', s: `
Is this the worst headache you've ever had?|これまでで最悪の頭痛ですか。
Did it start suddenly, like a thunderclap?|雷に打たれたように、突然始まりましたか。
Do you have any weakness or numbness?|力が入らないところや、しびれはありますか。
Does light bother your eyes?|光がまぶしく感じますか。
Do you feel like the room is spinning?|部屋がぐるぐる回る感じがしますか。
Do you feel like you might faint?|気を失いそうな感じがしますか。
Does it get worse when you move your head?|頭を動かすと悪くなりますか。
Do you usually get headaches?|ふだんから頭痛はありますか。
Do you have a stiff neck?|首が固くなっていませんか。
Have you had any trouble speaking?|話しにくさはありませんか。` },
    { lv: 2, sc: '発熱・かぜを聞く', sp: 'dr', s: `
How high was your fever?|熱は何度まで上がりましたか。
Did you take anything for the fever?|熱に対して何か薬を飲みましたか。
Do you have a sore throat or a runny nose?|喉の痛みや鼻水はありますか。
Is anyone around you sick?|周りに具合の悪い人はいますか。
What color is your phlegm?|痰は何色ですか。
Do you have chills?|寒気はありますか。
Are you able to eat and drink?|食べたり飲んだりできていますか。
Did you get a flu shot this year?|今年、インフルエンザの予防接種を受けましたか。
Have you been around anyone with COVID?|新型コロナの人と接触しましたか。
How long have you had the cough?|咳はいつから続いていますか。` },
    { lv: 2, sc: '胸痛・息切れを聞く', sp: 'dr', s: `
Can you describe the chest pain?|胸の痛みがどんな感じか教えてください。
Does it hurt when I press here?|ここを押すと痛みますか。
Does it get better when you rest?|休むと楽になりますか。
Are you short of breath when you lie flat?|あおむけに寝ると息苦しくなりますか。
Have your legs been swollen?|脚がむくんでいませんか。
Have you been on a long flight recently?|最近、長時間の飛行機に乗りましたか。
Do you have a history of heart disease?|心臓の病気をしたことはありますか。
Are you feeling sweaty or sick to your stomach?|冷や汗や吐き気はありますか。
Can you walk up a flight of stairs without stopping?|休まずに階段を1階分上れますか。` },
    { lv: 2, sc: 'けがを聞く', sp: 'dr', s: `
How did it happen?|どうしてけがをしたのですか。
What were you doing when you got hurt?|けがをしたとき、何をしていましたか。
Can you move your fingers?|指を動かせますか。
Can you put weight on it?|体重をかけられますか。
When was your last tetanus shot?|最後に破傷風の予防接種を受けたのはいつですか。
What did you cut yourself with?|何で切ったのですか。
Were you wearing a seatbelt?|シートベルトはしていましたか。
Is there anywhere else that hurts?|ほかに痛いところはありますか。
How far did you fall?|どのくらいの高さから落ちましたか。` },
    { lv: 2, sc: '子どもの診察', sp: 'dr', s: `
How old is your child?|お子さんは何歳ですか。
How much does she weigh?|娘さんの体重はどのくらいですか。
Is he eating and drinking normally?|息子さんはいつもどおり食べたり飲んだりしていますか。
How many wet diapers has she had today?|今日、おしっこでおむつが濡れたのは何回ですか。
Has she been more sleepy than usual?|いつもより眠そうにしていますか。
Are his vaccinations up to date?|息子さんの予防接種は全部済んでいますか。
Has anyone else at home been sick?|おうちでほかに具合の悪い人はいますか。
Does your child have any allergies?|お子さんにアレルギーはありますか。
Was she born on time?|予定日どおりに生まれましたか。
I'm going to look in his ears. Can you hold him for me?|耳の中を見ます。お子さんを抱っこしていてもらえますか。` },
    { lv: 2, sc: '患者の訴え3', sp: 'pt', s: `
My stomach feels bloated.|お腹が張っています。
I get heartburn after every meal.|毎食後に胸やけがします。
I keep waking up at night to pee.|夜中に何度もトイレに起きます。
My joints are stiff in the morning.|朝、関節がこわばります。
I've been feeling down lately.|最近、気分が落ち込んでいます。
I'm having trouble breathing.|息をするのが苦しいです。
My ankle is swollen and purple.|足首が腫れて紫色になっています。
I have a fishbone stuck in my throat.|喉に魚の骨が刺さっています。
My eyes are red and itchy.|目が赤くてかゆいです。
I have ringing in my ears.|耳鳴りがします。
My period is late.|生理が遅れています。
I think I'm having an allergic reaction.|アレルギー反応が出ていると思います。` },
    { lv: 3, sc: '検査の説明', sp: 'dr', s: `
We need to take some blood to check for infection.|感染がないか調べるため、採血をします。
This test will take about fifteen minutes.|この検査は15分ほどかかります。
You'll need to lie still in the scanner.|機械の中では、じっと横になっていてください。
Please don't eat anything after midnight.|夜12時以降は、何も食べないでください。
The results will be ready tomorrow.|結果は明日出ます。
We'll call you if anything is abnormal.|異常があれば、こちらから電話します。
This test isn't painful.|この検査は痛くありません。
We'll check your blood sugar with a small finger prick.|指先に小さく針を刺して、血糖を測ります。
You may feel some pressure during the procedure.|処置の間、押される感じがすることがあります。
Your test came back positive for the flu.|検査でインフルエンザ陽性でした。` },
    { lv: 3, sc: '手術と入院の説明', sp: 'dr', s: `
You'll need surgery to fix the bone.|骨を治すために手術が必要です。
The operation will take about two hours.|手術は2時間ほどかかります。
You'll be asleep during the surgery.|手術中は眠っています。
You'll have a small scar.|小さな傷あとが残ります。
Visiting hours are from two to eight in the afternoon.|面会時間は午後2時から8時です。
Press this button if you need a nurse.|看護師を呼ぶときは、このボタンを押してください。
Please don't get out of bed by yourself.|ひとりでベッドから降りないでください。
You can go home once you can eat and walk.|食べて歩けるようになったら、帰れます。
We'll take the drain out in a few days.|数日でドレーンを抜きます。
You'll need physical therapy after the surgery.|手術のあとはリハビリが必要です。` },
    { lv: 3, sc: '帰宅の説明2', sp: 'dr', s: `
Drink plenty of fluids and get some rest.|水分をたくさんとって、休んでください。
Don't drive until your doctor says it's okay.|医師の許可が出るまで、運転しないでください。
Keep your arm in the sling.|腕は三角巾でつったままにしてください。
Use the crutches and don't put weight on your foot.|松葉杖を使って、足に体重をかけないでください。
Avoid heavy lifting for two weeks.|2週間は重いものを持たないでください。
Please see an eye doctor tomorrow morning.|明日の朝、眼科を受診してください。
Bring this letter to your doctor at home.|この手紙を、帰国後にかかりつけ医に渡してください。
Return if you have trouble breathing.|息苦しくなったら、また来てください。
Watch for signs of infection, like redness or swelling.|赤みや腫れなど、感染のサインに注意してください。` },
    { lv: 3, sc: 'お金と書類', sp: 'dr', s: `
Your bill will be ready at the cashier.|会計で請求書をお渡しします。
We accept credit cards.|クレジットカードが使えます。
Please keep your receipt for your insurance company.|保険会社のために、領収書を保管しておいてください。
I'll write a letter for your doctor back home.|帰国後の主治医あての手紙を書きます。
Here's a copy of your test results.|検査結果のコピーです。
We'll need a deposit for your hospital stay.|入院には預かり金が必要です。
Do you have your travel insurance documents?|旅行保険の書類はお持ちですか。
I'll prepare a certificate saying you're fit to fly.|飛行機に乗っても大丈夫だという診断書を用意します。` },
    { lv: 3, sc: '患者の質問2', sp: 'pt', s: `
Can I drink alcohol?|お酒を飲んでもいいですか。
Can I exercise?|運動してもいいですか。
Is it contagious?|人にうつりますか。
Will it leave a scar?|傷あとは残りますか。
Do I need to come back?|また来る必要はありますか。
Can I get a copy of my results?|結果のコピーをもらえますか。
How long will it take for the medicine to work?|薬はどのくらいで効きますか。
Can I fly with a cast?|ギプスのまま飛行機に乗れますか。
Is this covered by my insurance?|これは保険でカバーされますか。
Should I stop taking my other medicines?|ほかの薬はやめたほうがいいですか。` },
    { lv: 4, sc: '救急の声かけ', sp: 'dr', s: `
Can you hear me?|聞こえますか。
Open your eyes!|目を開けてください！
Squeeze my hand if you can hear me.|聞こえたら、わたしの手を握ってください。
Don't move your neck.|首を動かさないでください。
We're putting a collar on your neck to protect it.|首を守るためにカラーをつけます。
Call an ambulance and get the AED.|救急車を呼んで、AEDを持ってきて！
I'm going to give you a shot of epinephrine.|アドレナリンの注射をします。
We're going to give you some oxygen.|酸素を吸ってもらいます。
You're in the hospital. You were in an accident.|ここは病院です。事故にあったんですよ。
Stay with me. Keep your eyes open.|しっかりして。目を開けていてください。` },
    { lv: 4, sc: '専門の説明2', sp: 'dr', s: `
Your blood sugar is very high, so we'll start insulin.|血糖がとても高いので、インスリンを始めます。
You have a blood clot in your leg.|脚に血栓ができています。
Your baby's heartbeat is normal.|赤ちゃんの心拍は正常です。
Your eye pressure is high.|眼圧が高くなっています。
We're going to rinse your eye with water.|目を水で洗い流します。
The cancer has not spread.|がんは広がっていません。
Your hemoglobin is low, so you may need a transfusion.|ヘモグロビンが低いので、輸血が必要かもしれません。
Your thyroid levels are abnormal.|甲状腺の値に異常があります。` }
  ]);
})();
