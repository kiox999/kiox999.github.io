/* 医療英語道場 教材データ
   単語：英語|日本語|メモ（患者が使う言い方など）
   フレーズ：英語|日本語   （話し手 dr=医療者 / pt=患者）
   lv 1=初級 2=中級 3=上級 */
window.EIGO_DATA = (function () {
  'use strict';
  var W = [
    { lv: 1, cat: '体の部位', s: `
head|頭|
neck|首|
throat|喉|
chest|胸|
abdomen|腹部|患者は belly / tummy / stomach と言うことが多い
back|背中|
lower back|腰|「腰が痛い」は lower back pain
shoulder|肩|
arm|腕|
elbow|肘|
wrist|手首|
finger|手の指|
thumb|親指|
hip|股関節（腰の横）|日本語の「腰」は lower back。hip は横〜股関節のあたり
knee|膝|
ankle|足首|
foot|足（くるぶしから先）|複数形は feet
toe|足の指|
forehead|額|
jaw|顎|
tongue|舌|
rib|肋骨|
armpit|脇の下|
groin|鼠径部|
skin|皮膚|
bone|骨|
muscle|筋肉|
joint|関節|
heart|心臓|
lung|肺|
stomach|胃|患者はお腹全体の意味で使うこともある
liver|肝臓|
kidney|腎臓|
bladder|膀胱|
brain|脳|
blood|血液|` },
    { lv: 1, cat: '基本の症状', s: `
pain|痛み|
fever|発熱|
cough|咳|
headache|頭痛|
stomachache|腹痛|
nausea|吐き気|患者は I feel sick. / I feel like throwing up. と言う
vomiting|嘔吐|患者は throw up と言うことが多い
diarrhea|下痢|イギリス英語は diarrhoea
constipation|便秘|
dizziness|めまい|
itch|かゆみ|形容詞は itchy
rash|発疹|
swelling|腫れ|
bleeding|出血|
runny nose|鼻水|
sore throat|喉の痛み|
chills|悪寒|
fatigue|倦怠感|患者は I feel tired all the time. と言う
shortness of breath|息切れ|患者は I can't catch my breath. とも言う
numbness|しびれ（感覚が鈍い）|
burn|やけど|
cut|切り傷|
bruise|あざ・打撲|
sprain|捻挫|
fracture|骨折|患者は broken bone と言う` },
    { lv: 1, cat: '病院のことば', s: `
emergency room|救急外来|ER と略す。イギリスでは A&E
ambulance|救急車|
nurse|看護師|
physician|医師|ふつうは doctor
medication|薬|medicine とも言う
prescription|処方箋|
pharmacy|薬局|
appointment|予約|
insurance card|保険証|
waiting room|待合室|
wheelchair|車椅子|
stretcher|ストレッチャー|
admission|入院|動詞は admit
discharge|退院|
blood test|血液検査|
injection|注射|患者は shot と言うことが多い
IV drip|点滴|IV は intravenous の略
allergy|アレルギー|発音は「アラジー」に近い
temperature|体温|
blood pressure|血圧|
pulse|脈|` },
    { lv: 2, cat: '詳しい症状', s: `
palpitations|動悸|患者は My heart is racing. と言う
chest tightness|胸の締め付け感|
syncope|失神|患者は faint / pass out と言う
seizure|発作（てんかん発作など）|けいれんを伴わず、動作が止まって一点を見つめることもある。convulsion はけいれん
wheezing|喘鳴|
hemoptysis|喀血|患者は coughing up blood と言う
hematemesis|吐血|患者は vomiting blood と言う
melena|黒色便（タール便）|black, tarry stool
hematuria|血尿|blood in the urine
dysuria|排尿時痛|患者は It burns when I pee. と言う
frequent urination|頻尿|
edema|浮腫|イギリス英語は oedema
jaundice|黄疸|
weight loss|体重減少|
loss of appetite|食欲不振|
insomnia|不眠|
confusion|意識の混乱|
weakness|脱力・筋力低下|
dysphagia|嚥下困難|trouble swallowing
heartburn|胸やけ|
blurred vision|かすみ目|
double vision|複視|
tinnitus|耳鳴り|ringing in the ears
vertigo|回転性めまい|The room is spinning.
abdominal distension|腹部膨満|患者は bloated と言う
cramp|けいれん痛・こむら返り|` },
    { lv: 2, cat: 'よくある病気', s: `
pneumonia|肺炎|p は発音しない
asthma|喘息|th は発音しない「アズマ」
diabetes|糖尿病|
hypertension|高血圧|患者は high blood pressure と言う
myocardial infarction|心筋梗塞|患者は heart attack と言う
stroke|脳卒中|
heart failure|心不全|
appendicitis|虫垂炎|
urinary tract infection|尿路感染症|UTI と略す
kidney stone|尿路結石|
gastroenteritis|胃腸炎|患者は stomach bug / stomach flu と言う
influenza|インフルエンザ|ふつうは flu
dehydration|脱水|
concussion|脳振盪|
anemia|貧血|イギリス英語は anaemia
food poisoning|食中毒|
migraine|片頭痛|
gallstones|胆石|
cellulitis|蜂窩織炎|
anaphylaxis|アナフィラキシー|
sepsis|敗血症|
pulmonary embolism|肺塞栓症|PE と略す
atrial fibrillation|心房細動|AF / A-fib と略す` },
    { lv: 2, cat: '検査と処置', s: `
CT scan|CT検査|
MRI|MRI検査|
ultrasound|超音波検査（エコー）|echo は心エコーを指すことが多い
electrocardiogram|心電図|ECG / EKG と略す
urine test|尿検査|
blood culture|血液培養|
stool test|便検査|
lumbar puncture|腰椎穿刺|spinal tap とも言う
endoscopy|内視鏡検査|
oxygen saturation|酸素飽和度|SpO2
respiratory rate|呼吸数|
stitches|縫合（糸）|医学用語は sutures
cast|ギプス|
splint|シーネ（副子）|
crutches|松葉杖|
catheter|カテーテル|
inhaler|吸入薬|
antibiotic|抗菌薬|
painkiller|鎮痛薬|
side effect|副作用|
dose|用量|
tablet|錠剤|` },
    { lv: 2, cat: '患者のことば', s: `
tummy|お腹|子どもや患者が使う言い方。医学用語は abdomen
pee|おしっこ|医学用語は urine / urinate
poop|うんち|医学用語は stool。イギリスでは poo
throw up|吐く|医学用語は vomit
pass out|気を失う|患者が意識を失ったと表現するときに使う。原因が失神（syncope）かは問診で確認する
the runs|下痢|くだけた言い方。医学用語は diarrhea
water pill|利尿薬|医学用語は diuretic
blood thinner|抗凝固薬・抗血小板薬|抗凝固薬は anticoagulant、抗血小板薬は antiplatelet drug。薬剤名も確認する
pins and needles|ピリピリするしびれ|医学用語は paresthesia
period|月経（生理）|医学用語は menstruation
water broke|破水した|My water broke.
sugar|糖尿病|I have sugar. で糖尿病を指すことがある
black out|意識が飛ぶ|
woozy|ふらふらする|
phlegm|痰|医学用語は sputum` },
    { lv: 3, cat: '診療のことば', s: `
informed consent|説明と同意（インフォームド・コンセント）|
diagnosis|診断|
differential diagnosis|鑑別診断|
prognosis|予後|
chief complaint|主訴|
history of present illness|現病歴|
past medical history|既往歴|
family history|家族歴|
contraindication|禁忌|
benign|良性|
malignant|悪性|
biopsy|生検|
acute|急性|
chronic|慢性|
resuscitation|蘇生|
intubation|気管挿管|
ventilator|人工呼吸器|患者は breathing machine と言う
sedation|鎮静|
general anesthesia|全身麻酔|
local anesthesia|局所麻酔|
transfusion|輸血|
dialysis|透析|
follow-up|再診・経過観察|
referral|紹介|referral letter で紹介状
palliative care|緩和ケア|
outpatient|外来患者|
inpatient|入院患者|
vital signs|バイタルサイン|
medical certificate|診断書|` },
    { lv: 3, cat: '略語', s: `
NPO|絶飲食|nothing by mouth（ラテン語 nil per os）
PRN|頓用（必要時）|as needed
b.i.d.|1日2回|twice a day
t.i.d.|1日3回|three times a day
q.i.d.|1日4回|four times a day
stat|至急|immediately
s/p|〜の術後・〜の後|status post
r/o|〜を除外する|rule out
c/o|〜を訴える|complains of
SOB|息切れ|shortness of breath
Hx|病歴|history
Dx|診断|diagnosis
Rx|処方|prescription
Tx|治療|treatment
PMH|既往歴|past medical history
NKDA|既知の薬物アレルギーなし|no known drug allergies
LOC|意識消失|loss of consciousness
DNR|蘇生不要の指示|do not resuscitate
ROSC|自己心拍再開|return of spontaneous circulation
CPR|心肺蘇生|cardiopulmonary resuscitation` }
  ];

  var P = [
    { lv: 1, sc: '受付・あいさつ', sp: 'dr', s: `
Hello, I'm Dr. Tanaka. I'll be taking care of you today.|こんにちは、医師の田中です。今日はわたしが担当します。
Could you tell me your full name?|フルネームを教えていただけますか。
What's your date of birth?|生年月日を教えてください。
Do you need an interpreter?|通訳は必要ですか。
Do you have your insurance card?|保険証はお持ちですか。
Please fill out this form.|この用紙に記入してください。
Please wait here for a moment.|少しここでお待ちください。
Is there anyone with you today?|今日はどなたかと一緒ですか。` },
    { lv: 1, sc: 'はじめの問診', sp: 'dr', s: `
What brings you in today?|今日はどうされましたか。
Where does it hurt?|どこが痛みますか。
Can you point to where it hurts?|痛いところを指さしてもらえますか。
When did it start?|いつからですか。
Do you have any allergies?|アレルギーはありますか。
Are you taking any medications?|飲んでいる薬はありますか。
Let me know if you feel worse.|具合が悪くなったら教えてください。` },
    { lv: 1, sc: '診察の声かけ', sp: 'dr', s: `
Please sit here.|ここに座ってください。
Please lie down on the bed.|ベッドに横になってください。
Take a deep breath.|深呼吸してください。
Open your mouth and say "ah."|口を開けて「あー」と言ってください。
I'm going to check your temperature.|体温を測ります。
I'm going to check your blood pressure.|血圧を測ります。
Does this hurt?|ここは痛いですか。
Please roll up your sleeve.|袖をまくってください。
You'll feel a small pinch.|少しチクッとします。` },
    { lv: 1, sc: '患者の訴え', sp: 'pt', s: `
I have a headache.|頭が痛いです。
I have a fever.|熱があります。
My stomach hurts.|お腹が痛いです。
I feel sick.|気持ちが悪いです（吐き気がします）。
I threw up twice this morning.|今朝2回吐きました。
I've had diarrhea since yesterday.|昨日から下痢をしています。
I have a sore throat.|喉が痛いです。
I cut my finger.|指を切りました。
I twisted my ankle.|足首をひねりました。
I feel dizzy.|めまいがします。
I can't stop coughing.|咳が止まりません。
I'm allergic to penicillin.|ペニシリンにアレルギーがあります。
I'm itchy all over.|全身がかゆいです。
I fell down the stairs.|階段から落ちました。
I have a runny nose.|鼻水が出ます。
I'm cold and shivering.|寒くて震えています。` },
    { lv: 2, sc: '痛みを聞く', sp: 'dr', s: `
How would you describe the pain?|どんな痛みですか。
Is it sharp, dull, or burning?|鋭い痛みですか、鈍い痛みですか、焼けるような痛みですか。
On a scale of 0 to 10, how bad is the pain?|0から10で言うと、痛みはどのくらいですか。
Does the pain go anywhere else?|痛みはほかの場所に広がりますか。
What makes it better or worse?|何をすると楽になったり、悪くなったりしますか。
Is the pain constant, or does it come and go?|痛みはずっと続いていますか、それとも波がありますか。
Did it come on suddenly or gradually?|急に始まりましたか、それともだんだん強くなりましたか。
Have you ever had this before?|以前にも同じことがありましたか。` },
    { lv: 2, sc: '病歴を聞く', sp: 'dr', s: `
Do you have any medical conditions?|持病はありますか。
Have you had any surgeries?|手術を受けたことはありますか。
Does anyone in your family have heart disease?|ご家族に心臓病の方はいますか。
Do you smoke?|タバコは吸いますか。
How much alcohol do you drink?|お酒はどのくらい飲みますか。
Is there any chance you could be pregnant?|妊娠している可能性はありますか。
When was your last menstrual period?|最後の生理はいつでしたか。
When did you last eat or drink?|最後に食べたり飲んだりしたのはいつですか。
Did you lose consciousness?|意識を失いましたか。
Did you hit your head?|頭を打ちましたか。
Have you noticed any blood in your stool or urine?|便や尿に血が混じっていませんか。
Have you traveled abroad recently?|最近、海外に行きましたか。` },
    { lv: 2, sc: '診察と検査', sp: 'dr', s: `
I'm going to listen to your chest.|胸の音を聴きます。
I'm going to press on your stomach. Tell me if it hurts.|お腹を押します。痛かったら言ってください。
Squeeze my fingers as hard as you can.|わたしの指をできるだけ強く握ってください。
Follow my finger with your eyes.|わたしの指を目で追ってください。
Can you wiggle your toes?|足の指を動かせますか。
We need to take a blood sample.|採血をします。
We'll take an X-ray of your chest.|胸のレントゲンを撮ります。
We need a urine sample. Please use this cup.|尿検査をします。このコップを使ってください。
I'm going to put an IV in your arm.|腕に点滴の針を入れます。
The results will take about an hour.|結果が出るまで1時間ほどかかります。
Please don't eat or drink anything for now.|今は何も食べたり飲んだりしないでください。` },
    { lv: 2, sc: '患者の訴え', sp: 'pt', s: `
It feels like someone is sitting on my chest.|胸の上に誰かが座っているような感じです。
The pain spreads to my left arm.|痛みが左腕に広がります。
It hurts more when I take a deep breath.|深呼吸すると痛みが強くなります。
The pain comes and goes.|痛みに波があります。
It started suddenly about two hours ago.|2時間ほど前に突然始まりました。
My heart is racing.|心臓がドキドキしています。
I get short of breath when I climb stairs.|階段を上ると息が切れます。
My legs are swollen.|脚がむくんでいます。
It burns when I pee.|おしっこをすると焼けるように痛いです。
I passed out at the station.|駅で気を失いました。
My stool was black.|便が黒かったです。
I've lost five kilograms in a month.|1か月で5キロ痩せました。
My right hand feels numb.|右手がしびれています。
I can't keep anything down.|何を口にしても吐いてしまいます。
I have high blood pressure and diabetes.|高血圧と糖尿病があります。
I take a blood thinner.|血液をサラサラにする薬を飲んでいます。
I'm about eight weeks pregnant.|妊娠8週くらいです。
The pain started around my belly button and moved to the lower right.|痛みはへその周りから始まって、右下に移りました。
I've had a cough with yellow phlegm for a week.|1週間、黄色い痰の出る咳が続いています。
I feel like the room is spinning.|部屋がぐるぐる回っている感じがします。` },
    { lv: 3, sc: '診断と入院の説明', sp: 'dr', s: `
Your test results show that you have pneumonia.|検査の結果、肺炎だとわかりました。
We'd like to admit you to the hospital for treatment.|治療のために入院していただきたいと思います。
You'll need to stay in the hospital for about a week.|1週間ほどの入院が必要です。
We don't know the cause yet, so we need to do more tests.|まだ原因がわからないので、さらに検査が必要です。
Let me explain using this diagram.|この図を使って説明します。
Could you tell me in your own words what I just explained?|いま説明したことを、ご自身の言葉で言ってもらえますか。
Please don't hesitate to ask if anything is unclear.|わからないことがあれば、遠慮なく聞いてください。
I'll write a referral letter to a specialist.|専門の先生への紹介状を書きます。
We need to transfer you to another hospital.|別の病院へ移っていただく必要があります。
You may be able to use your travel insurance.|旅行保険が使えるかもしれません。` },
    { lv: 3, sc: '同意と難しい話', sp: 'dr', s: `
This procedure has some risks, such as bleeding and infection.|この処置には、出血や感染などのリスクがあります。
Do you have any questions before you sign the consent form?|同意書にサインする前に、何か質問はありますか。
You have the right to refuse this treatment.|この治療を断ることもできます。
What do you already know about your condition?|ご自身の病状について、どのように聞いていますか。
I'm afraid I have some bad news.|残念ながら、よくないお知らせがあります。
I'm very sorry. We did everything we could.|本当に残念です。できる限りのことはしました。
Is there anyone you'd like us to call?|どなたかに連絡しましょうか。
If his heart stops, would he want us to do CPR?|もし心臓が止まったら、ご本人は心肺蘇生を望まれると思いますか。` },
    { lv: 3, sc: '薬と帰宅の説明', sp: 'dr', s: `
Take this medicine twice a day after meals.|この薬は1日2回、食後に飲んでください。
Take one tablet when you have pain, up to three times a day.|痛いときに1錠飲んでください。1日3回までです。
This medicine may make you drowsy, so please don't drive.|この薬で眠くなることがあるので、運転はしないでください。
Finish all of the antibiotics, even if you feel better.|よくなっても、抗菌薬は最後まで飲み切ってください。
Keep the wound clean and dry.|傷はきれいにして、濡らさないようにしてください。
The stitches can come out in about a week.|抜糸は1週間ほど後です。
Come back right away if you have a high fever or the pain gets worse.|高い熱が出たり、痛みが強くなったりしたら、すぐに来てください。
Please see your family doctor within a few days.|数日以内に、かかりつけの先生を受診してください。` },
    { lv: 3, sc: '患者の質問', sp: 'pt', s: `
Is it serious?|重い病気ですか。
Do I need surgery?|手術が必要ですか。
How long will I be in the hospital?|どのくらい入院しますか。
How much will this cost?|費用はどのくらいかかりますか。
Can I fly home next week?|来週、飛行機で帰国できますか。
I don't have health insurance in Japan.|日本の健康保険に入っていません。
I'd like to talk to my family first.|まず家族と話したいです。
What are the side effects?|副作用はありますか。
Can I take this with my other medications?|ほかの薬と一緒に飲んでも大丈夫ですか。
I'm worried it might be cancer.|がんではないかと心配です。
I don't want to be put on a breathing machine.|人工呼吸器にはつながれたくありません。
Could you write that down for me?|書いてもらえますか。
I need a medical certificate for my company.|会社に出す診断書が必要です。
When can I go back to work?|いつ仕事に戻れますか。
Could you speak more slowly, please?|もう少しゆっくり話してもらえますか。` }
  ];

  if (window.EIGO_MORE) { W = W.concat(window.EIGO_MORE.W); P = P.concat(window.EIGO_MORE.P); }
  var seen = {};
  var words = [], phrases = [];
  W.forEach(function (g) {
    g.s.trim().split('\n').forEach(function (line) {
      var a = line.split('|');
      if (a.length < 2 || seen['w:' + a[0]]) return;
      seen['w:' + a[0]] = 1;
      words.push({ id: 'w:' + a[0], t: 'w', lv: g.lv, cat: g.cat, en: a[0], ja: a[1], note: a[2] || '' });
    });
  });
  P.forEach(function (g) {
    g.s.trim().split('\n').forEach(function (line) {
      var a = line.split('|');
      if (a.length < 2 || seen['p:' + a[0]]) return;
      seen['p:' + a[0]] = 1;
      phrases.push({ id: 'p:' + a[0], t: 'p', lv: g.lv, cat: g.sc, sp: g.sp, en: a[0], ja: a[1], note: '' });
    });
  });
  return { words: words, phrases: phrases };
})();
