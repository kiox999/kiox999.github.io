/* 医療英語道場 追加の教材データ その5：病名・症状の医学用語・医療でよく使う一般語・略語。data.js より先に読み込む。
   医学教育モデル・コア・カリキュラム水準の用語を、系統とテーマごとに独自に選んで並べたもの */
(function () {
  var M = window.EIGO_MORE = window.EIGO_MORE || { W: [], P: [] };
  M.W = M.W.concat([
    { lv: 4, cat: '病名：循環器', s: `
acute coronary syndrome|急性冠症候群|ACS と略す
unstable angina|不安定狭心症|
aortic aneurysm|大動脈瘤|
aortic stenosis|大動脈弁狭窄症|
aortic regurgitation|大動脈弁閉鎖不全症|
mitral stenosis|僧帽弁狭窄症|
mitral regurgitation|僧帽弁閉鎖不全症|
atrial septal defect|心房中隔欠損症|ASD と略す
ventricular septal defect|心室中隔欠損症|VSD と略す
patent ductus arteriosus|動脈管開存症|
tetralogy of Fallot|ファロー四徴症|
ventricular tachycardia|心室頻拍|
premature contraction|期外収縮|
cardiac tamponade|心タンポナーデ|
myocarditis|心筋炎|
cardiogenic shock|心原性ショック|
valvular heart disease|心臓弁膜症|
ischemic heart disease|虚血性心疾患|
arteriosclerosis|動脈硬化|
orthostatic hypotension|起立性低血圧|
essential hypertension|本態性高血圧|
secondary hypertension|二次性高血圧|
pulmonary edema|肺水腫|
lymphedema|リンパ浮腫|
vasculitis|血管炎|
Raynaud phenomenon|レイノー現象|
intermittent claudication|間欠性跛行|
cardiomegaly|心拡大|
heart murmur|心雑音|
congenital heart disease|先天性心疾患|` },
    { lv: 4, cat: '病名：呼吸器', s: `
bronchial asthma|気管支喘息|
chronic bronchitis|慢性気管支炎|
aspiration pneumonia|誤嚥性肺炎|
interstitial lung disease|間質性肺疾患|
pulmonary fibrosis|肺線維症|
pulmonary embolism|肺塞栓症|
pulmonary tuberculosis|肺結核|
lung abscess|肺膿瘍|
empyema|膿胸|
pleural effusion|胸水|
spontaneous pneumothorax|自然気胸|
lung cancer|肺がん|
mesothelioma|中皮腫|
sarcoidosis|サルコイドーシス|
pneumoconiosis|じん肺|
asbestosis|石綿肺|
sleep apnea syndrome|睡眠時無呼吸症候群|
acute respiratory distress syndrome|急性呼吸窮迫症候群|ARDS と略す
respiratory failure|呼吸不全|
hypercapnia|高二酸化炭素血症|
respiratory acidosis|呼吸性アシドーシス|
whooping cough|百日咳|医学用語は pertussis
laryngitis|喉頭炎|
pharyngitis|咽頭炎|
tonsillitis|扁桃炎|
rhinitis|鼻炎|
hay fever|花粉症|
upper respiratory infection|上気道感染|
mediastinum|縦隔|
bronchoscopy|気管支鏡検査|` },
    { lv: 4, cat: '病名：消化管', s: `
gastroesophageal reflux disease|胃食道逆流症|GERD と略す
esophageal cancer|食道がん|
esophageal varices|食道静脈瘤|
gastric ulcer|胃潰瘍|
duodenal ulcer|十二指腸潰瘍|
gastric cancer|胃がん|
gastroenteritis|胃腸炎|
ulcerative colitis|潰瘍性大腸炎|
Crohn disease|クローン病|
irritable bowel syndrome|過敏性腸症候群|IBS と略す
colorectal cancer|大腸がん|
diverticulitis|憩室炎|
bowel obstruction|腸閉塞|
ischemic colitis|虚血性大腸炎|
inguinal hernia|鼠径ヘルニア|
anal fissure|裂肛（切れ痔）|
anal fistula|痔瘻|
peritonitis|腹膜炎|
acute abdomen|急性腹症|
perforation|穿孔|
gastrointestinal bleeding|消化管出血|
food allergy|食物アレルギー|
malabsorption|吸収不良|
constipation|便秘|
diarrhea|下痢|
bloody stool|血便|
abdominal distention|腹部膨満|
heartburn|胸やけ|
belching|げっぷ|
indigestion|消化不良|` },
    { lv: 4, cat: '病名：肝胆膵', s: `
viral hepatitis|ウイルス性肝炎|
fulminant hepatitis|劇症肝炎|
fatty liver|脂肪肝|
alcoholic liver disease|アルコール性肝障害|
liver cirrhosis|肝硬変|
liver failure|肝不全|
hepatic encephalopathy|肝性脳症|
hepatocellular carcinoma|肝細胞がん|
portal hypertension|門脈圧亢進症|
portal vein|門脈|
gallstone|胆石|
cholecystitis|胆嚢炎|
cholangitis|胆管炎|
bile duct cancer|胆管がん|
obstructive jaundice|閉塞性黄疸|
acute pancreatitis|急性膵炎|
chronic pancreatitis|慢性膵炎|
pancreatic cancer|膵がん|
bilirubin|ビリルビン|
liver function test|肝機能検査|
albumin|アルブミン|
ammonia|アンモニア|
liver biopsy|肝生検|
liver transplantation|肝移植|
biliary tract|胆道|
common bile duct|総胆管|
hepatic artery|肝動脈|
pancreatic duct|膵管|
ascites|腹水|
jaundice|黄疸|` },
    { lv: 4, cat: '病名：腎・泌尿器', s: `
acute kidney injury|急性腎障害|AKI と略す
chronic kidney disease|慢性腎臓病|CKD と略す
glomerulonephritis|糸球体腎炎|
nephrotic syndrome|ネフローゼ症候群|
diabetic nephropathy|糖尿病性腎症|
renal failure|腎不全|
uremia|尿毒症|
hemodialysis|血液透析|
peritoneal dialysis|腹膜透析|
kidney transplantation|腎移植|
polycystic kidney disease|多発性嚢胞腎|
hydronephrosis|水腎症|
urinary tract infection|尿路感染症|UTI と略す
urethritis|尿道炎|
prostatitis|前立腺炎|
benign prostatic hyperplasia|前立腺肥大症|BPH と略す
prostate cancer|前立腺がん|
bladder cancer|膀胱がん|
renal cell carcinoma|腎細胞がん|
urinary incontinence|尿失禁|
overactive bladder|過活動膀胱|
bedwetting|夜尿|医学用語は nocturnal enuresis
testicular torsion|精巣捻転|
erectile dysfunction|勃起障害|
creatinine|クレアチニン|
glomerular filtration rate|糸球体濾過量|GFR と略す
urine output|尿量|
ureter|尿管|
renal artery|腎動脈|
metabolic acidosis|代謝性アシドーシス|` },
    { lv: 4, cat: '病名：内分泌・代謝', s: `
diabetes mellitus|糖尿病|
diabetic ketoacidosis|糖尿病性ケトアシドーシス|DKA と略す
diabetic retinopathy|糖尿病網膜症|
diabetic neuropathy|糖尿病性神経障害|
impaired glucose tolerance|耐糖能異常|
insulin resistance|インスリン抵抗性|
hyperthyroidism|甲状腺機能亢進症|
hypothyroidism|甲状腺機能低下症|
Graves disease|バセドウ病|
Hashimoto thyroiditis|橋本病|
thyroid cancer|甲状腺がん|
Cushing syndrome|クッシング症候群|
Addison disease|アジソン病|
adrenal insufficiency|副腎不全|
pheochromocytoma|褐色細胞腫|
primary aldosteronism|原発性アルドステロン症|
acromegaly|先端巨大症|
diabetes insipidus|尿崩症|
hyperparathyroidism|副甲状腺機能亢進症|
dyslipidemia|脂質異常症|
hyperuricemia|高尿酸血症|
hypercalcemia|高カルシウム血症|
hyponatremia|低ナトリウム血症|
hyperkalemia|高カリウム血症|
hypokalemia|低カリウム血症|
osteomalacia|骨軟化症|
rickets|くる病|
vitamin deficiency|ビタミン欠乏症|
body mass index|体格指数|BMI と略す
glycated hemoglobin|グリコヘモグロビン|HbA1c
` },
    { lv: 4, cat: '病名：血液', s: `
iron deficiency anemia|鉄欠乏性貧血|
aplastic anemia|再生不良性貧血|
hemolytic anemia|溶血性貧血|
pernicious anemia|悪性貧血|
acute leukemia|急性白血病|
chronic myeloid leukemia|慢性骨髄性白血病|
malignant lymphoma|悪性リンパ腫|
multiple myeloma|多発性骨髄腫|
myelodysplastic syndrome|骨髄異形成症候群|
polycythemia|多血症|
agranulocytosis|無顆粒球症|
neutropenia|好中球減少症|
pancytopenia|汎血球減少|
disseminated intravascular coagulation|播種性血管内凝固|DIC と略す
immune thrombocytopenia|免疫性血小板減少症|
deep vein thrombosis|深部静脈血栓症|DVT と略す
blood transfusion|輸血|
bone marrow aspiration|骨髄穿刺|
lymphadenopathy|リンパ節腫脹|
purpura|紫斑|
petechiae|点状出血|
bleeding time|出血時間|
blood coagulation factor|血液凝固因子|
fibrinogen|フィブリノゲン|
ferritin|フェリチン|
reticulocyte|網赤血球|
eosinophil|好酸球|
basophil|好塩基球|
monocyte|単球|
macrophage|マクロファージ|` },
    { lv: 4, cat: '病名：膠原病・アレルギー', s: `
rheumatoid arthritis|関節リウマチ|RA と略す
systemic lupus erythematosus|全身性エリテマトーデス|SLE と略す
systemic sclerosis|全身性強皮症|
dermatomyositis|皮膚筋炎|
Sjögren syndrome|シェーグレン症候群|
Behçet disease|ベーチェット病|
polymyalgia rheumatica|リウマチ性多発筋痛症|
ankylosing spondylitis|強直性脊椎炎|
gout|痛風|
juvenile idiopathic arthritis|若年性特発性関節炎|
antiphospholipid syndrome|抗リン脂質抗体症候群|
autoantibody|自己抗体|
collagen disease|膠原病|
allergic rhinitis|アレルギー性鼻炎|
atopic dermatitis|アトピー性皮膚炎|
contact dermatitis|接触皮膚炎|
drug eruption|薬疹|
anaphylactic shock|アナフィラキシーショック|
hypersensitivity|過敏症|
immunosuppressant|免疫抑制薬|
graft-versus-host disease|移植片対宿主病|GVHD と略す
immune response|免疫応答|
cytokine|サイトカイン|
complement|補体|
immunoglobulin|免疫グロブリン|
histamine|ヒスタミン|
mast cell|肥満細胞|
desensitization|脱感作|
skin test|皮膚テスト|
joint swelling|関節腫脹|` },
    { lv: 4, cat: '病名：感染症', s: `
sepsis|敗血症|
bacteremia|菌血症|
septic shock|敗血症性ショック|
infective endocarditis|感染性心内膜炎|
bacterial meningitis|細菌性髄膜炎|
osteomyelitis|骨髄炎|
cellulitis|蜂窩織炎|
necrotizing fasciitis|壊死性筋膜炎|
tuberculosis|結核|
syphilis|梅毒|
gonorrhea|淋菌感染症|
chlamydia infection|クラミジア感染症|
genital herpes|性器ヘルペス|
acquired immunodeficiency syndrome|後天性免疫不全症候群|AIDS と略す
infectious mononucleosis|伝染性単核球症|
hand, foot and mouth disease|手足口病|
scarlet fever|猩紅熱|
impetigo|伝染性膿痂疹（とびひ）|
candidiasis|カンジダ症|
athlete's foot|水虫（足白癬）|
scabies|疥癬|
tetanus|破傷風|
rabies|狂犬病|
dengue fever|デング熱|
typhoid fever|腸チフス|
dysentery|赤痢|
botulism|ボツリヌス症|
leprosy|ハンセン病|
toxoplasmosis|トキソプラズマ症|
emerging infectious disease|新興感染症|` },
    { lv: 4, cat: '病名：神経', s: `
ischemic stroke|脳梗塞|
subarachnoid hemorrhage|くも膜下出血|
transient ischemic attack|一過性脳虚血発作|TIA と略す
cerebral aneurysm|脳動脈瘤|
arteriovenous malformation|動静脈奇形|
amyotrophic lateral sclerosis|筋萎縮性側索硬化症|ALS と略す
myasthenia gravis|重症筋無力症|
Guillain-Barré syndrome|ギラン・バレー症候群|
muscular dystrophy|筋ジストロフィー|
spinal cord injury|脊髄損傷|
trigeminal neuralgia|三叉神経痛|
Bell's palsy|ベル麻痺|
tension-type headache|緊張型頭痛|
cluster headache|群発頭痛|
status epilepticus|てんかん重積状態|
essential tremor|本態性振戦|
restless legs syndrome|むずむず脚症候群|
cerebral palsy|脳性麻痺|
brain death|脳死|
persistent vegetative state|遷延性意識障害|
hemiplegia|片麻痺|
paraplegia|対麻痺|
quadriplegia|四肢麻痺|
dysarthria|構音障害|
agnosia|失認|
apraxia|失行|
involuntary movement|不随意運動|
gait disturbance|歩行障害|
level of consciousness|意識レベル|
lumbar puncture|腰椎穿刺|` },
    { lv: 4, cat: '病名：精神', s: `
major depressive disorder|うつ病|
bipolar disorder|双極性障害|
panic disorder|パニック症|
obsessive-compulsive disorder|強迫症|OCD と略す
post-traumatic stress disorder|心的外傷後ストレス障害|PTSD と略す
adjustment disorder|適応障害|
anorexia nervosa|神経性やせ症|
bulimia nervosa|神経性過食症|
alcohol dependence|アルコール依存症|
substance abuse|物質乱用|
personality disorder|パーソナリティ障害|
autism spectrum disorder|自閉スペクトラム症|ASD と略す
attention deficit hyperactivity disorder|注意欠如・多動症|ADHD と略す
intellectual disability|知的能力障害|
learning disability|学習障害|
sleep disorder|睡眠障害|
suicidal ideation|希死念慮|
self-harm|自傷|
agoraphobia|広場恐怖症|
phobia|恐怖症|
mania|躁状態|
mood|気分|
affect|感情|
insight|病識|
psychotherapy|精神療法|
cognitive behavioral therapy|認知行動療法|CBT と略す
antipsychotic|抗精神病薬|
antidepressant|抗うつ薬|
anxiolytic|抗不安薬|
hypnotic|睡眠薬|` },
    { lv: 4, cat: '病名：小児', s: `
Kawasaki disease|川崎病|
bronchiolitis|細気管支炎|
respiratory syncytial virus|RSウイルス|RSV と略す
rotavirus|ロタウイルス|
roseola|突発性発疹|
erythema infectiosum|伝染性紅斑（りんご病）|
pyloric stenosis|幽門狭窄症|
Hirschsprung disease|ヒルシュスプルング病|
biliary atresia|胆道閉鎖症|
neonatal jaundice|新生児黄疸|
respiratory distress syndrome|呼吸窮迫症候群|
low birth weight infant|低出生体重児|
preterm infant|早産児|
sudden infant death syndrome|乳幼児突然死症候群|SIDS と略す
child abuse|児童虐待|
neglect|ネグレクト（育児放棄）|
failure to thrive|体重増加不良|
developmental delay|発達の遅れ|
short stature|低身長|
cleft lip|口唇裂|
cleft palate|口蓋裂|
undescended testis|停留精巣|
congenital hip dislocation|先天性股関節脱臼|
phenylketonuria|フェニルケトン尿症|
newborn screening|新生児マススクリーニング|
immunization schedule|予防接種スケジュール|
growth curve|成長曲線|
fontanelle|泉門|
toddler|幼児（よちよち歩きの子）|
school-age child|学童|` },
    { lv: 4, cat: '病名：産婦人科', s: `
ectopic pregnancy|異所性妊娠|
hyperemesis gravidarum|妊娠悪阻|
preeclampsia|妊娠高血圧腎症|
gestational diabetes|妊娠糖尿病|
placenta previa|前置胎盤|
placental abruption|常位胎盤早期剥離|
premature rupture of membranes|前期破水|
threatened abortion|切迫流産|
preterm labor|切迫早産|
postpartum hemorrhage|分娩後出血|
breech presentation|骨盤位（逆子）|
stillbirth|死産|
uterine fibroid|子宮筋腫|
endometriosis|子宮内膜症|
ovarian cyst|卵巣嚢腫|
cervical cancer|子宮頸がん|
endometrial cancer|子宮体がん|
ovarian cancer|卵巣がん|
breast cancer|乳がん|
mastitis|乳腺炎|
amenorrhea|無月経|
dysmenorrhea|月経困難症|
irregular period|月経不順|
abnormal uterine bleeding|不正性器出血|
menopausal symptoms|更年期症状|
contraception|避妊|
in vitro fertilization|体外受精|IVF と略す
prenatal checkup|妊婦健診|
due date|出産予定日|
pelvic examination|内診|` },
    { lv: 4, cat: '病名：整形外科', s: `
osteoarthritis|変形性関節症|
herniated disc|椎間板ヘルニア|
spinal stenosis|脊柱管狭窄症|
scoliosis|側弯症|
spondylolisthesis|脊椎すべり症|
compression fracture|圧迫骨折|
femoral neck fracture|大腿骨頸部骨折|
dislocation|脱臼|
rotator cuff tear|腱板断裂|
frozen shoulder|五十肩（肩関節周囲炎）|
carpal tunnel syndrome|手根管症候群|
tennis elbow|テニス肘|
meniscus tear|半月板損傷|
anterior cruciate ligament|前十字靭帯|ACL と略す
Achilles tendon rupture|アキレス腱断裂|
bunion|外反母趾|
flat foot|扁平足|
bowlegs|O脚|
knock-knees|X脚|
bone tumor|骨腫瘍|
osteosarcoma|骨肉腫|
bursitis|滑液包炎|
low back pain|腰痛|
sciatica|坐骨神経痛|
whiplash|むち打ち|
cast|ギプス|
splint|副子（シーネ）|
traction|牽引|
joint replacement|人工関節置換術|
rehabilitation|リハビリテーション|` },
    { lv: 4, cat: '病名：皮膚・眼・耳鼻', s: `
hives|じんましん|
herpes zoster|帯状疱疹|
herpes simplex|単純ヘルペス|
seborrheic dermatitis|脂漏性皮膚炎|
basal cell carcinoma|基底細胞がん|
squamous cell carcinoma|扁平上皮がん|
keloid|ケロイド|
vitiligo|白斑|
alopecia|脱毛症|
ingrown toenail|陥入爪|
pressure ulcer|褥瘡|
frostbite|凍傷|
conjunctivitis|結膜炎|
keratitis|角膜炎|
uveitis|ぶどう膜炎|
retinal detachment|網膜剥離|
macular degeneration|黄斑変性|
strabismus|斜視|
amblyopia|弱視|
dry eye|ドライアイ|
stye|ものもらい（麦粒腫）|
presbyopia|老視|
otitis externa|外耳炎|
Meniere disease|メニエール病|
sudden deafness|突発性難聴|
nasal polyp|鼻茸|
deviated septum|鼻中隔弯曲|
laryngeal cancer|喉頭がん|
vocal cord|声帯|
swallowing|嚥下|` },
    { lv: 4, cat: '用語：腫瘍', s: `
cancer|がん|
adenocarcinoma|腺がん|
adenoma|腺腫|
benign tumor|良性腫瘍|
malignant tumor|悪性腫瘍|
primary tumor|原発巣|
lymph node metastasis|リンパ節転移|
distant metastasis|遠隔転移|
invasion|浸潤|
staging|病期分類|
early stage|早期|
advanced stage|進行期|
recurrence|再発|
tumor marker|腫瘍マーカー|
carcinogen|発がん物質|
chemotherapy|化学療法|
radiotherapy|放射線治療|
immunotherapy|免疫療法|
targeted therapy|分子標的治療|
hormone therapy|ホルモン療法|
palliative care|緩和ケア|
hospice|ホスピス|
cancer screening|がん検診|
survival rate|生存率|
life expectancy|平均余命|
cachexia|悪液質|
cancer pain|がん性疼痛|
opioid|オピオイド|
second opinion|セカンドオピニオン|
terminal care|終末期医療|` },
    { lv: 4, cat: '用語：救急・外傷・中毒', s: `
cardiopulmonary arrest|心肺停止|
basic life support|一次救命処置|BLS と略す
advanced life support|二次救命処置|
chest compression|胸骨圧迫|
defibrillation|除細動|
airway management|気道確保|
triage|トリアージ|
multiple trauma|多発外傷|
head injury|頭部外傷|
skull fracture|頭蓋骨骨折|
hemothorax|血胸|
flail chest|フレイルチェスト|
hemorrhagic shock|出血性ショック|
crush syndrome|圧挫症候群|
open fracture|開放骨折|
penetrating wound|穿通創|
blunt trauma|鈍的外傷|
heat stroke|熱中症（熱射病）|
hypothermia|低体温症|
drowning|溺水|
choking|窒息|
foreign body|異物|
electric shock|感電|
poisoning|中毒|
carbon monoxide poisoning|一酸化炭素中毒|
acute alcohol intoxication|急性アルコール中毒|
drug overdose|薬物過量摂取|
antidote|解毒薬|
gastric lavage|胃洗浄|
activated charcoal|活性炭|` },
    { lv: 4, cat: '用語：日常語と医学用語', s: `
eructation|げっぷ（おくび）|日常語は belch・burp
halitosis|口臭|日常語は bad breath
epistaxis|鼻出血|日常語は nosebleed
pyrexia|発熱|日常語は fever
emesis|嘔吐|日常語は vomiting
nausea|吐き気（悪心）|
malaise|倦怠感|
lethargy|嗜眠・無気力|
diaphoresis|発汗（多量の汗）|日常語は sweating
pallor|蒼白|
myalgia|筋肉痛|日常語は muscle pain
arthralgia|関節痛|日常語は joint pain
cephalalgia|頭痛|日常語は headache
lumbago|腰痛|
otalgia|耳痛|日常語は earache
rhinorrhea|鼻汁|日常語は runny nose
hiccup|しゃっくり|医学用語は singultus
sneeze|くしゃみ|
yawn|あくび|
snoring|いびき|
thirst|口渇|
chills|悪寒|
hot flash|ほてり|
night sweats|寝汗|
weight loss|体重減少|
weight gain|体重増加|
dizziness|めまい|
lightheadedness|立ちくらみ|
fainting|失神|医学用語は syncope
numbness|しびれ|` },
    { lv: 4, cat: '用語：症状の言い方', s: `
productive cough|湿性咳嗽（痰のからむ咳）|
dry cough|乾性咳嗽（空咳）|
shortness of breath|息切れ|
chest tightness|胸部絞扼感|
radiating pain|放散痛|
referred pain|関連痛|
colicky pain|疝痛|
dull pain|鈍痛|
sharp pain|鋭い痛み|
throbbing pain|拍動性の痛み|
tenderness|圧痛|
rebound tenderness|反跳痛|
guarding|筋性防御|
stiff neck|項部硬直|
blurred vision|かすみ目|
photophobia|羞明|
ringing in the ears|耳鳴り|
difficulty swallowing|嚥下困難|
loss of appetite|食欲不振|
tarry stool|タール便|
frequent urination|頻尿|
painful urination|排尿痛|
swollen legs|下肢のむくみ|
muscle weakness|筋力低下|
loss of consciousness|意識消失|
memory impairment|記憶障害|
fatigue|疲労|
irritability|易刺激性（いらいら）|
itchy|かゆい|
sore|痛い・ひりひりする|` },
    { lv: 4, cat: '用語：医療でよく使う動詞', s: `
administer|投与する|
prescribe|処方する|
diagnose|診断する|
examine|診察する|
treat|治療する|
cure|治す|
heal|治る・癒える|
relieve|和らげる|
alleviate|軽減する|
worsen|悪化する|
improve|改善する|
recover|回復する|
relapse|再発する|
persist|持続する|
subside|おさまる|
develop|発症する・生じる|
suffer from|〜を患う|
complain of|〜を訴える|
present with|〜の症状で受診する|
admit|入院させる|
discharge|退院させる|
refer|紹介する|
monitor|経過をみる（監視する）|
assess|評価する|
evaluate|評価する（精査する）|
confirm|確定する|
rule out|除外する|
suspect|疑う|
indicate|示す・適応となる|
prevent|予防する|` },
    { lv: 4, cat: '用語：医療でよく使う動詞2', s: `
inject|注射する|
infuse|輸液する（点滴する）|
transfuse|輸血する|
intubate|挿管する|
resuscitate|蘇生する|
suture|縫合する|
incise|切開する|
excise|切除する|
remove|摘出する・取り除く|
insert|挿入する|
drain|排液する|
dilate|拡張する|
constrict|収縮する|
obstruct|閉塞する|
rupture|破裂する|
bleed|出血する|
swell|腫れる|
inflame|炎症を起こす|
infect|感染させる|
transmit|伝播する|
spread|広がる|
secrete|分泌する|
absorb|吸収する|
excrete|排泄する|
inhale|吸入する|
exhale|息を吐く|
swallow|飲み込む|
vomit|嘔吐する|
faint|気を失う|
recur|再発する|` },
    { lv: 4, cat: '用語：医療でよく使う形容詞', s: `
mild|軽度の|
moderate|中等度の|
severe|重度の|
critical|重篤な|
stable|安定した|
progressive|進行性の|
transient|一過性の|
persistent|持続性の|
intermittent|間欠的な|
recurrent|反復性の|
sudden|突然の|
gradual|緩徐な|
localized|限局性の|
diffuse|びまん性の|
systemic|全身性の|
focal|局所の|
invasive|侵襲的な・浸潤性の|
noninvasive|非侵襲的な|
contagious|伝染性の|
infectious|感染性の|
fatal|致死的な|
life-threatening|命に関わる|
curable|治癒可能な|
incurable|不治の|
reversible|可逆的な|
irreversible|不可逆的な|
elevated|上昇した|
decreased|低下した|
impaired|障害された|
susceptible|感受性のある（かかりやすい）|` },
    { lv: 4, cat: '用語：略語', s: `
ADL|日常生活動作|activities of daily living
BP|血圧|blood pressure
HR|心拍数|heart rate
RR|呼吸数|respiratory rate
BT|体温|body temperature
SpO2|経皮的酸素飽和度|
WBC|白血球|white blood cell
RBC|赤血球|red blood cell
Hb|ヘモグロビン|hemoglobin
Plt|血小板|platelet
CRP|C反応性蛋白|C-reactive protein
BUN|血中尿素窒素|blood urea nitrogen
AST|アスパラギン酸アミノトランスフェラーゼ|肝酵素のひとつ
LDL|低比重リポ蛋白|いわゆる悪玉コレステロール
ECG|心電図|electrocardiogram
EEG|脳波|electroencephalogram
ICU|集中治療室|intensive care unit
ER|救急外来|emergency room
OR|手術室|operating room
IV|静脈内|intravenous
NPO|絶飲食|ラテン語 nil per os
PRN|必要時|ラテン語 pro re nata
DNAR|蘇生を試みない指示|do not attempt resuscitation
CPR|心肺蘇生|cardiopulmonary resuscitation
AED|自動体外式除細動器|
COPD|慢性閉塞性肺疾患|
MI|心筋梗塞|myocardial infarction
CHF|うっ血性心不全|congestive heart failure
DM|糖尿病|diabetes mellitus
QOL|生活の質|quality of life` },
    { lv: 4, cat: '用語：社会医学と倫理', s: `
informed consent|説明と同意|
autonomy|自己決定（自律）|
beneficence|善行|
advance directive|事前指示|
living will|リビング・ウィル|
advance care planning|アドバンス・ケア・プランニング|ACP と略す
life-prolonging treatment|延命治療|
euthanasia|安楽死|
organ donation|臓器提供|
privacy|プライバシー|
malpractice|医療過誤|
adverse event|有害事象|
incident report|インシデント報告|
patient safety|患者安全|
evidence-based medicine|根拠に基づく医療|EBM と略す
randomized controlled trial|ランダム化比較試験|RCT と略す
cohort study|コホート研究|
case-control study|症例対照研究|
bias|バイアス（偏り）|
health insurance|健康保険|
medical expenses|医療費|
home care|在宅医療|
nursing care|介護・看護|
caregiver|介護者|
aging society|高齢社会|
lifestyle-related disease|生活習慣病|
health checkup|健康診断|
occupational health|産業保健|
infection control|感染対策|
vital statistics|人口動態統計|` },
    { lv: 4, cat: '用語：生理と生化学', s: `
action potential|活動電位|
neurotransmitter|神経伝達物質|
acetylcholine|アセチルコリン|
dopamine|ドパミン|
serotonin|セロトニン|
blood-brain barrier|血液脳関門|
acid-base balance|酸塩基平衡|
osmotic pressure|浸透圧|
body fluid|体液|
intracellular fluid|細胞内液|
extracellular fluid|細胞外液|
blood glucose|血糖|
glycogen|グリコーゲン|
fatty acid|脂肪酸|
urea|尿素|
uric acid|尿酸|
lactic acid|乳酸|
oxygen saturation|酸素飽和度|
partial pressure|分圧|
tidal volume|1回換気量|
vital capacity|肺活量|
stroke volume|1回拍出量|
vascular resistance|血管抵抗|
filtration|濾過|
reabsorption|再吸収|
basal metabolism|基礎代謝|
thermoregulation|体温調節|
circadian rhythm|概日リズム|
negative feedback|負のフィードバック|
apoptosis|アポトーシス|` },
    { lv: 4, cat: '用語：体の部位（医学用語）', s: `
thorax|胸郭・胸部|
abdomen|腹部|
pelvic cavity|骨盤腔|
abdominal cavity|腹腔|
axilla|腋窩|日常語は armpit
groin|鼠径部|
umbilicus|臍|日常語は navel・belly button
buttock|殿部|
perineum|会陰|
upper extremity|上肢|
lower extremity|下肢|
forearm|前腕|
upper arm|上腕|
thigh|大腿|
lower leg|下腿|
sole|足底|
heel|かかと|
index finger|人差し指（示指）|
middle finger|中指|
ring finger|薬指（環指）|
little finger|小指|
big toe|足の親指（母趾）|
nostril|鼻孔|
palate|口蓋|
gum|歯肉|
jugular vein|頸静脈|
carotid artery|頸動脈|
lymphatic vessel|リンパ管|
soft tissue|軟部組織|
trunk|体幹|` },
    { lv: 4, cat: '用語：看護とケア', s: `
bed rest|床上安静|
ambulation|歩行（離床）|
positioning|体位変換|
lateral position|側臥位|
sitting position|座位|
bedpan|差し込み便器|
urinary catheter|尿道カテーテル|
nasogastric tube|経鼻胃管|
tube feeding|経管栄養|
parenteral nutrition|静脈栄養|
oral care|口腔ケア|
wound care|創傷ケア|
dressing|ドレッシング（創の被覆材）|
bandage|包帯|
gauze|ガーゼ|
intake and output|水分出納|
fall prevention|転倒予防|
restraint|身体抑制|
pain scale|痛みの尺度|
nursing record|看護記録|
handover|申し送り|
ward round|回診|
visiting hours|面会時間|
discharge planning|退院支援|
medical social worker|医療ソーシャルワーカー|
occupational therapist|作業療法士|
speech therapist|言語聴覚士|
dietitian|栄養士|
wheelchair|車椅子|
crutches|松葉杖|` }
  ]);
})();
