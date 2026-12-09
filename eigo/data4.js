/* 医療英語道場 追加の教材データ その3（data.js より先に読み込む） */
(function () {
  var M = window.EIGO_MORE = window.EIGO_MORE || { W: [], P: [] };
  M.W = M.W.concat([
    { lv: 2, cat: '体の部位（くわしく）', s: `
upper abdomen|上腹部|
lower abdomen|下腹部|
pit of the stomach|みぞおち|医学用語は epigastrium
right lower quadrant|右下腹部|RLQ と略す
sternum|胸骨|
rib cage|胸郭|
shoulder blade|肩甲骨|
hip joint|股関節|
ankle bone|くるぶし|
tonsils|扁桃|
uvula|口蓋垂|
skull|頭蓋骨|
vertebra|椎骨|複数形は vertebrae
blood vessel|血管|
inner thigh|内もも|
back of the knee|膝の裏|
abdominal wall|腹壁|
nail bed|爪床|
eyeball|眼球|
windpipe|気管|医学用語は trachea` },
    { lv: 2, cat: '検査いろいろ', s: `
pulse oximeter|パルスオキシメーター|
oxygen level|酸素の値|
test results|検査結果|
fasting blood sugar|空腹時血糖|
urine culture|尿培養|
sputum culture|喀痰培養|
stool culture|便培養|
bone density test|骨密度検査|
allergy test|アレルギー検査|
hearing test|聴力検査|
eye exam|目の検査|
Pap smear|子宮頸がん検診|
mammogram|マンモグラフィ|
CT with contrast|造影CT|
swallow study|嚥下検査|
stress test|運動負荷試験|
Holter monitor|ホルター心電図|
gastroscopy|胃カメラ（上部消化管内視鏡）|
blood draw|採血|
finger prick|指先の採血|` },
    { lv: 3, cat: '寄りそうことば', s: `
concern|心配ごと|
reassure|安心させる|
explain|説明する|
understand|理解する|
decision|決めること（決断）|
prefer|〜のほうを望む|
comfortable|楽な|
privacy|プライバシー|
chaperone|立ち会いの人|診察に同席するスタッフ
dignity|尊厳|
cultural background|文化的な背景|
religious beliefs|宗教上の考え|
dietary restriction|食事の制限|
halal|ハラール|イスラム教で許された食べ物
vegetarian|菜食主義者|
family meeting|家族との話し合い|
goals of care|治療の目標|
quality of life|生活の質|QOL と略す
second opinion|セカンドオピニオン|` },
    { lv: 3, cat: '医療のしくみ', s: `
health insurance|健康保険|
national health insurance|国民健康保険|
copayment|自己負担額|
clinic|診療所（クリニック）|
general hospital|総合病院|
university hospital|大学病院|
primary care|プライマリ・ケア|
outpatient clinic|外来|
walk-in|予約なしの受診|
after-hours|時間外の|
holiday clinic|休日診療所|
interpreter service|通訳サービス|
medicine notebook|お薬手帳|日本独自のしくみなので説明が必要
emergency number|緊急通報の番号|日本の救急は119
medical tourism|医療ツーリズム|
pharmacy hours|薬局の営業時間|` },
    { lv: 4, cat: '循環器2', s: `
atrial flutter|心房粗動|
supraventricular tachycardia|発作性上室頻拍|SVT と略す
heart block|房室ブロック|
QT prolongation|QT延長|
ST elevation|ST上昇|
ejection fraction|駆出率|EF と略す
BNP|脳性ナトリウム利尿ペプチド|心不全の指標
hypertensive emergency|高血圧緊急症|
peripheral artery disease|末梢動脈疾患|PAD と略す
varicose veins|下肢静脈瘤|
heart attack|心臓発作（心筋梗塞）|患者が使う言い方` },
    { lv: 4, cat: '呼吸器2', s: `
bronchiectasis|気管支拡張症|
pulmonary fibrosis|肺線維症|
emphysema|肺気腫|
hemothorax|血胸|
tension pneumothorax|緊張性気胸|
aspiration pneumonia|誤嚥性肺炎|
chest tube|胸腔ドレーン|
peak flow|ピークフロー|
high-flow nasal cannula|高流量鼻カニューラ|HFNC と略す
noninvasive ventilation|非侵襲的換気|NPPV・NIV と略す
coughing fit|咳き込み発作|` },
    { lv: 4, cat: '消化器2', s: `
appendectomy|虫垂切除術|
cholecystectomy|胆嚢摘出術|
fatty liver|脂肪肝|
hepatitis B|B型肝炎|
hepatitis C|C型肝炎|
celiac disease|セリアック病|
fecal impaction|便のつまり（宿便）|
perforation|穿孔|
inguinal hernia|鼠径ヘルニア|
colostomy|人工肛門（ストーマ）|
gallstone attack|胆石発作|
food bolus|食べ物のつまり|` },
    { lv: 4, cat: '小児2', s: `
well-child visit|乳幼児健診|
teething|歯が生えはじめる時期|
colic|乳児の激しい夜泣き（コリック）|
newborn jaundice|新生児黄疸|
spit-up|吐き戻し|
potty training|トイレトレーニング|
bedwetting|おねしょ|
ADHD|注意欠如・多動症|attention-deficit/hyperactivity disorder
autism spectrum disorder|自閉スペクトラム症|ASD と略す
nursery school|保育園|
booster shot|追加接種|
growth delay|成長の遅れ|
picky eater|好き嫌いの多い子|` },
    { lv: 4, cat: '産婦人科2', s: `
gestational age|妊娠週数|
preeclampsia|妊娠高血圧腎症|
gestational diabetes|妊娠糖尿病|
premature birth|早産|
stillbirth|死産|
epidural|硬膜外麻酔（無痛分娩）|
postpartum|産後の|
breast milk|母乳|
menstrual cramps|生理痛|
irregular periods|生理不順|
heavy periods|月経量が多いこと（過多月経）|
pelvic inflammatory disease|骨盤内炎症性疾患|PID と略す
emergency contraception|緊急避妊|` },
    { lv: 4, cat: '整形・外傷2', s: `
rotator cuff|腱板（肩）|
ACL|前十字靭帯|anterior cruciate ligament
meniscus|半月板|
tennis elbow|テニス肘|
plantar fasciitis|足底腱膜炎|
osteoarthritis|変形性関節症|
stress fracture|疲労骨折|
hip fracture|大腿骨近位部骨折|
scaphoid fracture|舟状骨骨折|
open fracture|開放骨折|
reduction|整復|
weight-bearing|体重をかけること（荷重）|` },
    { lv: 4, cat: 'こころ2', s: `
PTSD|心的外傷後ストレス障害|post-traumatic stress disorder
OCD|強迫症|obsessive-compulsive disorder
mood|気分|
burnout|燃え尽き|
self-harm|自傷|
substance use|薬物などの使用|
mental health|心の健康（メンタルヘルス）|
therapist|セラピスト|
support group|自助グループ|
crisis hotline|相談ダイヤル|` },
    { lv: 4, cat: '感染症2', s: `
MRSA|メチシリン耐性黄色ブドウ球菌|
course of antibiotics|抗菌薬の一連の投与|
contact precautions|接触予防策|
N95 mask|N95マスク|
outbreak|集団発生|
HIV|ヒト免疫不全ウイルス|
syphilis|梅毒|
chlamydia|クラミジア|
gonorrhea|淋菌感染症|
rabies|狂犬病|
tetanus|破傷風|
quarantine|検疫・隔離期間|` },
    { lv: 4, cat: '検査値2', s: `
sodium|ナトリウム|
potassium|カリウム|
calcium|カルシウム|
albumin|アルブミン|
bilirubin|ビリルビン|
amylase|アミラーゼ|
lipase|リパーゼ|
ammonia|アンモニア|
procalcitonin|プロカルシトニン|
PT-INR|プロトロンビン時間（国際標準比）|ワルファリンの効き目の指標
arterial blood gas|動脈血ガス|ABG と略す
bicarbonate|重炭酸|
ketones|ケトン体|
urine specific gravity|尿比重|` }
  ]);
  M.P = M.P.concat([
    { lv: 1, sc: '短いひとこと', sp: 'pt', s: `
Thank you, doctor.|先生、ありがとうございます。
I'm feeling much better.|だいぶよくなりました。
Where is the pharmacy?|薬局はどこですか。
How much will it be?|いくらになりますか。
I don't understand.|わかりません。
Could you say that again, please?|もう一度言ってもらえますか。` },
    { lv: 3, sc: '寄りそう言葉', sp: 'dr', s: `
I understand this is hard to hear.|お聞きになるのはつらいことだと思います。
Please take your time.|ゆっくりで大丈夫です。
Would you like a family member to be here?|ご家族に同席してもらいますか。
We'll do our best to keep you comfortable.|できるだけ楽に過ごせるようにします。
Would you prefer a female doctor?|女性の医師のほうがいいですか。
Do you have any dietary restrictions?|食事の制限はありますか。
Is there anything you're worried about?|何か心配なことはありますか。
I'm sorry you had to wait so long.|長くお待たせしてすみません。
We'll respect your wishes.|あなたの希望を尊重します。
What matters most to you right now?|今、あなたにとっていちばん大切なことは何ですか。` },
    { lv: 4, sc: '専門の説明3', sp: 'dr', s: `
Your heart is pumping more weakly than normal.|心臓のポンプの力がふつうより弱くなっています。
We'll put a small camera down your throat.|口から小さなカメラを入れて調べます。
You have a stone in your gallbladder.|胆嚢に石があります。
The fluid in your lungs is making it hard to breathe.|肺にたまった水のせいで、息がしにくくなっています。
Your knee ligament may be torn, so we'll get an MRI.|膝の靭帯が切れているかもしれないので、MRIを撮ります。
It's normal to feel anxious after an accident.|事故のあとに不安になるのは、自然なことです。
This rash isn't contagious.|この発疹は人にうつりません。
We need to keep you in isolation until the results come back.|結果が出るまで、個室で隔離させてください。
Your sodium is low, so we'll correct it slowly.|ナトリウムが低いので、ゆっくり補正します。
We'd like to watch your child here for a few hours.|お子さんをここで数時間、様子を見させてください。` },
    { lv: 4, sc: '患者の訴え4', sp: 'pt', s: `
I have type 1 diabetes, and my sugar is over four hundred.|1型糖尿病で、血糖が400を超えています。
I'm on chemotherapy, and I have a fever.|抗がん剤治療中で、熱が出ました。
I'm thirty weeks pregnant, and I think my water broke.|妊娠30週で、破水したと思います。
I take warfarin.|ワルファリンを飲んでいます。
I had a stent put in my heart last year.|去年、心臓にステントを入れました。
My son has a peanut allergy, and he ate a cookie.|息子はピーナッツアレルギーなのに、クッキーを食べてしまいました。
I wear contact lenses, and my eye really hurts.|コンタクトレンズをしていて、目がとても痛いです。
I've been feeling hopeless lately.|最近、何もかも望みがないように感じます。` }
  ]);
})();
