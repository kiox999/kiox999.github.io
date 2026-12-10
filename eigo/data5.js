/* 医療英語道場 追加の教材データ その4：医学用語（解剖・生理・病理・語源）。data.js より先に読み込む */
(function () {
  var M = window.EIGO_MORE = window.EIGO_MORE || { W: [], P: [] };
  M.W = M.W.concat([
    { lv: 4, cat: '用語：方向と位置', s: `
anterior|前方の|
posterior|後方の|
superior|上方の|
inferior|下方の|
medial|内側の|
lateral|外側の|
proximal|近位の|体幹に近い側
distal|遠位の|体幹から遠い側
superficial|浅い・表在の|
deep|深い・深部の|
dorsal|背側の|
ventral|腹側の|
supine|仰向けの|supine position で仰臥位
prone|うつ伏せの|prone position で腹臥位
bilateral|両側の|
unilateral|片側の|
ipsilateral|同側の|
contralateral|反対側の|
midline|正中線|
sagittal plane|矢状面|
coronal plane|冠状面|
transverse plane|横断面|
peripheral|末梢の|
central|中枢の・中心の|
cranial|頭側の|
caudal|尾側の|
palmar|手のひら側の|
plantar|足の裏側の|
longitudinal|縦方向の|
horizontal|水平の|` },
    { lv: 4, cat: '用語：骨の名前', s: `
cranium|頭蓋|
mandible|下顎骨|
maxilla|上顎骨|
clavicle|鎖骨|日常語は collarbone
scapula|肩甲骨|日常語は shoulder blade
humerus|上腕骨|
radius|橈骨|
ulna|尺骨|
carpal bones|手根骨|
metacarpal bones|中手骨|
phalanges|指の骨（指節骨）|単数形は phalanx
rib|肋骨（1本）|
cervical spine|頸椎|
thoracic spine|胸椎|
lumbar spine|腰椎|
sacrum|仙骨|
coccyx|尾骨|
femur|大腿骨|
patella|膝蓋骨|日常語は kneecap
tibia|脛骨|
fibula|腓骨|
tarsal bones|足根骨|
metatarsal bones|中足骨|
calcaneus|踵骨|かかとの骨
periosteum|骨膜|
intervertebral disc|椎間板|
spinal column|脊柱|
skeleton|骨格|
joint capsule|関節包|
synovial fluid|関節液（滑液）|` },
    { lv: 4, cat: '用語：筋肉と動き', s: `
skeletal muscle|骨格筋|
smooth muscle|平滑筋|
cardiac muscle|心筋|
biceps|上腕二頭筋|
triceps|上腕三頭筋|
deltoid|三角筋|
pectoral muscle|胸筋|
abdominal muscles|腹筋|
quadriceps|大腿四頭筋|
hamstrings|ハムストリングス（太もも裏の筋）|
gastrocnemius|腓腹筋|ふくらはぎの筋
gluteal muscles|殿筋|
trapezius|僧帽筋|
fascia|筋膜|
flexion|屈曲|
extension|伸展|
abduction|外転|
adduction|内転|
rotation|回旋|
contraction|収縮|
relaxation|弛緩|
atrophy|萎縮|
spasm|けいれん・れん縮|
stiffness|こわばり|
muscle tone|筋緊張|
posture|姿勢|
range of motion|可動域|
weight bearing|荷重|
strain|筋・腱の損傷（肉離れ）|
tendinitis|腱炎|` },
    { lv: 4, cat: '用語：細胞と組織', s: `
cell|細胞|
nucleus|核|
cell membrane|細胞膜|
cytoplasm|細胞質|
mitochondria|ミトコンドリア|
chromosome|染色体|
gene|遺伝子|
protein|タンパク質|
enzyme|酵素|
hormone|ホルモン|
tissue|組織|
epithelium|上皮|
connective tissue|結合組織|
gland|腺|
mucous membrane|粘膜|
organ|臓器・器官|
metabolism|代謝|
receptor|受容体|
antibody|抗体|
antigen|抗原|
mutation|変異|
cell division|細胞分裂|
stem cell|幹細胞|
lipid|脂質|
glucose|ブドウ糖|
amino acid|アミノ酸|
secretion|分泌|
homeostasis|恒常性|
fluid|液体・体液|
cavity|腔|` },
    { lv: 4, cat: '用語：心臓と血管', s: `
atrium|心房|複数形は atria
ventricle|心室|
vena cava|大静脈|
pulmonary artery|肺動脈|
pulmonary vein|肺静脈|
mitral valve|僧帽弁|
aortic valve|大動脈弁|
tricuspid valve|三尖弁|
septum|中隔|
myocardium|心筋（層）|
pericardium|心膜|
capillary|毛細血管|
systole|収縮期|
diastole|拡張期|
cardiac output|心拍出量|
blood flow|血流|
ischemia|虚血|
infarction|梗塞|
thrombosis|血栓症|
embolism|塞栓症|
atherosclerosis|粥状動脈硬化|
stenosis|狭窄|
regurgitation|逆流|
hypertrophy|肥大|
palpitation|動悸|
angina|狭心痛|
hemorrhage|出血|
shock|ショック|
perfusion|灌流|
varicose veins|静脈瘤|` },
    { lv: 4, cat: '用語：呼吸器', s: `
nasal cavity|鼻腔|
pharynx|咽頭|
larynx|喉頭|
epiglottis|喉頭蓋|
trachea|気管|
bronchus|気管支|複数形は bronchi
bronchiole|細気管支|
lobe|葉（肺葉など）|
pleural cavity|胸腔|
inspiration|吸気|
expiration|呼気|
ventilation|換気|
gas exchange|ガス交換|
oxygen|酸素|
carbon dioxide|二酸化炭素|
hypoxia|低酸素（症）|
hypoxemia|低酸素血症|
cyanosis|チアノーゼ|
dyspnea|呼吸困難|
tachypnea|頻呼吸|
apnea|無呼吸|
sputum|喀痰|
crackles|断続性ラ音|
atelectasis|無気肺|
pulmonary hypertension|肺高血圧症|
aspiration|誤嚥・吸引|
respiration|呼吸|
airway obstruction|気道閉塞|
pleurisy|胸膜炎|
lung capacity|肺活量|` },
    { lv: 4, cat: '用語：消化器', s: `
oral cavity|口腔|
saliva|唾液|
salivary gland|唾液腺|
stomach|胃|
pylorus|幽門|
jejunum|空腸|
ileum|回腸|
cecum|盲腸|
colon|結腸|
sigmoid colon|S状結腸|
bile|胆汁|
pancreatic juice|膵液|
digestion|消化|
absorption|吸収|
peristalsis|蠕動|
defecation|排便|
feces|便|
flatulence|腹部膨満・放屁|
dysphagia|嚥下障害|
hematemesis|吐血|
melena|黒色便（下血）|
hepatomegaly|肝腫大|
splenomegaly|脾腫|
polyp|ポリープ|
hernia|ヘルニア|
gastrectomy|胃切除術|
colostomy|人工肛門造設術|
anorexia|食欲不振|
dyspepsia|消化不良|
gallbladder|胆嚢|` },
    { lv: 4, cat: '用語：腎・泌尿・生殖', s: `
nephron|ネフロン|
glomerulus|糸球体|
urination|排尿|
hematuria|血尿|
proteinuria|蛋白尿|
oliguria|乏尿|
anuria|無尿|
dysuria|排尿痛|
nocturia|夜間頻尿|
kidney stone|腎結石|
testis|精巣|複数形は testes
scrotum|陰嚢|
sperm|精子|
semen|精液|
cervix|子宮頸部|
vagina|腟|
fallopian tube|卵管|
ovum|卵子|
ovulation|排卵|
menstruation|月経|
fertilization|受精|
embryo|胚・胎芽|
fetus|胎児|
amniotic fluid|羊水|
umbilical cord|臍帯|
breast|乳房|
lactation|授乳・乳汁分泌|
infertility|不妊|
gestation|妊娠（期間）|
urethra|尿道|` },
    { lv: 4, cat: '用語：神経', s: `
neuron|神経細胞|
synapse|シナプス|
cerebral cortex|大脳皮質|
frontal lobe|前頭葉|
temporal lobe|側頭葉|
parietal lobe|頭頂葉|
occipital lobe|後頭葉|
thalamus|視床|
hypothalamus|視床下部|
hippocampus|海馬|
meninges|髄膜|
cerebrospinal fluid|脳脊髄液|CSF と略す
cranial nerves|脳神経|
optic nerve|視神経|
vagus nerve|迷走神経|
peripheral nerve|末梢神経|
autonomic nervous system|自律神経系|
sympathetic nerve|交感神経|
parasympathetic nerve|副交感神経|
paralysis|麻痺|
paresthesia|異常感覚|
tremor|振戦|
convulsion|けいれん|
amnesia|健忘|
vertigo|回転性めまい|
syncope|失神|
neuralgia|神経痛|
neuropathy|ニューロパチー（神経障害）|
encephalitis|脳炎|
hydrocephalus|水頭症|` },
    { lv: 4, cat: '用語：神経の病気', s: `
epilepsy|てんかん|
Parkinson's disease|パーキンソン病|
Alzheimer's disease|アルツハイマー病|
multiple sclerosis|多発性硬化症|
brain tumor|脳腫瘍|
cerebral infarction|脳梗塞|
cerebral hemorrhage|脳出血|
subdural hematoma|硬膜下血腫|
epidural hematoma|硬膜外血腫|
spinal cord|脊髄|
brainstem|脳幹|
cerebellum|小脳|
consciousness|意識|
disorientation|見当識障害|
delirium|せん妄|
insomnia|不眠|
hallucination|幻覚|
delusion|妄想|
depression|うつ病・抑うつ|
anxiety disorder|不安症|
schizophrenia|統合失調症|
cognitive function|認知機能|
memory loss|記憶障害|
sensory nerve|感覚神経|
motor nerve|運動神経|
stimulus|刺激|複数形は stimuli
response|反応|
intracranial pressure|頭蓋内圧|
herniation|ヘルニア（脱出）|
sedation|鎮静|` },
    { lv: 4, cat: '用語：内分泌と代謝', s: `
pituitary gland|下垂体|
thyroid gland|甲状腺|
parathyroid gland|副甲状腺|
adrenal gland|副腎|
pancreas|膵臓|
insulin|インスリン|
glucagon|グルカゴン|
cortisol|コルチゾール|
adrenaline|アドレナリン|米国では epinephrine
growth hormone|成長ホルモン|
estrogen|エストロゲン|
testosterone|テストステロン|
hyperglycemia|高血糖|
goiter|甲状腺腫|
metabolic syndrome|メタボリックシンドローム|
sodium|ナトリウム|
potassium|カリウム|
calcium|カルシウム|
acidosis|アシドーシス|
alkalosis|アルカローシス|
cholesterol|コレステロール|
triglyceride|中性脂肪|
vitamin|ビタミン|
deficiency|欠乏|
excess|過剰|
malnutrition|栄養失調|
nutrient|栄養素|
carbohydrate|炭水化物|
fat|脂肪|
body temperature|体温|` },
    { lv: 4, cat: '用語：血液と免疫', s: `
plasma|血漿|
serum|血清|
hemoglobin|ヘモグロビン|
hematocrit|ヘマトクリット|
erythrocyte|赤血球|日常語は red blood cell
leukocyte|白血球|日常語は white blood cell
lymphocyte|リンパ球|
neutrophil|好中球|
coagulation|凝固|
clot|血のかたまり（凝血塊）|
hemostasis|止血|
hemophilia|血友病|
thrombocytopenia|血小板減少症|
leukocytosis|白血球増加|
immunity|免疫|
immune system|免疫系|
immunodeficiency|免疫不全|
autoimmune disease|自己免疫疾患|
allergy|アレルギー|
anaphylaxis|アナフィラキシー|
lymph|リンパ（液）|
spleen|脾臓|
thymus|胸腺|
bone marrow transplant|骨髄移植|
vaccine|ワクチン|
allergen|アレルゲン|
rejection|拒絶反応|
blood donor|献血者・供血者|
hemolysis|溶血|
bleeding tendency|出血傾向|` },
    { lv: 4, cat: '用語：感染と微生物', s: `
bacterium|細菌|複数形は bacteria
virus|ウイルス|
fungus|真菌|複数形は fungi
parasite|寄生虫|
pathogen|病原体|
microorganism|微生物|
transmission|伝播・感染経路|
epidemic|流行|
pandemic|世界的大流行|
sterilization|滅菌|
disinfection|消毒|
antiseptic|消毒薬|
antibiotic|抗菌薬（抗生物質）|
drug resistance|薬剤耐性|
pus|膿|
influenza|インフルエンザ|
common cold|かぜ|
malaria|マラリア|
measles|麻疹（はしか）|
mumps|流行性耳下腺炎（おたふくかぜ）|
rubella|風疹|
chickenpox|水痘（水ぼうそう）|
shingles|帯状疱疹|
pertussis|百日咳|
cholera|コレラ|
carrier|保菌者・キャリア|
host|宿主|
opportunistic infection|日和見感染|
nosocomial infection|院内感染|
isolation|隔離|` },
    { lv: 4, cat: '用語：皮膚', s: `
epidermis|表皮|
dermis|真皮|
subcutaneous tissue|皮下組織|
sweat gland|汗腺|
hair follicle|毛包|
pigment|色素|
lesion|病変|
erythema|紅斑|
blister|水ぶくれ（水疱）|
papule|丘疹|
ulcer|潰瘍|
pruritus|かゆみ（掻痒）|
urticaria|じんましん|日常語は hives
eczema|湿疹|
dermatitis|皮膚炎|
psoriasis|乾癬|
acne|にきび（ざ瘡）|
wart|いぼ|
mole|ほくろ|
melanoma|悪性黒色腫|
burn|やけど（熱傷）|
scar|傷あと（瘢痕）|
laceration|裂創|
abrasion|擦り傷（擦過傷）|
bruise|あざ（打撲傷）|
swelling|腫れ（腫脹）|
redness|赤み（発赤）|
bedsore|床ずれ（褥瘡）|
hair loss|脱毛|
perspiration|発汗|` },
    { lv: 4, cat: '用語：目と耳', s: `
cornea|角膜|
retina|網膜|
lens|水晶体|
iris|虹彩|
pupil|瞳孔|
conjunctiva|結膜|
sclera|強膜|
eyelid|まぶた（眼瞼）|
tear|涙|
cataract|白内障|
glaucoma|緑内障|
myopia|近視|
hyperopia|遠視|
astigmatism|乱視|
visual field|視野|
visual acuity|視力|
double vision|複視|
blindness|失明|
eardrum|鼓膜|
middle ear|中耳|
inner ear|内耳|
cochlea|蝸牛|
ear canal|外耳道|
tinnitus|耳鳴り|
hearing loss|難聴|
otitis media|中耳炎|
earwax|耳あか（耳垢）|
nosebleed|鼻血|医学用語は epistaxis
sinusitis|副鼻腔炎|
hoarseness|声がれ（嗄声）|` },
    { lv: 4, cat: '用語：病気の一般語', s: `
etiology|病因|
pathology|病理（学）|
pathogenesis|発症のしくみ（病態形成）|
symptom|症状|
sign|徴候|
syndrome|症候群|
tumor|腫瘍|
neoplasm|新生物|
carcinoma|がん（上皮性）|
sarcoma|肉腫|
metastasis|転移|
necrosis|壊死|
hyperplasia|過形成|
degeneration|変性|
congenital|先天性の|
hereditary|遺伝性の|
acquired|後天性の|
idiopathic|特発性の|原因不明の
complication|合併症|
relapse|再発|
incidence|発生率|
prevalence|有病率|
mortality|死亡率|
morbidity|罹患率|
risk factor|危険因子|
onset|発症|
asymptomatic|無症状の|
terminal|末期の|
disorder|障害・疾患|
injury|けが（損傷）|` },
    { lv: 4, cat: '用語：薬', s: `
drug|薬|
medication|薬（投薬）|
dose|1回量|
dosage|用量|
overdose|過量投与|
adverse effect|有害作用|
contraindication|禁忌|
indication|適応|
efficacy|有効性|
tolerance|耐性|
dependence|依存|
placebo|プラセボ（偽薬）|
oral administration|経口投与|
intravenous|静脈内の|IV と略す
intramuscular|筋肉内の|
subcutaneous|皮下の|
topical|外用の（局所の）|
capsule|カプセル|
injection|注射|
infusion|点滴（輸液）|
analgesic|鎮痛薬|
antipyretic|解熱薬|
anesthetic|麻酔薬|
sedative|鎮静薬|
antihypertensive|降圧薬|
diuretic|利尿薬|
anticoagulant|抗凝固薬|
steroid|ステロイド|
laxative|下剤|
antiemetic|制吐薬|` },
    { lv: 4, cat: '用語：手術と処置', s: `
surgery|手術・外科|
operation|手術|
incision|切開|
excision|切除|
resection|切除（一部を取る）|
suture|縫合|
anastomosis|吻合|
transplantation|移植|
amputation|切断|
drainage|ドレナージ（排液）|
catheterization|カテーテル挿入|
intubation|挿管|
tracheostomy|気管切開|
endoscopy|内視鏡検査|
laparoscopy|腹腔鏡検査|
laparotomy|開腹術|
thoracotomy|開胸術|
craniotomy|開頭術|
mastectomy|乳房切除術|
hysterectomy|子宮摘出術|
tonsillectomy|扁桃摘出術|
cesarean section|帝王切開|
bypass surgery|バイパス手術|
stent|ステント|
pacemaker|ペースメーカー|
prosthesis|人工物（義肢・人工関節など）|
graft|移植片|
anesthesia|麻酔|
sterile|無菌の|
scalpel|メス|` },
    { lv: 4, cat: '用語：検査と画像', s: `
X-ray|X線・レントゲン|
radiograph|X線写真|
computed tomography|コンピュータ断層撮影|CT と略す
magnetic resonance imaging|磁気共鳴画像|MRI と略す
ultrasound|超音波|
electrocardiogram|心電図|ECG と略す
electroencephalogram|脳波|EEG と略す
biopsy|生検|
urinalysis|尿検査|
culture|培養|
specimen|検体|
sample|サンプル（試料）|
contrast medium|造影剤|
radiation|放射線|
sensitivity|感度|
specificity|特異度|
false positive|偽陽性|
false negative|偽陰性|
screening|スクリーニング（検診）|
finding|所見|
mass|腫瘤|
nodule|結節|
opacity|陰影|
vital signs|バイタルサイン|
blood pressure|血圧|
pulse|脈拍|
auscultation|聴診|
palpation|触診|
percussion|打診|
inspection|視診|` },
    { lv: 4, cat: '語源：接頭辞', s: `
hyper-|過剰・高い|hypertension（高血圧）
hypo-|不足・低い|hypoglycemia（低血糖）
tachy-|速い|tachycardia（頻脈）
brady-|遅い|bradycardia（徐脈）
dys-|困難・異常|dyspnea（呼吸困難）
a-, an-|ない・欠如|anemia（貧血）
poly-|多い|polyuria（多尿）
oligo-|少ない|oliguria（乏尿）
hemi-|半分|hemiplegia（片麻痺）
bi-|2つ|bilateral（両側の）
uni-|1つ|unilateral（片側の）
macro-|大きい|macrophage（マクロファージ）
micro-|小さい|microscope（顕微鏡）
intra-|内部の|intravenous（静脈内の）
inter-|間の|intercostal（肋間の）
extra-|外の|extracellular（細胞外の）
peri-|周囲の|pericardium（心膜）
endo-|内側の|endoscope（内視鏡）
epi-|上の|epidermis（表皮）
sub-|下の|subcutaneous（皮下の）
supra-|上方の|suprapubic（恥骨上の）
trans-|横切って・通して|transfusion（輸血）
pre-|前の|preoperative（術前の）
post-|後の|postoperative（術後の）
anti-|対抗する|antibiotic（抗菌薬）
neo-|新しい|neonate（新生児）
mal-|悪い|malnutrition（栄養失調）
pseudo-|偽の|pseudogout（偽痛風）
hetero-|異なる|heterogeneous（不均一な）
homo-|同じ|homogeneous（均一な）` },
    { lv: 4, cat: '語源：接尾辞', s: `
-itis|炎症|appendicitis（虫垂炎）
-osis|状態・病的な状態|thrombosis（血栓症）
-oma|腫瘍|lymphoma（リンパ腫）
-ectomy|切除|gastrectomy（胃切除術）
-otomy|切開|tracheotomy（気管切開）
-ostomy|造設（開口部を作る）|colostomy（人工肛門造設）
-plasty|形成|angioplasty（血管形成術）
-scopy|鏡で見る検査|colonoscopy（大腸内視鏡検査）
-graphy|記録する方法|angiography（血管造影）
-gram|記録したもの|electrocardiogram（心電図）
-algia|痛み|neuralgia（神経痛）
-pathy|病気|neuropathy（神経障害）
-emia|血液の状態|anemia（貧血）
-uria|尿の状態|hematuria（血尿）
-penia|減少|leukopenia（白血球減少）
-megaly|腫大|hepatomegaly（肝腫大）
-plegia|麻痺|paraplegia（対麻痺）
-rrhea|流出|diarrhea（下痢）
-rrhage|大量の出血|hemorrhage（出血）
-pnea|呼吸|apnea（無呼吸）
-phagia|食べる・飲み込む|dysphagia（嚥下障害）
-phasia|話す|aphasia（失語）
-trophy|栄養・発育|atrophy（萎縮）
-genic|〜を生じる|carcinogenic（発がん性の）
-logy|学問|cardiology（循環器学）
-logist|専門家|neurologist（神経内科医）
-centesis|穿刺|thoracentesis（胸腔穿刺）
-lysis|分解・溶解|hemolysis（溶血）
-stasis|停止・うっ滞|hemostasis（止血）
-sclerosis|硬化|arteriosclerosis（動脈硬化）` },
    { lv: 4, cat: '語源：臓器を表す語根', s: `
cardio-|心臓|cardiology（循環器学）
hepato-|肝臓|hepatitis（肝炎）
nephro-|腎臓|nephritis（腎炎）
gastro-|胃|gastritis（胃炎）
entero-|腸|enteritis（腸炎）
pneumo-|肺・空気|pneumonia（肺炎）
neuro-|神経|neurology（神経学）
encephalo-|脳|encephalitis（脳炎）
myo-|筋肉|myalgia（筋肉痛）
osteo-|骨|osteoporosis（骨粗鬆症）
arthro-|関節|arthritis（関節炎）
dermato-|皮膚|dermatology（皮膚科学）
hemato-|血液|hematology（血液学）
angio-|血管|angiography（血管造影）
cerebro-|大脳|cerebrovascular（脳血管の）
oto-|耳|otitis（耳炎）
rhino-|鼻|rhinitis（鼻炎）
ophthalmo-|眼|ophthalmology（眼科学）
cysto-|膀胱・嚢|cystitis（膀胱炎）
hystero-|子宮|hysterectomy（子宮摘出術）
masto-|乳房|mastectomy（乳房切除術）
thoraco-|胸|thoracotomy（開胸術）
cranio-|頭蓋|craniotomy（開頭術）
chondro-|軟骨|chondroma（軟骨腫）
adeno-|腺|adenoma（腺腫）
lipo-|脂肪|lipoma（脂肪腫）
cyto-|細胞|cytology（細胞診）
onco-|腫瘍|oncology（腫瘍学）
pyo-|膿|pyogenic（化膿性の）
thrombo-|血栓|thrombosis（血栓症）` },
    { lv: 4, cat: '用語：妊娠・出産・小児', s: `
neonate|新生児|
puberty|思春期|
adolescence|青年期|
prenatal|出生前の|
postnatal|出生後の|
premature birth|早産|
abortion|流産・中絶|
labor|分娩（陣痛）|
delivery|分娩・出産|
placenta|胎盤|
congenital anomaly|先天異常|
Down syndrome|ダウン症候群|
vaccination|予防接種|
growth|成長|
development|発達|
birth weight|出生体重|
breast milk|母乳|
weaning|離乳|
diaper rash|おむつかぶれ|
croup|クループ|
febrile seizure|熱性けいれん|
intussusception|腸重積|
dehydration|脱水|
morning sickness|つわり|
contraction|子宮収縮（陣痛）|
episiotomy|会陰切開|
postpartum|産後の|
pediatrician|小児科医|
obstetrician|産科医|
midwife|助産師|` },
    { lv: 4, cat: '用語：診療科と医療者', s: `
internal medicine|内科|
pediatrics|小児科|
obstetrics|産科|
gynecology|婦人科|
orthopedics|整形外科|
dermatology|皮膚科|
ophthalmology|眼科|
otolaryngology|耳鼻咽喉科|ENT とも言う
urology|泌尿器科|
psychiatry|精神科|
neurology|神経内科|
cardiology|循環器内科|
gastroenterology|消化器内科|
radiology|放射線科|
anesthesiology|麻酔科|
emergency medicine|救急科|
geriatrics|老年科|
physician|医師（内科医）|
surgeon|外科医|
physical therapist|理学療法士|
paramedic|救急救命士|
public health|公衆衛生|
epidemiology|疫学|
prevention|予防|
primary care|プライマリ・ケア|
intensive care|集中治療|
medical record|診療録（カルテ）|
confidentiality|守秘義務|
ethics|倫理|
clinical trial|臨床試験（治験）|` }
  ]);
})();
