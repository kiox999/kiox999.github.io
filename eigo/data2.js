/* 医療英語道場 追加の教材データ（data.js より先に読み込む）
   形式は data.js と同じ。lv 4 は「専門」 */
window.EIGO_MORE = {
  W: [
    { lv: 1, cat: '顔と頭', s: `
eyebrow|眉|
eyelid|まぶた|
eyelash|まつげ|
cheek|頬|
chin|あご先|
lip|唇|
gums|歯ぐき|
nostril|鼻の穴|
earlobe|耳たぶ|
temple|こめかみ|
scalp|頭皮|
back of the head|後頭部|
Adam's apple|喉仏|
collarbone|鎖骨|
pupil|瞳孔|` },
    { lv: 1, cat: '胴体と手足', s: `
belly button|へそ|医学用語は umbilicus
buttocks|お尻|
thigh|太もも|
calf|ふくらはぎ|
shin|すね|
heel|かかと|
sole|足の裏|
palm|手のひら|
fingernail|手の爪|
toenail|足の爪|
knuckle|指の関節|
breast|乳房|
spine|背骨|
waist|腰回り（ウエスト）|
flank|わき腹（側腹部）|
pelvis|骨盤|
tailbone|尾骨|
Achilles tendon|アキレス腱|
kneecap|膝のお皿（膝蓋骨）|
forearm|前腕|` },
    { lv: 1, cat: '体の中', s: `
intestine|腸|
colon|大腸|
pancreas|膵臓|
gallbladder|胆嚢|
spleen|脾臓|
uterus|子宮|患者は womb と言うこともある
ovary|卵巣|
prostate|前立腺|
thyroid|甲状腺|
esophagus|食道|
appendix|虫垂|
vein|静脈|
artery|動脈|
nerve|神経|
spinal cord|脊髄|` },
    { lv: 1, cat: 'よくある訴え', s: `
common cold|かぜ|ふつうは a cold
stuffy nose|鼻づまり|
sneezing|くしゃみ|
earache|耳の痛み|
toothache|歯の痛み|
back pain|腰痛・背部痛|
chest pain|胸痛|
muscle ache|筋肉痛|
joint pain|関節痛|
stiff neck|首のこわばり|
hangover|二日酔い|
insect bite|虫刺され|
dog bite|犬にかまれた傷|
sunburn|日焼け|
nosebleed|鼻血|
hiccups|しゃっくり|
motion sickness|乗り物酔い|
blister|水ぶくれ|
scratch|ひっかき傷|
lump|しこり|
bump|こぶ|
pus|膿|
thirsty|のどが渇いた|
sleepy|眠い|
cold sweat|冷や汗|` },
    { lv: 1, cat: '院内の場所と人', s: `
reception|受付|
cashier|会計|
restroom|トイレ|
ward|病棟|
operating room|手術室|
hospital gown|検査着・病衣|
interpreter|通訳|
surgeon|外科医|
pediatrician|小児科医|
specialist|専門医|
family doctor|かかりつけ医|
paramedic|救急隊員|
pharmacist|薬剤師|
bandage|包帯|
ice pack|保冷剤・氷のう|
thermometer|体温計|
bed rest|安静|
medical record|カルテ（診療録）|chart とも言う
receipt|領収書|
health checkup|健康診断|` },
    { lv: 2, cat: '詳しい症状2', s: `
night sweats|寝汗|
hoarseness|声がれ（嗄声）|
epistaxis|鼻出血|患者は nosebleed と言う
photophobia|まぶしさ（羞明）|
neck stiffness|項部硬直|
slurred speech|呂律が回らない|
facial droop|顔のゆがみ|
tremor|ふるえ（振戦）|
memory loss|物忘れ|
hallucination|幻覚|
polyuria|多尿|
nocturia|夜間頻尿|
urinary retention|尿閉|
incontinence|失禁|
vaginal bleeding|性器出血|
rectal bleeding|下血・血便|
weight gain|体重増加|
pallor|顔色が悪い（蒼白）|
cyanosis|チアノーゼ|
orthopnea|起座呼吸|横になると息苦しい
dyspnea|呼吸困難|患者は shortness of breath と言う
anorexia|食欲不振|摂食障害の anorexia nervosa とは別
malaise|全身倦怠感|
fainting|気を失うこと|医学用語は syncope` },
    { lv: 2, cat: 'よくある病気2', s: `
bronchitis|気管支炎|
sinusitis|副鼻腔炎|
otitis media|中耳炎|
tonsillitis|扁桃炎|
conjunctivitis|結膜炎|患者は pink eye と言う
gastritis|胃炎|
peptic ulcer|消化性潰瘍|
hepatitis|肝炎|
cirrhosis|肝硬変|
pancreatitis|膵炎|
cholecystitis|胆嚢炎|
diverticulitis|憩室炎|
bowel obstruction|腸閉塞|
hernia|ヘルニア|
hemorrhoids|痔|
kidney failure|腎不全|
pyelonephritis|腎盂腎炎|
angina|狭心症|
arrhythmia|不整脈|患者は irregular heartbeat と言う
aortic dissection|大動脈解離|
deep vein thrombosis|深部静脈血栓症|DVT と略す
epilepsy|てんかん|
dementia|認知症|
meningitis|髄膜炎|
subarachnoid hemorrhage|くも膜下出血|
gout|痛風|
osteoporosis|骨粗鬆症|
shingles|帯状疱疹|
chickenpox|水痘（水ぼうそう）|
measles|麻疹（はしか）|
tuberculosis|結核|TB と略す
heatstroke|熱中症（重症）|
hypoglycemia|低血糖|` },
    { lv: 2, cat: '検査と処置2', s: `
chest X-ray|胸部レントゲン|
echocardiogram|心エコー|
colonoscopy|大腸内視鏡検査|
blood sugar|血糖|
throat swab|喉のぬぐい液検査|
nasal swab|鼻のぬぐい液検査|
rapid test|迅速検査|
pregnancy test|妊娠検査|
contrast dye|造影剤|
oxygen mask|酸素マスク|
nasal cannula|鼻カニューラ|
nebulizer|ネブライザー（吸入器）|
enema|浣腸|
nasogastric tube|経鼻胃管|NG tube と略す
urinary catheter|尿道カテーテル|
tetanus shot|破傷風の予防接種|
vaccination|予防接種|
suppository|坐薬|
ointment|軟膏|
eye drops|目薬|
capsule|カプセル|
anesthesia|麻酔|` },
    { lv: 3, cat: '診療のことば2', s: `
triage|トリアージ|
emergency department|救急部|ED と略す
observation|経過観察（入院・滞在して）|
workup|精査|
consultation|専門科への相談（コンサルト）|
attending physician|指導医・主治医|
resident|研修医（レジデント）|
on call|当番・オンコール|
handover|申し送り|
progress note|経過記録|
complication|合併症|
recurrence|再発|
remission|寛解|
metastasis|転移|
terminal|末期の|
life expectancy|余命|
advance directive|事前指示書|
autopsy|剖検（病理解剖）|
death certificate|死亡診断書|
isolation|隔離|
contagious|うつる（感染力がある）|
immunocompromised|免疫が低下した|
comorbidity|併存疾患|
adherence|服薬を守ること|
overdose|過量服薬|
withdrawal|離脱症状|` },
    { lv: 3, cat: '略語2', s: `
BP|血圧|blood pressure
HR|心拍数|heart rate
RR|呼吸数|respiratory rate
BMI|体格指数|body mass index
CBC|血算（全血球計算）|complete blood count
CRP|C反応性蛋白|C-reactive protein
CXR|胸部X線|chest X-ray
ICU|集中治療室|intensive care unit
OR|手術室|operating room
IM|筋肉注射|intramuscular
PO|経口|by mouth（ラテン語 per os）
SC|皮下注射|subcutaneous
OTC|市販薬|over the counter
q6h|6時間ごと|every 6 hours
h.s.|就寝前|at bedtime
a.c.|食前|before meals
p.c.|食後|after meals
F/U|経過観察・再診|follow-up
WNL|正常範囲内|within normal limits
HTN|高血圧|hypertension
DM|糖尿病|diabetes mellitus
CHF|うっ血性心不全|congestive heart failure
MI|心筋梗塞|myocardial infarction
CVA|脳血管障害（脳卒中）|cerebrovascular accident
GERD|胃食道逆流症|gastroesophageal reflux disease
COPD|慢性閉塞性肺疾患|chronic obstructive pulmonary disease` },
    { lv: 4, cat: '循環器', s: `
coronary artery|冠動脈|
aorta|大動脈|
heart valve|心臓弁|
heart murmur|心雑音|
pacemaker|ペースメーカー|
defibrillator|除細動器|
cardiac arrest|心停止|
cardiac catheterization|心臓カテーテル検査|
stent|ステント|
hypotension|低血圧|
tachycardia|頻脈|
bradycardia|徐脈|
ventricular fibrillation|心室細動|VF と略す
cardiomyopathy|心筋症|
pericarditis|心膜炎|
endocarditis|心内膜炎|
aneurysm|動脈瘤|
peripheral pulse|末梢の脈|
jugular venous distension|頸静脈怒張|JVD と略す
chest compressions|胸骨圧迫|` },
    { lv: 4, cat: '呼吸器', s: `
trachea|気管|
bronchus|気管支|複数形は bronchi
alveoli|肺胞|
pleura|胸膜|
diaphragm|横隔膜|
pneumothorax|気胸|
pleural effusion|胸水|
pulmonary edema|肺水腫|
crackles|断続性ラ音|
stridor|吸気性喘鳴（ストライダー）|
respiratory failure|呼吸不全|
sputum|痰（喀痰）|
bronchodilator|気管支拡張薬|
inhaled steroid|吸入ステロイド|
spirometry|肺機能検査|
oxygen therapy|酸素療法|
lung cancer|肺がん|
interstitial pneumonia|間質性肺炎|
sleep apnea|睡眠時無呼吸|
intubate|気管挿管する|` },
    { lv: 4, cat: '消化器', s: `
duodenum|十二指腸|
small intestine|小腸|
rectum|直腸|
anus|肛門|
bile duct|胆管|
peritoneum|腹膜|
peritonitis|腹膜炎|
ascites|腹水|
esophageal varices|食道静脈瘤|
upper GI bleeding|上部消化管出血|
ileus|イレウス（腸管麻痺）|
intussusception|腸重積|
Crohn's disease|クローン病|
ulcerative colitis|潰瘍性大腸炎|
colorectal cancer|大腸がん|
stomach cancer|胃がん|
rebound tenderness|反跳痛|
guarding|筋性防御|
bowel sounds|腸蠕動音|
liver function|肝機能|` },
    { lv: 4, cat: '腎・泌尿器', s: `
ureter|尿管|
urethra|尿道|
renal pelvis|腎盂|
hydronephrosis|水腎症|
proteinuria|蛋白尿|
acute kidney injury|急性腎障害|AKI と略す
chronic kidney disease|慢性腎臓病|CKD と略す
electrolytes|電解質|
hyperkalemia|高カリウム血症|
hyponatremia|低ナトリウム血症|
benign prostatic hyperplasia|前立腺肥大症|BPH と略す
testicular torsion|精巣捻転|
urinary stone|尿路結石|
cystitis|膀胱炎|
kidney transplant|腎移植|
diuretic|利尿薬|` },
    { lv: 4, cat: '脳神経', s: `
cerebrum|大脳|
cerebellum|小脳|
brainstem|脳幹|
cerebral infarction|脳梗塞|
cerebral hemorrhage|脳出血|
transient ischemic attack|一過性脳虚血発作|TIA と略す
hemiplegia|片麻痺|
aphasia|失語|
dysarthria|構音障害|
ataxia|運動失調|
consciousness|意識|
coma|昏睡|
status epilepticus|てんかん重積状態|
spinal cord injury|脊髄損傷|
Bell's palsy|顔面神経麻痺（ベル麻痺）|
numbness and tingling|しびれとピリピリ感|
last known well|最終健常確認時刻|脳卒中で必ず聞く
thrombolysis|血栓溶解療法|` },
    { lv: 4, cat: 'こころ', s: `
anxiety|不安|
depression|うつ病|
insomnia disorder|不眠症|
delirium|せん妄|
schizophrenia|統合失調症|
bipolar disorder|双極性障害|
panic attack|パニック発作|
suicidal thoughts|希死念慮|医学用語は suicidal ideation
alcohol dependence|アルコール依存症|
eating disorder|摂食障害|
hyperventilation|過換気|
psychiatrist|精神科医|
counseling|カウンセリング|
stress|ストレス|` },
    { lv: 4, cat: '小児', s: `
newborn|新生児|
infant|乳児|
toddler|幼児（よちよち歩き）|
growth chart|成長曲線|
milestone|発達の目安|
diaper rash|おむつかぶれ|
croup|クループ|
bronchiolitis|細気管支炎|
RSV|RSウイルス|respiratory syncytial virus
hand, foot, and mouth disease|手足口病|
Kawasaki disease|川崎病|
febrile seizure|熱性けいれん|
fontanelle|泉門（大泉門など）|
breastfeeding|母乳育児|
formula|粉ミルク|
fussy|ぐずっている|
pacifier|おしゃぶり|
body weight|体重|小児の薬は体重で量を決める
wet diapers|おしっこで濡れたおむつ|脱水の目安に聞く` },
    { lv: 4, cat: '産婦人科', s: `
pregnancy|妊娠|
due date|出産予定日|
trimester|妊娠期（3か月ごとの区切り）|
morning sickness|つわり|
miscarriage|流産|
ectopic pregnancy|異所性妊娠|
contractions|陣痛（子宮収縮）|
labor|分娩|イギリス英語は labour
cesarean section|帝王切開|C-section とも言う
placenta|胎盤|
menopause|閉経|
contraception|避妊|
ovarian cyst|卵巣嚢腫|
prenatal checkup|妊婦健診|
fetal heartbeat|胎児心拍|` },
    { lv: 4, cat: '整形・外傷', s: `
dislocation|脱臼|
ligament|靭帯|
tendon|腱|
cartilage|軟骨|
whiplash|むち打ち|
contusion|打撲|
laceration|裂創（切り傷）|
abrasion|擦り傷|
puncture wound|刺し傷|
crush injury|挫滅損傷|
compartment syndrome|コンパートメント症候群|
sling|三角巾|
herniated disc|椎間板ヘルニア|
sciatica|坐骨神経痛|
carpal tunnel syndrome|手根管症候群|
frostbite|凍傷|
head injury|頭部外傷|
range of motion|関節可動域|` },
    { lv: 4, cat: '皮膚', s: `
eczema|湿疹|
hives|じんましん|医学用語は urticaria
atopic dermatitis|アトピー性皮膚炎|
acne|にきび|
wart|いぼ|
athlete's foot|水虫|
impetigo|とびひ（伝染性膿痂疹）|
scabies|疥癬|
abscess|膿瘍|
pressure ulcer|褥瘡（床ずれ）|bedsore とも言う
mole|ほくろ|
itchy rash|かゆい発疹|
swollen lymph nodes|リンパ節の腫れ|` },
    { lv: 4, cat: '感染症', s: `
bacteria|細菌|
virus|ウイルス|
fungus|真菌（カビ）|
infection|感染|
inflammation|炎症|
fever of unknown origin|不明熱|
septic shock|敗血症性ショック|
antibiotic resistance|抗菌薬耐性|
hand hygiene|手指衛生|
personal protective equipment|個人防護具|PPE と略す
droplet precautions|飛沫予防策|
airborne|空気感染する|
incubation period|潜伏期間|
culture|培養|
sexually transmitted infection|性感染症|STI と略す
food allergy|食物アレルギー|` },
    { lv: 4, cat: '検査値', s: `
white blood cell count|白血球数|WBC と略す
red blood cell|赤血球|
platelet|血小板|
hemoglobin|ヘモグロビン|
blood type|血液型|
creatinine|クレアチニン|
blood urea nitrogen|尿素窒素|BUN と略す
liver enzymes|肝酵素|
cholesterol|コレステロール|
HbA1c|ヘモグロビンA1c|過去1〜2か月の平均血糖の目安
lactate|乳酸|
troponin|トロポニン|心筋のダメージを示す
D-dimer|Dダイマー|
blood clotting|血液凝固|
normal range|基準値|` },
    { lv: 4, cat: 'くすり', s: `
generic drug|後発医薬品（ジェネリック）|
prescription drug|処方薬|
dosage|用法・用量|
drug interaction|薬の飲み合わせ（相互作用）|
steroid|ステロイド|
insulin|インスリン|
anticoagulant|抗凝固薬|患者は blood thinner と言う
antipyretic|解熱薬|患者は fever reducer と言う
antiemetic|吐き気止め|
laxative|下剤|
antihistamine|抗ヒスタミン薬|
opioid|オピオイド（医療用麻薬）|
sedative|鎮静薬|
inhaler technique|吸入のしかた|
allergic to|〜にアレルギーがある|` }
  ],
  P: [
    { lv: 1, sc: '案内と受付', sp: 'dr', s: `
Please take a seat in the waiting room.|待合室でおかけください。
The restroom is down the hall on the left.|トイレは廊下の先の左側です。
Please change into this gown.|この検査着に着替えてください。
Please step on the scale.|体重計に乗ってください。
How tall are you?|身長はどのくらいですか。
Your name will be called soon.|まもなくお名前をお呼びします。
Please come this way.|こちらへどうぞ。
Could you spell your name for me?|お名前のつづりを教えてもらえますか。
Please pay at the cashier.|会計でお支払いください。` },
    { lv: 1, sc: '患者の訴え2', sp: 'pt', s: `
I need to see a doctor.|医者に診てもらいたいです。
Do you speak English?|英語を話せますか。
My child has a high fever.|子どもが高い熱を出しています。
I think I broke my arm.|腕を骨折したと思います。
I lost my medicine.|薬をなくしてしまいました。
Can I get a receipt for my insurance?|保険用に領収書をもらえますか。
I have a stuffy nose and I keep sneezing.|鼻がつまって、くしゃみが止まりません。
I was bitten by a dog.|犬にかまれました。` },
    { lv: 2, sc: '症状を確認する', sp: 'dr', s: `
Have you had a fever?|熱は出ましたか。
Any nausea or vomiting?|吐き気や嘔吐はありますか。
Any chest pain or shortness of breath?|胸の痛みや息苦しさはありますか。
Have you had any recent injuries?|最近けがをしましたか。
Are your vaccinations up to date?|予防接種はすべて済んでいますか。
Are you allergic to latex?|ラテックス（ゴム）のアレルギーはありますか。
Do you have any pain when you swallow?|飲み込むときに痛みはありますか。
How many times did you vomit?|何回吐きましたか。` },
    { lv: 2, sc: '診察の指示', sp: 'dr', s: `
Please hold still.|動かないでください。
Bend your knee for me.|膝を曲げてください。
Push against my hand.|わたしの手を押してください。
Smile for me.|にっこり笑ってみてください。
Stick out your tongue.|舌を出してください。
Touch your nose with your finger.|指で鼻をさわってください。
Can you feel this?|これ、感じますか。
Walk to the door and back.|ドアまで歩いて、戻ってきてください。
I'm going to take a swab from your nose. It may tickle.|鼻の検査をします。少しくすぐったいかもしれません。
This may sting a little.|少ししみるかもしれません。
Are you afraid of small spaces?|狭いところは苦手ですか。
You may feel warm when the dye goes in.|造影剤が入ると、体が温かく感じることがあります。` },
    { lv: 2, sc: '患者の訴え2', sp: 'pt', s: `
I've been coughing up blood.|血の混じった咳が出ます。
I have a rash on both arms.|両腕に発疹があります。
I was stung by a bee.|ハチに刺されました。
I ate raw oysters last night.|昨晩、生ガキを食べました。
My son swallowed a coin.|息子が硬貨を飲み込みました。
I can't lift my arm.|腕が上がりません。
I feel like I'm going to faint.|気を失いそうです。
I've been really thirsty and peeing a lot.|すごくのどが渇いて、おしっこがたくさん出ます。
It's the worst headache of my life.|人生でいちばんひどい頭痛です。
I've had this pain on and off for three days.|この痛みが3日前から出たり引いたりしています。` },
    { lv: 3, sc: '結果と方針', sp: 'dr', s: `
The good news is that your CT scan is normal.|よい知らせです。CTに異常はありませんでした。
We found a small fracture in your wrist.|手首に小さな骨折が見つかりました。
This is a common condition, and it's very treatable.|よくある病気で、治療で十分よくなります。
We'll start antibiotics through your IV.|点滴から抗菌薬を始めます。
We'd like to keep you overnight for observation.|経過を見るため、一晩泊まっていただきたいです。
Your blood test shows that your kidneys aren't working well.|血液検査で、腎臓の働きが落ちていることがわかりました。
I'm going to ask a specialist to see you.|専門の先生に診てもらうよう頼みます。
You'll need a follow-up appointment in two weeks.|2週間後に再診が必要です。
Rest, ice, and keep your leg raised to reduce the swelling.|腫れを抑えるため、安静にして冷やし、脚を高くしておいてください。
You should be able to go back to work in a few days.|数日で仕事に戻れると思います。` },
    { lv: 3, sc: '薬の飲み方', sp: 'dr', s: `
Avoid alcohol while you're taking this medicine.|この薬を飲んでいる間は、お酒を控えてください。
Take this on an empty stomach.|空腹時に飲んでください。
Don't take more than eight tablets in twenty-four hours.|24時間で8錠より多く飲まないでください。
If you miss a dose, take it as soon as you remember.|飲み忘れたら、気づいたときにすぐ飲んでください。
Apply this ointment twice a day.|この軟膏を1日2回塗ってください。
Use the inhaler only when you have trouble breathing.|息苦しいときだけ、吸入薬を使ってください。
This medicine may upset your stomach.|この薬で胃が荒れることがあります。` },
    { lv: 4, sc: '専門の説明', sp: 'dr', s: `
Your heart rhythm is irregular, so we'll keep you on a monitor.|心臓のリズムが不規則なので、モニターをつけておきます。
There is some air leaking around your lung.|肺のまわりに空気が漏れています。
We'll put a tube in your chest to let the air out.|胸に管を入れて空気を抜きます。
Your baby's weight is a little low, so let's recheck it next week.|赤ちゃんの体重が少し少ないので、来週もう一度測りましょう。
Please bring the baby back if she has fewer wet diapers.|おしっこで濡れたおむつが減ったら、また連れてきてください。
We need to check if you're pregnant before the X-ray.|レントゲンの前に、妊娠していないか確認が必要です。
Your potassium level is high, so we'll repeat the test.|カリウムの値が高いので、もう一度検査します。
Wash your hands well, because this infection spreads easily.|うつりやすい感染症なので、しっかり手を洗ってください。` }
  ]
};
