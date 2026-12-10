/* 医療英語道場 コース：ユニットと患者さんケース
   ユニットは data.js の分類（t=w 単語 / p フレーズ, lv, cat）を束ねたもの。
   ケースは各ユニットの最後に来る患者さん。steps の種類：
     say  … 医療者として次に何と言うか（ok:true が正解）
     hear … 患者さんの英語の意味を選ぶ                                  */
window.EIGO_COURSE = (function () {
  'use strict';
  var units = [
    { id: 'body', lv: 1, title: '体の部位', from: [['w', 1, '体の部位']] },
    { id: 'face', lv: 1, title: '顔と手足', from: [['w', 1, '顔と頭'], ['w', 1, '胴体と手足'], ['p', 1, '受付・あいさつ']] },
    { id: 'inside', lv: 1, title: '体の中（臓器）', from: [['w', 1, '体の中'], ['p', 1, 'はじめの問診']] },
    { id: 'sick', lv: 1, title: '基本の症状', from: [['w', 1, '基本の症状'], ['p', 1, '患者の訴え']], kase: 'ankle' },
    { id: 'howfeel', lv: 1, title: '痛みとようすの表し方', from: [['w', 1, '痛みとようす'], ['p', 1, 'ようすを伝える']] },
    { id: 'common', lv: 1, title: 'よくある訴え', from: [['w', 1, 'よくある訴え'], ['p', 1, '患者の訴え2']] },
    { id: 'hello', lv: 1, title: '院内の場所と人', from: [['w', 1, '院内の場所と人'], ['p', 1, '案内と受付']] },
    { id: 'life', lv: 1, title: '家族と生活', from: [['w', 1, '家族と生活'], ['p', 1, '電話と救急車'], ['p', 1, '短いひとこと']] },
    { id: 'move', lv: 1, title: '診察の動作', from: [['w', 1, '動作のことば'], ['p', 1, '動作のお願い']] },
    { id: 'exam1', lv: 1, title: '診察の声かけ', from: [['p', 1, '診察の声かけ'], ['w', 1, '病院のことば']], kase: 'fever' },
    { id: 'pain', lv: 2, title: '痛みの問診', from: [['p', 2, '痛みを聞く'], ['w', 2, '詳しい症状']] },
    { id: 'ros', lv: 2, title: '症状の確認', from: [['w', 2, '詳しい症状2'], ['p', 2, '症状を確認する']] },
    { id: 'hx', lv: 2, title: '病歴と病名', from: [['p', 2, '病歴を聞く'], ['w', 2, 'よくある病気']], kase: 'chest' },
    { id: 'abd', lv: 2, title: '腹痛の問診', from: [['p', 2, '腹痛を聞く'], ['w', 2, '体の部位（くわしく）']] },
    { id: 'head', lv: 2, title: '頭痛・めまいの問診', from: [['p', 2, '頭痛・めまいを聞く'], ['w', 2, '問診のことば']] },
    { id: 'feverq', lv: 2, title: '発熱・かぜの問診', from: [['p', 2, '発熱・かぜを聞く'], ['w', 2, 'よくある病気3']] },
    { id: 'dx', lv: 2, title: 'よくある病気', from: [['w', 2, 'よくある病気2']] },
    { id: 'chestq', lv: 2, title: '胸痛・息切れの問診', from: [['p', 2, '胸痛・息切れを聞く'], ['w', 2, '身体診察のことば']] },
    { id: 'test', lv: 2, title: '診察と検査', from: [['p', 2, '診察と検査'], ['w', 2, '検査と処置']] },
    { id: 'pe', lv: 2, title: '身体診察の指示', from: [['p', 2, '診察の指示'], ['w', 2, '検査と処置2']] },
    { id: 'injury', lv: 2, title: '外傷の問診', from: [['p', 2, 'けがを聞く'], ['w', 2, 'けがと事故']] },
    { id: 'voice', lv: 2, title: '患者の言い方', from: [['p', 2, '患者の訴え'], ['w', 2, '患者のことば']], kase: 'belly' },
    { id: 'kids', lv: 2, title: '小児の問診', from: [['p', 2, '子どもの診察'], ['w', 2, '患者のことば2']] },
    { id: 'walkin', lv: 2, title: '来院理由いろいろ', from: [['p', 2, '患者の訴え2']] },
    { id: 'more', lv: 2, title: '来院理由と検査', from: [['p', 2, '患者の訴え3'], ['w', 2, '検査いろいろ']] },
    { id: 'g-sym', lv: 2, title: '症状の医学用語', from: [['w', 2, '用語：日常語と医学用語'], ['w', 2, '用語：症状の言い方']] },
    { id: 'g-verb', lv: 2, title: '医療でよく使う動詞', from: [['w', 2, '用語：医療でよく使う動詞'], ['w', 2, '用語：医療でよく使う動詞2']] },
    { id: 't-dept', lv: 2, title: '診療科と医療者', from: [['w', 2, '用語：診療科と医療者']] },
    { id: 'g-care', lv: 2, title: '看護とケア', from: [['w', 2, '用語：看護とケア']] },
    { id: 'n-tool', lv: 2, title: '器具と手技', from: [['w', 2, '用語：器具と手技']] },
    { id: 'n-life', lv: 2, title: '栄養と生活習慣', from: [['w', 2, '用語：栄養と生活習慣']] },
    { id: 'tell', lv: 3, title: '診断と入院の説明', from: [['p', 3, '診断と入院の説明'], ['w', 3, '診療のことば']] },
    { id: 'testx', lv: 3, title: '検査の説明', from: [['p', 3, '検査の説明'], ['w', 3, '説明のことば']] },
    { id: 'plan', lv: 3, title: '結果と方針', from: [['p', 3, '結果と方針'], ['w', 3, '診療のことば2']] },
    { id: 'surg', lv: 3, title: '手術と入院', from: [['p', 3, '手術と入院の説明'], ['w', 3, '手術と処置']] },
    { id: 'hard', lv: 3, title: '同意と悪い知らせ', from: [['p', 3, '同意と難しい話']], kase: 'family' },
    { id: 'care', lv: 3, title: '寄りそう声かけ', from: [['p', 3, '寄りそう言葉'], ['w', 3, '寄りそうことば']] },
    { id: 'meds', lv: 3, title: '薬と帰宅の説明', from: [['p', 3, '薬と帰宅の説明'], ['w', 3, '略語']] },
    { id: 'home2', lv: 3, title: '帰宅前の説明と会計', from: [['p', 3, '帰宅の説明2'], ['p', 3, 'お金と書類'], ['w', 3, '入院生活とお金']] },
    { id: 'chart', lv: 3, title: 'カルテの略語', from: [['w', 3, '略語2'], ['p', 3, '薬の飲み方']] },
    { id: 'system', lv: 3, title: '医療制度と略語', from: [['w', 3, '医療のしくみ'], ['w', 3, '略語3'], ['p', 3, '患者の質問2']] },
    { id: 'qa', lv: 3, title: '患者の質問への答え', from: [['p', 3, '患者の質問']], kase: 'wound' },
    { id: 't-dir', lv: 3, title: '方向と位置の用語', from: [['w', 3, '用語：方向と位置']] },
    { id: 'g-part', lv: 3, title: '体の部位（医学用語）', from: [['w', 3, '用語：体の部位（医学用語）']] },
    { id: 't-bone', lv: 3, title: '骨の名前', from: [['w', 3, '用語：骨の名前']] },
    { id: 't-muscle', lv: 3, title: '筋肉と動き', from: [['w', 3, '用語：筋肉と動き']] },
    { id: 't-cell', lv: 3, title: '細胞と組織', from: [['w', 3, '用語：細胞と組織']] },
    { id: 'g-phys', lv: 3, title: '生理と生化学', from: [['w', 3, '用語：生理と生化学']] },
    { id: 't-pre', lv: 3, title: '語源：接頭辞', from: [['w', 3, '語源：接頭辞']] },
    { id: 't-suf', lv: 3, title: '語源：接尾辞', from: [['w', 3, '語源：接尾辞']] },
    { id: 't-root', lv: 3, title: '語源：臓器を表す語根', from: [['w', 3, '語源：臓器を表す語根']] },
    { id: 'g-adj', lv: 3, title: '医療でよく使う形容詞と略語', from: [['w', 3, '用語：医療でよく使う形容詞'], ['w', 3, '用語：略語']] },
    { id: 't-path', lv: 3, title: '病気の一般語', from: [['w', 3, '用語：病気の一般語']] },
    { id: 'n-path', lv: 3, title: '病理と組織', from: [['w', 3, '用語：病理と組織']] },
    { id: 't-test', lv: 3, title: '検査と画像の用語', from: [['w', 3, '用語：検査と画像']] },
    { id: 'n-lab', lv: 3, title: '検査値と検体', from: [['w', 3, '用語：検査値と検体']] },
    { id: 'n-find', lv: 3, title: '身体所見', from: [['w', 3, '用語：身体所見']] },
    { id: 't-drug', lv: 3, title: '薬と手術の用語', from: [['w', 3, '用語：薬'], ['w', 3, '用語：手術と処置']] },
    { id: 'n-rx', lv: 3, title: '薬の種類と使い方', from: [['w', 3, '用語：薬の種類'], ['w', 3, '用語：薬の使い方']] },
    { id: 'g-soc', lv: 3, title: '社会医学と倫理', from: [['w', 3, '用語：社会医学と倫理']] },
    { id: 'n-stat', lv: 3, title: '研究と統計のことば', from: [['w', 3, '用語：研究と統計のことば']] },
    { id: 'n-gen', lv: 3, title: '発生と遺伝', from: [['w', 3, '用語：発生と遺伝']] },
    { id: 'n-old', lv: 3, title: '高齢者とリハビリ', from: [['w', 3, '用語：高齢者とリハビリ']] },
    { id: 'er', lv: 4, title: '救急・蘇生', from: [['w', 4, '救急・蘇生'], ['p', 4, '救急の声かけ']] },
    { id: 'd-er', lv: 4, title: '救急・外傷・中毒', from: [['w', 4, '用語：救急・外傷・中毒']] },
    { id: 'cardio', lv: 4, title: '循環器', from: [['w', 4, '循環器'], ['w', 4, '循環器2']] },
    { id: 't-heart', lv: 4, title: '心臓と血管の用語', from: [['w', 4, '用語：心臓と血管']] },
    { id: 'd-cv', lv: 4, title: '病名：循環器', from: [['w', 4, '病名：循環器']] },
    { id: 'n-vessel', lv: 4, title: '動脈・静脈・神経の名前', from: [['w', 4, '用語：動脈・静脈・神経の名前']] },
    { id: 'resp', lv: 4, title: '呼吸器', from: [['w', 4, '呼吸器'], ['w', 4, '呼吸器2']] },
    { id: 't-resp', lv: 4, title: '呼吸器の用語', from: [['w', 4, '用語：呼吸器']] },
    { id: 'd-resp', lv: 4, title: '病名：呼吸器', from: [['w', 4, '病名：呼吸器']] },
    { id: 'gi', lv: 4, title: '消化器', from: [['w', 4, '消化器'], ['w', 4, '消化器2']] },
    { id: 't-gi', lv: 4, title: '消化器の用語', from: [['w', 4, '用語：消化器']] },
    { id: 'd-gi', lv: 4, title: '病名：消化器', from: [['w', 4, '病名：消化管'], ['w', 4, '病名：肝胆膵']] },
    { id: 'renal', lv: 4, title: '腎・泌尿器', from: [['w', 4, '腎・泌尿器']] },
    { id: 't-gu', lv: 4, title: '腎・泌尿・生殖の用語', from: [['w', 4, '用語：腎・泌尿・生殖']] },
    { id: 'd-renal', lv: 4, title: '病名：腎・泌尿器', from: [['w', 4, '病名：腎・泌尿器']] },
    { id: 'endo', lv: 4, title: '内分泌・代謝', from: [['w', 4, '内分泌・代謝'], ['p', 4, '専門の説明2']] },
    { id: 't-endo', lv: 4, title: '内分泌と代謝の用語', from: [['w', 4, '用語：内分泌と代謝']] },
    { id: 'd-endo', lv: 4, title: '病名：内分泌・代謝', from: [['w', 4, '病名：内分泌・代謝']] },
    { id: 't-blood', lv: 4, title: '血液と免疫の用語', from: [['w', 4, '用語：血液と免疫']] },
    { id: 'd-blood', lv: 4, title: '病名：血液', from: [['w', 4, '病名：血液']] },
    { id: 'onc', lv: 4, title: '血液・がん', from: [['w', 4, '血液・腫瘍'], ['p', 4, '患者の訴え4']] },
    { id: 'd-onc', lv: 4, title: '腫瘍の用語', from: [['w', 4, '用語：腫瘍']] },
    { id: 'd-imm', lv: 4, title: '病名：膠原病・アレルギー', from: [['w', 4, '病名：膠原病・アレルギー']] },
    { id: 'id', lv: 4, title: '感染症', from: [['w', 4, '感染症'], ['w', 4, '感染症2']] },
    { id: 't-inf', lv: 4, title: '感染と微生物の用語', from: [['w', 4, '用語：感染と微生物']] },
    { id: 'n-bug', lv: 4, title: '微生物の名前', from: [['w', 4, '用語：微生物の名前']] },
    { id: 'd-inf', lv: 4, title: '病名：感染症', from: [['w', 4, '病名：感染症']] },
    { id: 'neuro', lv: 4, title: '脳神経', from: [['w', 4, '脳神経']], kase: 'stroke' },
    { id: 't-neuro', lv: 4, title: '神経の用語', from: [['w', 4, '用語：神経'], ['w', 4, '用語：神経の病気']] },
    { id: 'd-neuro', lv: 4, title: '病名：神経', from: [['w', 4, '病名：神経']] },
    { id: 'psych', lv: 4, title: 'こころ', from: [['w', 4, 'こころ'], ['w', 4, 'こころ2']] },
    { id: 'd-psy', lv: 4, title: '病名：精神', from: [['w', 4, '病名：精神']] },
    { id: 'peds', lv: 4, title: '小児', from: [['w', 4, '小児'], ['w', 4, '小児2']], kase: 'child' },
    { id: 'd-ped', lv: 4, title: '病名：小児', from: [['w', 4, '病名：小児']] },
    { id: 'obgyn', lv: 4, title: '産婦人科', from: [['w', 4, '産婦人科'], ['w', 4, '産婦人科2']] },
    { id: 't-birth', lv: 4, title: '妊娠・出産・小児の用語', from: [['w', 4, '用語：妊娠・出産・小児']] },
    { id: 'd-ob', lv: 4, title: '病名：産婦人科', from: [['w', 4, '病名：産婦人科']] },
    { id: 'ortho', lv: 4, title: '整形・外傷', from: [['w', 4, '整形・外傷'], ['w', 4, '整形・外傷2']] },
    { id: 'd-orth', lv: 4, title: '病名：整形外科', from: [['w', 4, '病名：整形外科']] },
    { id: 'derm', lv: 4, title: '皮膚', from: [['w', 4, '皮膚']] },
    { id: 'ent', lv: 4, title: '眼・耳鼻咽喉', from: [['w', 4, '眼・耳鼻咽喉'], ['p', 4, '専門の説明3']] },
    { id: 't-skin', lv: 4, title: '皮膚・目・耳の用語', from: [['w', 4, '用語：皮膚'], ['w', 4, '用語：目と耳']] },
    { id: 'd-skin', lv: 4, title: '病名：皮膚・眼・耳鼻', from: [['w', 4, '病名：皮膚・眼・耳鼻']] },
    { id: 'lab', lv: 4, title: '検査値', from: [['w', 4, '検査値'], ['w', 4, '検査値2']] },
    { id: 'rx', lv: 4, title: 'くすり', from: [['w', 4, 'くすり'], ['w', 4, 'くすり2'], ['p', 4, '専門の説明']] }
  ];

  /* 急患：ask は「聞ける数に限りのある問診」。pool は [質問, 患者の答え, [カルテの正解, 誤り, 誤り], 大事な質問か]。
     聞いた答えは問診メモに残り、そのあとカルテ記入（音声だけ）と診断（dx）に使う */
  var cases = {
    ankle: { who: 'エマさん', age: '26歳・旅行者', face: 1, intro: '神社の観光中にけがをした旅行者が来ました。',
      end: 'レントゲンで骨折はなく、捻挫でした。固定して松葉杖で帰宅です。', steps: [
      { t: 'hear', en: 'I twisted my ankle on the stairs at the shrine.', q: 'エマさんは何と言った？', o: [
        ['神社の階段で足首をひねった', true], ['神社の階段でひざを打った', false], ['神社の階段で足首を切った', false]] },
      { t: 'ask', q: '問診しよう', n: 3, pool: [
        ['When did it happen?', 'About an hour ago.', ['1時間ほど前', '昨日の夜', '1週間前'], true],
        ['Can you put weight on it?', 'No, I can\'t walk on it at all.', ['体重をかけられず歩けない', '痛いが歩ける', '走ると痛い'], true],
        ['Where exactly does it hurt?', 'Right here, on the outside of my ankle.', ['足首の外側', '足首の内側', 'かかとの裏'], true],
        ['Did you hear a pop or a crack?', 'I\'m not sure. It happened so fast.', ['よくわからない', '大きな音がした', '音はしなかった'], false],
        ['Have you injured this ankle before?', 'No, this is the first time.', ['初めて', '去年も捻挫した', '手術をしたことがある'], false],
        ['Do you have any allergies?', 'No, none that I know of.', null, false]] },
      { t: 'dx', q: 'まず何を考える？', o: [
        ['Ankle sprain, but a fracture must be ruled out', true, '歩けないほどの痛みなので、捻挫と決めつけず骨折の除外が必要です。'],
        ['Gout attack', false, 'ひねった直後の痛みです。痛風発作の経過ではありません。'],
        ['Deep vein thrombosis', false, '外傷の直後で、深部静脈血栓症を疑う経過ではありません。'],
        ['Achilles tendon rupture', false, '痛むのは外側。アキレス腱断裂ならかかとの上が痛みます。']] },
      { t: 'say', q: '次の一手を伝えよう', o: [
        ['We\'ll take an X-ray to check for a fracture.', true, '目的までひとことで伝えられました。'],
        ['We\'ll do a blood test to check for infection.', false, '感染を疑う場面ではありません。'],
        ['You can walk it off. It will get better.', false, '体重をかけられないのに、歩いて治すようには言えません。']] },
      { t: 'hear', en: 'Is it broken? I\'m flying home in three days.', q: 'エマさんの心配は？', o: [
        ['折れているのか。3日後に帰国の飛行機に乗る', true], ['3日前から折れていたのか', false], ['飛行機の中でけがをした', false]] },
      { t: 'say', q: 'レントゲンは骨折なし。結果と帰宅後のことを伝えよう', o: [
        ['Good news. It\'s not broken. Rest it, ice it, and keep it elevated.', true, '結果を先に、そのあと安静・冷却・挙上を具体的に。'],
        ['It\'s not broken, so you can run tomorrow.', false, '捻挫でも数日は安静が必要です。'],
        ['It\'s broken. You need surgery right away.', false, '結果と逆のことを伝えてしまいました。']] }
    ] },
    fever: { who: 'リアムさん', age: '20歳・留学生', face: 2, intro: '熱と咳がつらそうな留学生が来ました。',
      end: '迅速検査でインフルエンザA型でした。薬を出して、寮で休んでもらいます。', steps: [
      { t: 'hear', en: 'I\'ve had a fever and a bad cough since last night.', q: 'リアムさんは何と言った？', o: [
        ['昨日の夜から熱とひどい咳がある', true], ['先週から熱と鼻水がある', false], ['昨日の夜から吐き気と下痢がある', false]] },
      { t: 'ask', q: '問診しよう', n: 3, pool: [
        ['How high was your fever?', 'It was 39.2 this morning.', ['今朝39.2度', '今朝37.2度', '昨夜38.2度'], true],
        ['Is anyone around you sick?', 'Yes, my roommate has the flu.', ['ルームメイトがインフルエンザ', '家族が胃腸炎', '周りに病人はいない'], true],
        ['Do you have any body aches?', 'Yes, my whole body aches, especially my legs.', ['全身、とくに脚が痛い', '頭だけが痛い', '痛みはない'], true],
        ['Are you coughing up any phlegm?', 'No, it\'s a dry cough.', ['痰のない乾いた咳', '黄色い痰が出る', '血が混じる'], false],
        ['Do you smoke?', 'No, I don\'t.', null, false],
        ['Have you traveled abroad recently?', 'No, I\'ve been here since April.', ['4月からずっと日本にいる', '先週帰国した', '4月に旅行した'], false]] },
      { t: 'dx', q: 'いちばん考えられるのは？', o: [
        ['Influenza', true, '急な高熱、全身の痛み、身近な患者。インフルエンザの典型です。'],
        ['Bacterial pneumonia', false, '痰のない咳で発症1日。まず肺炎とは考えにくいです。'],
        ['Common cold', false, '39度台の熱と全身の痛みは、ふつうのかぜには強すぎます。'],
        ['Tuberculosis', false, '結核は週単位の経過。昨夜からの症状には合いません。']] },
      { t: 'say', q: '検査の説明をしよう', o: [
        ['I\'m going to swab your nose. It might feel a little uncomfortable.', true, '何をするか、どう感じるかを先に伝えられました。'],
        ['I\'m going to take some blood from your arm.', false, 'まず迅速検査です。採血はいま必要ありません。'],
        ['Please hold your breath for the X-ray.', false, '胸のレントゲンは、いまは撮りません。']] },
      { t: 'hear', en: 'When can I go back to class?', q: 'リアムさんは何を聞いた？', o: [
        ['いつ授業に戻れるか', true], ['いつ授業が始まるか', false], ['授業を休む診断書がほしい', false]] },
      { t: 'say', q: '登校の目安を答えよう', o: [
        ['Stay home for at least five days, and until two days after the fever is gone.', true, '日数と条件の両方を具体的に伝えられました。'],
        ['You can go back as soon as you feel better.', false, '熱が下がってもうつります。日数の目安が必要です。'],
        ['You should never go back to class.', false, 'リアムさんの留学が終わってしまいます。']] }
    ] },
    chest: { who: 'ジョージさん', age: '62歳', face: 3, intro: '胸をおさえた男性が、奥さんに連れられて来ました。',
      end: '心電図でST上昇があり、急性心筋梗塞でした。すぐにカテーテル治療へ。', steps: [
      { t: 'hear', en: 'I have a heavy pressure in the middle of my chest.', q: 'ジョージさんは何と言った？', o: [
        ['胸の真ん中に重い圧迫感がある', true], ['胸の左側に刺すような痛みがある', false], ['胸やけがして酸っぱいものが上がる', false]] },
      { t: 'ask', q: '問診しよう。急ぐので聞けるのは3問', n: 3, pool: [
        ['When did it start?', 'About forty minutes ago, while I was shoveling snow.', ['40分前、雪かきの最中', '4時間前、寝ているとき', '14分前、食事のあと'], true],
        ['Does the pain go anywhere else?', 'Yes, it goes to my left arm and my jaw.', ['左腕とあごに広がる', '背中に広がる', 'どこにも広がらない'], true],
        ['Do you have any medical problems?', 'High blood pressure and diabetes. And I smoke.', ['高血圧と糖尿病、喫煙あり', '喘息と花粉症', '持病はない'], true],
        ['Does it hurt more when you breathe in?', 'No, breathing doesn\'t change it.', ['呼吸では変わらない', '息を吸うと強くなる', '咳をすると痛い'], false],
        ['Have you eaten anything unusual?', 'No, just my usual breakfast.', null, false],
        ['Are you sweating or feeling sick?', 'Yes, I\'m in a cold sweat and I feel nauseous.', ['冷や汗と吐き気がある', '汗はかいていない', '熱っぽい'], false]] },
      { t: 'dx', q: 'いちばん見逃せないのは？', o: [
        ['Acute myocardial infarction', true, '労作中の発症、圧迫感、左腕とあごへの放散。心筋梗塞をまず考えます。'],
        ['Gastroesophageal reflux disease', false, '放散と冷や汗は逆流では説明しにくく、見逃すと命に関わります。'],
        ['Pneumothorax', false, '気胸なら呼吸で痛みが変わり、息苦しさが前に出ます。'],
        ['Muscle strain', false, '筋肉の痛みなら、動かしたり押したりで変わります。']] },
      { t: 'say', q: '次の一手を伝えよう', o: [
        ['We need to do an ECG right now.', true, '胸痛ではまず心電図。「いますぐ」まで伝えられました。'],
        ['Please make an appointment for next week.', false, '来週では間に合いません。'],
        ['Let\'s start with a stomach camera.', false, '胃カメラの前に、心臓を確かめます。']] },
      { t: 'hear', en: 'Is it my heart? Am I going to die?', q: 'ジョージさんは何と言った？', o: [
        ['心臓なのか。自分は死ぬのか', true], ['心臓の薬を飲み忘れた', false], ['父が心臓で亡くなった', false]] },
      { t: 'say', q: '結果と、これからを伝えよう', o: [
        ['It is a heart attack. We are going to open the blocked artery right away.', true, '隠さず、すぐに何をするかまで伝える。いちばん安心につながります。'],
        ['Don\'t worry. It\'s nothing serious.', false, '事実と違う安心は、あとで信頼を失います。'],
        ['I can\'t tell you anything.', false, '何も伝えないと、不安が大きくなるだけです。']] }
    ] },
    belly: { who: 'ソフィアさん', age: '24歳', face: 4, intro: 'お腹をおさえて、ソフィアさんが歩いて来ました。',
      end: 'CTで虫垂が腫れていました。外科に連絡し、今夜手術の予定です。', steps: [
      { t: 'hear', en: 'My stomach has been hurting since this morning, and it\'s getting worse.', q: 'ソフィアさんは何と言った？', o: [
        ['今朝からお腹が痛く、ひどくなっている', true], ['今朝からお腹が痛いが、よくなってきた', false], ['昨夜から胃がむかむかする', false]] },
      { t: 'ask', q: '問診しよう', n: 4, pool: [
        ['Where did the pain start?', 'Around my belly button. Now it\'s down here on the right.', ['へその周りから右下へ移った', '右下からへその周りへ移った', 'ずっとみぞおちが痛い'], true],
        ['Does it hurt more when you walk or cough?', 'Yes. Every step hurts.', ['歩くたびに響く', '歩くと楽になる', '動いても変わらない'], true],
        ['Is there any chance you could be pregnant?', 'No. My last period was two weeks ago.', ['最終月経は2週間前', '最終月経は2か月前', '月経は来ていない'], true],
        ['Have you vomited or had diarrhea?', 'I threw up once. No diarrhea.', ['1回吐いた、下痢はない', '下痢が5回', '吐き気もない'], false],
        ['Does it burn when you urinate?', 'No, that\'s fine.', ['排尿時の痛みはない', '排尿時に痛む', '尿に血が混じる'], false],
        ['Did you eat anything raw yesterday?', 'No, nothing raw.', null, false]] },
      { t: 'dx', q: 'いちばん考えられるのは？', o: [
        ['Appendicitis', true, 'へその周りから右下への痛みの移動と、歩くと響く痛み。虫垂炎の典型です。'],
        ['Gastroenteritis', false, '下痢がなく、痛みが1か所に寄ってきています。'],
        ['Ectopic pregnancy', false, '若い女性では必ず考えますが、最終月経は2週間前でした。'],
        ['Urinary tract infection', false, '排尿時の痛みはありませんでした。']] },
      { t: 'say', q: 'お腹を診察する前に', o: [
        ['I\'m going to press on your stomach. Tell me if it hurts.', true, '何をするかを先に伝え、痛みを教えてもらいます。'],
        ['Please stand up and jump three times.', false, '跳ねてもらう検査もありますが、まずは声をかけて触診です。'],
        ['I\'m going to look in your ears.', false, 'いまは耳ではありません。']] },
      { t: 'hear', en: 'Do I need surgery? I\'ve never had an operation before.', q: 'ソフィアさんは何と言った？', o: [
        ['手術が必要か。手術は受けたことがない', true], ['手術は前にも受けたことがある', false], ['手術はしたくない', false]] },
      { t: 'say', q: 'CTで虫垂炎でした。方針を伝えよう', o: [
        ['Your appendix is inflamed. The surgeon will come and explain the operation.', true, '診断をやさしい言葉で伝え、次に誰が何をするかまで。'],
        ['You have appendicitis. Go home and come back tomorrow.', false, '帰宅させると破れるおそれがあります。'],
        ['It\'s just gas. Here is some medicine.', false, '結果と違うことを伝えてしまいました。']] }
    ] },
    family: { who: 'メアリーさん', age: '肺炎で入院するお父さんの娘', face: 5, intro: '高齢のお父さんが肺炎で入院します。まず娘さんから、ふだんの様子を聞きます。',
      end: '必要なことを聞き取り、病状と方針を伝えられました。メアリーさんは落ち着いて病室へ向かいました。', steps: [
      { t: 'hear', en: 'How is my father? He looked so weak this morning.', q: 'メアリーさんは何と言った？', o: [
        ['父の具合はどうか。今朝はとても弱って見えた', true], ['父は今朝は元気だった', false], ['父はいつ退院できるか', false]] },
      { t: 'ask', q: '入院の前に聞いておこう', n: 3, pool: [
        ['Does he take any medications?', 'Yes, a blood thinner for his heart.', ['心臓のために血をサラサラにする薬', '糖尿病の飲み薬', '薬は飲んでいない'], true],
        ['Is he allergic to any medicines?', 'Yes, he gets a rash with penicillin.', ['ペニシリンで発疹が出る', '痛み止めで胃が荒れる', 'アレルギーはない'], true],
        ['Has he ever talked about his wishes if he gets very sick?', 'He always said he doesn\'t want to be on a breathing machine.', ['人工呼吸器はつけたくないと言っていた', 'できる治療はすべてしてほしい', '話したことはない'], true],
        ['Can he walk by himself at home?', 'Yes, with a cane.', ['杖を使えば歩ける', '寝たきり', '車椅子'], false],
        ['Does he live alone?', 'No, he lives with me.', ['娘と同居', '一人暮らし', '施設に入っている'], false],
        ['What is his favorite food?', 'He loves noodles.', null, false]] },
      { t: 'dx', q: '問診メモから、抗菌薬で気をつけることは？', o: [
        ['Avoid penicillin-type antibiotics', true, 'ペニシリンで発疹が出る方です。別の系統を選びます。'],
        ['Stop all his heart medicine', false, '抗凝固薬を自己判断で止めるのは危険です。'],
        ['Give a double dose', false, '量を倍にする理由はありません。'],
        ['No precautions are needed', false, 'アレルギーと抗凝固薬の2つに注意が必要です。']] },
      { t: 'say', q: '病状を伝えよう', o: [
        ['Your father has pneumonia. He needs antibiotics and oxygen in the hospital.', true, '病名と必要な治療を、短い文で具体的に。'],
        ['Your father has a little cold. He can go home.', false, '実際より軽く伝えると、あとで信頼を失います。'],
        ['I\'m afraid there is nothing we can do.', false, '治療はこれから始まります。あきらめる場面ではありません。']] },
      { t: 'hear', en: 'Is he going to get better?', q: 'メアリーさんは何を聞いた？', o: [
        ['父はよくなるのか', true], ['父はもっと悪くなったのか', false], ['父はいつ家に帰れるか', false]] },
      { t: 'say', q: '見通しを正直に伝えよう', o: [
        ['Most people improve in a few days, but at his age we need to watch him closely.', true, '希望と注意点の両方を伝える。誠実な答え方です。'],
        ['I promise he will be fine by tomorrow.', false, '約束できないことは約束しません。'],
        ['I have no idea.', false, 'わかる範囲の見通しは伝えましょう。']] }
    ] },
    wound: { who: 'ノアさん', age: '35歳・出張中', face: 6, intro: '割れたグラスで手のひらを切ったノアさんが来ました。',
      end: '傷を洗って5針縫い、破傷風の追加接種をしました。1週間後に抜糸です。', steps: [
      { t: 'hear', en: 'I cut my palm on a broken glass, and it won\'t stop bleeding.', q: 'ノアさんは何と言った？', o: [
        ['割れたグラスで手のひらを切り、血が止まらない', true], ['包丁で指を切ったが、血は止まった', false], ['グラスを踏んで足の裏を切った', false]] },
      { t: 'ask', q: '縫う前に聞いておこう', n: 3, pool: [
        ['When was your last tetanus shot?', 'I think it was more than ten years ago.', ['10年以上前', '去年', '受けたことがない'], true],
        ['Can you move and feel all your fingers?', 'My little finger feels a bit numb.', ['小指が少ししびれる', '全部の指が動かない', '問題なく動くし感じる'], true],
        ['Are you taking any blood thinners?', 'No, I don\'t take any medicine.', ['薬は飲んでいない', '血をサラサラにする薬を飲んでいる', '痛み止めを毎日飲んでいる'], true],
        ['Are you allergic to any anesthetics?', 'No, not that I know of.', ['麻酔のアレルギーはない', '麻酔で気分が悪くなった', 'わからない'], false],
        ['Are you right-handed?', 'Yes, and it\'s my right hand.', ['右利きで、けがも右手', '左利きで、けがは右手', '右利きで、けがは左手'], false],
        ['How much did the glass cost?', 'I have no idea. It was the hotel\'s.', null, false]] },
      { t: 'dx', q: '問診メモから、気をつけることは？', o: [
        ['Possible nerve injury, and he needs a tetanus booster', true, '小指のしびれは神経損傷のサイン。破傷風の追加接種も必要です。'],
        ['Just a simple cut. Nothing else to do', false, 'しびれと、10年以上前の破傷風ワクチンを見落としています。'],
        ['He needs a blood transfusion', false, '輸血が必要な出血量ではありません。'],
        ['He has an infection already', false, '切ったばかりで、感染の所見はまだありません。']] },
      { t: 'say', q: '縫う前に声をかけよう', o: [
        ['I\'ll numb the area first. You\'ll feel a small pinch.', true, '麻酔をすること、少しチクッとすることを先に伝えます。'],
        ['This won\'t hurt at all.', false, '麻酔の注射は痛みます。うそは言いません。'],
        ['Don\'t look. Just be quiet.', false, '説明なしでは、ノアさんは不安になります。']] },
      { t: 'hear', en: 'When do the stitches come out? I fly home on Friday.', q: 'ノアさんは何を聞いた？', o: [
        ['抜糸はいつか。金曜に帰国する', true], ['金曜にもう一度縫うのか', false], ['金曜まで入院するのか', false]] },
      { t: 'say', q: '帰宅後のことを伝えよう', o: [
        ['Keep it dry. Have the stitches removed in about a week by your own doctor.', true, '傷の扱いと、抜糸の時期と場所を具体的に。'],
        ['You can take them out yourself tonight.', false, '今夜抜いたら、傷が開いてしまいます。'],
        ['You must stay in Japan for a month.', false, '帰国先で抜糸できます。']] }
    ] },
    stroke: { who: 'リンダさん', age: '様子がおかしい夫ロバートさん（68歳）の妻', face: 3, intro: '観光中の夫の様子がおかしいと、奥さんが駆け込んできました。',
      end: '頭部CTで出血はなく、脳梗塞として血栓溶解療法を始めました。発症時刻がわかっていたのが決め手でした。', steps: [
      { t: 'hear', en: 'My husband suddenly couldn\'t move his right arm, and his speech is slurred.', q: 'リンダさんは何と言った？', o: [
        ['夫が急に右腕を動かせなくなり、ろれつが回らない', true], ['夫が急に右脚を痛がり、歩けない', false], ['夫が急に胸を痛がり、話せない', false]] },
      { t: 'ask', q: '時間との勝負。聞けるのは3問', n: 3, pool: [
        ['When was he last seen normal?', 'At breakfast, about fifty minutes ago.', ['50分ほど前の朝食のとき', '15分ほど前', '昨日の夜'], true],
        ['Is he taking any blood thinners?', 'No, only a pill for blood pressure.', ['血圧の薬だけ', '血をサラサラにする薬を飲んでいる', '薬は飲んでいない'], true],
        ['Has he had any recent surgery or bleeding?', 'No, nothing like that.', ['最近の手術や出血はない', '先月手術を受けた', '昨日鼻血が止まらなかった'], true],
        ['Did he hit his head?', 'No, he was just sitting on a bench.', ['頭は打っていない', '転んで頭を打った', 'わからない'], false],
        ['Does he have a headache?', 'He hasn\'t said anything about a headache.', null, false],
        ['Where are you staying?', 'At a hotel near the station.', null, false]] },
      { t: 'dx', q: 'まず考えるのは？', o: [
        ['Stroke', true, '急に起きた片側の麻痺と構音障害。脳卒中として、時間を意識して動きます。'],
        ['Migraine', false, '片頭痛の前兆でも起こりえますが、まず脳卒中として扱います。'],
        ['Hypoglycemia', false, '血糖は必ず測りますが、いちばんに考えるのは脳卒中です。'],
        ['Bell\'s palsy', false, 'ベル麻痺は顔だけ。腕の麻痺は起こりません。']] },
      { t: 'say', q: '次の一手を伝えよう', o: [
        ['We need a CT scan of his head right away.', true, '出血か梗塞かを分ける検査です。「すぐに」が大事。'],
        ['Let him rest and see how he is tomorrow.', false, '明日まで待つと、治療の時間を逃します。'],
        ['We\'ll check his eyesight first.', false, '視力より先に、頭のCTです。']] },
      { t: 'hear', en: 'Will he be able to talk again?', q: 'リンダさんは何を聞いた？', o: [
        ['夫はまた話せるようになるか', true], ['夫と今話せるか', false], ['夫は何と言ったのか', false]] },
      { t: 'say', q: '治療と見通しを伝えよう', o: [
        ['We can give him a medicine to dissolve the clot. The sooner, the better the chance.', true, '治療の中身と、早いほどよいことを伝える。約束はしません。'],
        ['He will be completely fine. I guarantee it.', false, '保証はできません。'],
        ['It\'s too late. There is nothing to do.', false, '発症から50分。治療に間に合います。']] }
    ] },
    child: { who: 'アヴァちゃんのお母さん', age: '1歳の娘がけいれんした', face: 5, intro: 'ぐったりした1歳の女の子を抱いて、お母さんが来ました。',
      end: '熱性けいれんでした。しばらく様子をみて、目が覚めて水分がとれたので帰宅です。', steps: [
      { t: 'hear', en: 'She suddenly went stiff and started shaking all over.', q: 'お母さんは何と言った？', o: [
        ['急に体がかたくなり、全身がふるえだした', true], ['急に泣きだして、止まらなくなった', false], ['急に吐いて、ぐったりした', false]] },
      { t: 'ask', q: '問診しよう', n: 4, pool: [
        ['How long did the shaking last?', 'About two minutes. It felt like forever.', ['2分ほど', '20分ほど', '数秒'], true],
        ['Did she have a fever?', 'Yes, she felt very hot. It was 39.5.', ['39.5度の熱', '熱はなかった', '37.5度'], true],
        ['Was the shaking on both sides of her body?', 'Yes, both arms and both legs.', ['両腕と両脚', '右腕だけ', '顔だけ'], true],
        ['Has this ever happened before?', 'No, this is the first time.', ['初めて', '先月も1回あった', '何度もある'], false],
        ['Are her vaccinations up to date?', 'Yes, she\'s had all of them.', ['予防接種はすべて済んでいる', '1つも受けていない', 'わからない'], false],
        ['Is she walking yet?', 'Yes, she started last month.', null, false]] },
      { t: 'dx', q: 'いちばん考えられるのは？', o: [
        ['Febrile seizure', true, '高熱、2分で止まった全身のけいれん、1歳。熱性けいれんの典型です。'],
        ['Epilepsy', false, '熱のないけいれんをくり返すときに考えます。'],
        ['Bacterial meningitis', false, '見逃せませんが、短い全身けいれん1回で意識が戻れば、まずは熱性けいれんです。'],
        ['Breath-holding spell', false, '泣き入りひきつけは、激しく泣いたあとに起こります。']] },
      { t: 'say', q: '診察の前に、お母さんに声をかけよう', o: [
        ['You did the right thing by bringing her in. Let me take a look at her.', true, 'まず来院をねぎらう。お母さんの不安がやわらぎます。'],
        ['Why didn\'t you call an ambulance?', false, '責める言い方は、お母さんを追いつめます。'],
        ['Please wait outside.', false, '1歳の子の診察に、保護者は欠かせません。']] },
      { t: 'hear', en: 'Will it happen again? Will it damage her brain?', q: 'お母さんは何を聞いた？', o: [
        ['また起こるのか。脳に障害が残るのか', true], ['前にも起きたのか', false], ['脳の検査はいつするのか', false]] },
      { t: 'say', q: '見通しを伝えよう', o: [
        ['It can happen again with a fever, but it does not damage the brain.', true, '再発の可能性と、後遺症は残らないことの両方を伝えます。'],
        ['It will never happen again.', false, '3人に1人ほどはくり返します。言い切れません。'],
        ['She will probably have epilepsy.', false, 'ほとんどの子は、てんかんにはなりません。']] }
    ] }
  };
  return { units: units, cases: cases };
})();
