/* 医療英語道場 追加の教材データ その6：薬の種類・病理・研究のことば・解剖のつづき など。data.js より先に読み込む */
(function () {
  var M = window.EIGO_MORE = window.EIGO_MORE || { W: [], P: [] };
  M.W = M.W.concat([
    { lv: 3, cat: '用語：薬の種類', s: `
beta blocker|β遮断薬|
calcium channel blocker|カルシウム拮抗薬|
ACE inhibitor|ACE阻害薬|
statin|スタチン|
nitroglycerin|ニトログリセリン|
antiplatelet drug|抗血小板薬|
thrombolytic|血栓溶解薬|
vasopressor|昇圧薬|
antiarrhythmic|抗不整脈薬|
proton pump inhibitor|プロトンポンプ阻害薬|PPI と略す
antacid|制酸薬|
antidiarrheal|止痢薬（下痢止め）|
antihistamine|抗ヒスタミン薬|
cough suppressant|鎮咳薬（咳止め）|医学用語は antitussive
expectorant|去痰薬|
inhaled corticosteroid|吸入ステロイド|
oral hypoglycemic agent|経口血糖降下薬|
antiepileptic drug|抗てんかん薬|
muscle relaxant|筋弛緩薬|
local anesthetic|局所麻酔薬|
nonsteroidal anti-inflammatory drug|非ステロイド性抗炎症薬|NSAID と略す
acetaminophen|アセトアミノフェン|
morphine|モルヒネ|
penicillin|ペニシリン|
antifungal|抗真菌薬|
anticancer drug|抗がん薬|
contraceptive pill|経口避妊薬|
eye drops|点眼薬|
patch|貼付薬|
over-the-counter drug|市販薬|OTC と略す` },
    { lv: 3, cat: '用語：薬の使い方', s: `
prescription|処方（箋）|
generic drug|後発医薬品|
active ingredient|有効成分|
drug interaction|薬物相互作用|
half-life|半減期|
blood concentration|血中濃度|
bioavailability|生体利用率|
loading dose|負荷量|
maintenance dose|維持量|
lethal dose|致死量|
single dose|1回量（単回投与）|
taper|漸減する|
discontinue|中止する|
adherence|服薬遵守（アドヒアランス）|
missed dose|飲み忘れ|
before meals|食前|
after meals|食後|
at bedtime|就寝前|
as needed|必要時（頓用）|
twice a day|1日2回|
every eight hours|8時間ごと|
on an empty stomach|空腹時に|
drowsiness|眠気|
allergic reaction|アレルギー反応|
drug rash|薬疹|
liver damage|肝障害|
kidney damage|腎障害|
addiction|依存（嗜癖）|
withdrawal symptoms|離脱症状|
pregnancy category|妊娠中の安全性区分|` },
    { lv: 4, cat: '用語：微生物の名前', s: `
Staphylococcus aureus|黄色ブドウ球菌|
Streptococcus pneumoniae|肺炎球菌|
Escherichia coli|大腸菌|
Helicobacter pylori|ヘリコバクター・ピロリ|
Mycobacterium tuberculosis|結核菌|
Salmonella|サルモネラ|
Campylobacter|カンピロバクター|
Pseudomonas aeruginosa|緑膿菌|
Clostridioides difficile|クロストリディオイデス・ディフィシル|
Legionella|レジオネラ|
Mycoplasma|マイコプラズマ|
Chlamydia|クラミジア|
Candida|カンジダ|
Aspergillus|アスペルギルス|
norovirus|ノロウイルス|
adenovirus|アデノウイルス|
herpesvirus|ヘルペスウイルス|
hepatitis B virus|B型肝炎ウイルス|
human papillomavirus|ヒトパピローマウイルス|HPV と略す
human immunodeficiency virus|ヒト免疫不全ウイルス|HIV と略す
coronavirus|コロナウイルス|
gram-positive|グラム陽性の|
gram-negative|グラム陰性の|
acid-fast bacillus|抗酸菌|
normal flora|常在菌叢|
spore|芽胞|
toxin|毒素|
virulence|病原性の強さ（毒力）|
tick|マダニ|
mosquito-borne|蚊が媒介する|` },
    { lv: 3, cat: '用語：病理と組織', s: `
edema|浮腫|
exudate|滲出液|
transudate|漏出液|
granuloma|肉芽腫|
fibrosis|線維化|
calcification|石灰化|
cyst|嚢胞|
abscess|膿瘍|
gangrene|壊疽|
infarct|梗塞巣|
thrombus|血栓|
embolus|塞栓|
hematoma|血腫|
congestion|うっ血|
hyperemia|充血|
erosion|びらん|
fistula|瘻孔|
adhesion|癒着|
stricture|狭窄（管が細くなる）|
dilation|拡張|
obstruction|閉塞|
dysplasia|異形成|
metaplasia|化生|
atypia|異型|
differentiation|分化|
proliferation|増殖|
regeneration|再生|
wound healing|創傷治癒|
scar tissue|瘢痕組織|
autopsy|剖検（病理解剖）|` },
    { lv: 3, cat: '用語：検査値と検体', s: `
complete blood count|全血球計算（血算）|CBC と略す
white blood cell count|白血球数|
platelet count|血小板数|
blood chemistry|血液生化学検査|
blood gas analysis|血液ガス分析|
arterial blood|動脈血|
venous blood|静脈血|
erythrocyte sedimentation rate|赤血球沈降速度（赤沈）|
prothrombin time|プロトロンビン時間|
liver enzyme|肝酵素|
total protein|総蛋白|
electrolytes|電解質|
blood sugar level|血糖値|
occult blood|潜血|
urine sediment|尿沈渣|
stool sample|便検体|
throat swab|咽頭ぬぐい液|
blood culture|血液培養|
gram stain|グラム染色|
drug susceptibility test|薬剤感受性試験|
rapid antigen test|迅速抗原検査|
tumor biopsy|腫瘍生検|
cytology|細胞診|
histology|組織学（組織診）|
reference range|基準範囲|
cutoff value|カットオフ値|
positive|陽性|
negative|陰性|
borderline|境界域|
follow-up test|再検査（経過の検査）|` },
    { lv: 3, cat: '用語：研究と統計のことば', s: `
hypothesis|仮説|
evidence|根拠（エビデンス）|
outcome|転帰・結果|
baseline|ベースライン（開始時の値）|
control group|対照群|
placebo-controlled|プラセボ対照の|
double-blind|二重盲検の|
randomization|無作為化|
sample size|サンプルサイズ|
statistically significant|統計学的に有意な|
correlation|相関|
causation|因果関係|
confounding factor|交絡因子|
odds ratio|オッズ比|
relative risk|相対リスク|
confidence interval|信頼区間|
mean|平均値|
median|中央値|
standard deviation|標準偏差|
accuracy|正確さ（精度）|
reliability|信頼性|
validity|妥当性|
case report|症例報告|
systematic review|系統的レビュー|
meta-analysis|メタアナリシス|
clinical guideline|診療ガイドライン|
informed decision|納得したうえでの決定|
conflict of interest|利益相反|
peer review|査読|
abstract|抄録|` },
    { lv: 4, cat: '用語：動脈・静脈・神経の名前', s: `
aortic arch|大動脈弓|
coronary artery|冠動脈|
subclavian artery|鎖骨下動脈|
brachial artery|上腕動脈|
radial artery|橈骨動脈|
femoral artery|大腿動脈|
popliteal artery|膝窩動脈|
superior vena cava|上大静脈|
inferior vena cava|下大静脈|
femoral vein|大腿静脈|
saphenous vein|伏在静脈|
cerebral artery|大脳動脈|
vertebral artery|椎骨動脈|
mesenteric artery|腸間膜動脈|
thoracic duct|胸管|
trigeminal nerve|三叉神経|
auditory nerve|聴神経|
phrenic nerve|横隔神経|
median nerve|正中神経|
ulnar nerve|尺骨神経|
radial nerve|橈骨神経|
sciatic nerve|坐骨神経|
femoral nerve|大腿神経|
brachial plexus|腕神経叢|
spinal nerve|脊髄神経|
nerve root|神経根|
ganglion|神経節|
myelin sheath|髄鞘|
axon|軸索|
gray matter|灰白質|` },
    { lv: 3, cat: '用語：発生と遺伝', s: `
heredity|遺伝|
genome|ゲノム|
genotype|遺伝子型|
phenotype|表現型|
dominant|優性（顕性）の|
recessive|劣性（潜性）の|
autosome|常染色体|
sex chromosome|性染色体|
carrier state|保因者の状態|
genetic testing|遺伝学的検査|
genetic counseling|遺伝カウンセリング|
chromosomal abnormality|染色体異常|
trisomy|トリソミー|
malformation|奇形（形成異常）|
birth defect|先天異常|
germ cell|生殖細胞|
zygote|受精卵（接合子）|
implantation|着床|
organogenesis|器官形成|
teratogen|催奇形因子|
gene expression|遺伝子発現|
transcription|転写|
translation|翻訳|
gene therapy|遺伝子治療|
familial|家族性の|
sporadic|散発性の|
pedigree|家系図|
consanguinity|血族関係（近親婚）|
twins|双子|
prenatal diagnosis|出生前診断|` },
    { lv: 3, cat: '用語：身体所見', s: `
general appearance|全身状態|
clubbing|ばち指|
pitting edema|圧痕性浮腫|
jugular venous distention|頸静脈怒張|
bruit|血管雑音|
wheezing|喘鳴|
stridor|吸気性喘鳴（ストライダー）|
rales|ラ音|
bowel sounds|腸蠕動音|
hepatosplenomegaly|肝脾腫|
abdominal mass|腹部腫瘤|
costovertebral angle tenderness|肋骨脊柱角叩打痛|
nuchal rigidity|項部硬直|
pupillary reflex|瞳孔反射|
deep tendon reflex|深部腱反射|
Babinski sign|バビンスキー徴候|
muscle strength|筋力|
sensory loss|感覚低下|
skin turgor|皮膚のツルゴール|
capillary refill time|毛細血管再充満時間|
dehydrated|脱水の|
febrile|発熱している|
afebrile|熱のない|
alert|意識清明な|
drowsy|傾眠の|
unresponsive|反応のない|
pale|蒼白な|
icteric|黄疸のある|
cyanotic|チアノーゼのある|
malnourished|低栄養の|` },
    { lv: 2, cat: '用語：器具と手技', s: `
stethoscope|聴診器|
blood pressure cuff|血圧計のカフ|
thermometer|体温計|
tongue depressor|舌圧子|
otoscope|耳鏡|
ophthalmoscope|眼底鏡|
syringe|注射器|
needle|針|
intravenous line|静脈ライン|
central venous catheter|中心静脈カテーテル|
endotracheal tube|気管チューブ|
ventilator|人工呼吸器|
oxygen mask|酸素マスク|
nasal cannula|鼻カニューラ|
suction|吸引|
chest tube|胸腔ドレーン|
defibrillator|除細動器|
monitor|モニター|
infusion pump|輸液ポンプ|
tourniquet|止血帯（駆血帯）|
surgical gown|手術用ガウン|
gloves|手袋|
disinfectant|消毒薬|
venipuncture|静脈穿刺|
arterial puncture|動脈穿刺|
thoracentesis|胸腔穿刺|
paracentesis|腹腔穿刺|
cardioversion|電気的除細動（カルディオバージョン）|
nebulizer|ネブライザー|
stretcher|ストレッチャー|` },
    { lv: 3, cat: '用語：高齢者とリハビリ', s: `
elderly|高齢者|
aging|加齢|
frailty|フレイル（虚弱）|
sarcopenia|サルコペニア|
fall|転倒|
bedridden|寝たきりの|
disuse syndrome|廃用症候群|
pressure injury|褥瘡|
dysphagia rehabilitation|嚥下リハビリテーション|
aspiration risk|誤嚥のリスク|
cognitive impairment|認知機能障害|
wandering|徘徊|
polypharmacy|多剤併用|
long-term care|長期ケア（介護）|
nursing home|介護施設|
day care service|デイサービス|
home visit|訪問診療|
care manager|ケアマネジャー|
assistive device|補助具|
walker|歩行器|
cane|杖|
prosthetic limb|義肢|
orthosis|装具|
activities of daily living|日常生活動作|
independence|自立|
physical therapy|理学療法|
occupational therapy|作業療法|
speech therapy|言語療法|
end-of-life care|終末期ケア|
bereavement|死別|` },
    { lv: 2, cat: '用語：栄養と生活習慣', s: `
nutrition|栄養|
diet|食事（療法）|
calorie intake|カロリー摂取量|
dietary fiber|食物繊維|
salt intake|塩分摂取|
fluid intake|水分摂取|
overweight|過体重|
underweight|低体重|
appetite|食欲|
fasting|絶食|
dehydration risk|脱水のリスク|
physical activity|身体活動|
sedentary lifestyle|座りがちな生活|
smoking cessation|禁煙|
secondhand smoke|受動喫煙|
alcohol consumption|飲酒量|
sleep deprivation|睡眠不足|
stress|ストレス|
obesity-related|肥満に関連した|
weight control|体重管理|
blood pressure control|血圧管理|
self-care|セルフケア|
health literacy|ヘルスリテラシー|
preventive medicine|予防医学|
vaccination record|予防接種記録|
risk reduction|リスクの低減|
screening test|スクリーニング検査|
early detection|早期発見|
lifestyle modification|生活習慣の改善|
supplement|サプリメント|` }
  ]);
})();
