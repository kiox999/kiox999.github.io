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
    { id: 'er', lv: 4, title: '救急・蘇生', from: [['w', 4, '救急・蘇生'], ['p', 4, '救急の声かけ']] },
    { id: 'cardio', lv: 4, title: '循環器', from: [['w', 4, '循環器'], ['w', 4, '循環器2']] },
    { id: 'resp', lv: 4, title: '呼吸器', from: [['w', 4, '呼吸器'], ['w', 4, '呼吸器2']] },
    { id: 'gi', lv: 4, title: '消化器', from: [['w', 4, '消化器'], ['w', 4, '消化器2']] },
    { id: 'renal', lv: 4, title: '腎・泌尿器', from: [['w', 4, '腎・泌尿器']] },
    { id: 'endo', lv: 4, title: '内分泌・代謝', from: [['w', 4, '内分泌・代謝'], ['p', 4, '専門の説明2']] },
    { id: 'neuro', lv: 4, title: '脳神経', from: [['w', 4, '脳神経']], kase: 'stroke' },
    { id: 'psych', lv: 4, title: 'こころ', from: [['w', 4, 'こころ'], ['w', 4, 'こころ2']] },
    { id: 'peds', lv: 4, title: '小児', from: [['w', 4, '小児'], ['w', 4, '小児2']], kase: 'child' },
    { id: 'obgyn', lv: 4, title: '産婦人科', from: [['w', 4, '産婦人科'], ['w', 4, '産婦人科2']] },
    { id: 'ortho', lv: 4, title: '整形・外傷', from: [['w', 4, '整形・外傷'], ['w', 4, '整形・外傷2']] },
    { id: 'derm', lv: 4, title: '皮膚', from: [['w', 4, '皮膚']] },
    { id: 'ent', lv: 4, title: '眼・耳鼻咽喉', from: [['w', 4, '眼・耳鼻咽喉'], ['p', 4, '専門の説明3']] },
    { id: 'onc', lv: 4, title: '血液・がん', from: [['w', 4, '血液・腫瘍'], ['p', 4, '患者の訴え4']] },
    { id: 'id', lv: 4, title: '感染症', from: [['w', 4, '感染症'], ['w', 4, '感染症2']] },
    { id: 'lab', lv: 4, title: '検査値', from: [['w', 4, '検査値'], ['w', 4, '検査値2']] },
    { id: 'rx', lv: 4, title: 'くすり', from: [['w', 4, 'くすり'], ['w', 4, 'くすり2'], ['p', 4, '専門の説明']] },
    { id: 't-dir', lv: 4, title: '方向と位置の用語', from: [['w', 4, '用語：方向と位置']] },
    { id: 't-bone', lv: 4, title: '骨の名前', from: [['w', 4, '用語：骨の名前']] },
    { id: 't-muscle', lv: 4, title: '筋肉と動き', from: [['w', 4, '用語：筋肉と動き']] },
    { id: 't-cell', lv: 4, title: '細胞と組織', from: [['w', 4, '用語：細胞と組織']] },
    { id: 't-heart', lv: 4, title: '心臓と血管の用語', from: [['w', 4, '用語：心臓と血管']] },
    { id: 't-resp', lv: 4, title: '呼吸器の用語', from: [['w', 4, '用語：呼吸器']] },
    { id: 't-gi', lv: 4, title: '消化器の用語', from: [['w', 4, '用語：消化器']] },
    { id: 't-gu', lv: 4, title: '腎・泌尿・生殖の用語', from: [['w', 4, '用語：腎・泌尿・生殖']] },
    { id: 't-neuro', lv: 4, title: '神経の用語', from: [['w', 4, '用語：神経'], ['w', 4, '用語：神経の病気']] },
    { id: 't-endo', lv: 4, title: '内分泌と代謝の用語', from: [['w', 4, '用語：内分泌と代謝']] },
    { id: 't-blood', lv: 4, title: '血液と免疫の用語', from: [['w', 4, '用語：血液と免疫']] },
    { id: 't-inf', lv: 4, title: '感染と微生物の用語', from: [['w', 4, '用語：感染と微生物']] },
    { id: 't-skin', lv: 4, title: '皮膚・目・耳の用語', from: [['w', 4, '用語：皮膚'], ['w', 4, '用語：目と耳']] },
    { id: 't-path', lv: 4, title: '病気の一般語', from: [['w', 4, '用語：病気の一般語']] },
    { id: 't-drug', lv: 4, title: '薬と手術の用語', from: [['w', 4, '用語：薬'], ['w', 4, '用語：手術と処置']] },
    { id: 't-test', lv: 4, title: '検査と画像の用語', from: [['w', 4, '用語：検査と画像']] },
    { id: 't-birth', lv: 4, title: '妊娠・出産・小児の用語', from: [['w', 4, '用語：妊娠・出産・小児']] },
    { id: 't-dept', lv: 4, title: '診療科と医療者', from: [['w', 4, '用語：診療科と医療者']] },
    { id: 't-pre', lv: 4, title: '語源：接頭辞', from: [['w', 4, '語源：接頭辞']] },
    { id: 't-suf', lv: 4, title: '語源：接尾辞', from: [['w', 4, '語源：接尾辞']] },
    { id: 't-root', lv: 4, title: '語源：臓器を表す語根', from: [['w', 4, '語源：臓器を表す語根']] },
    { id: 'd-cv', lv: 4, title: '病名：循環器', from: [['w', 4, '病名：循環器']] },
    { id: 'd-resp', lv: 4, title: '病名：呼吸器', from: [['w', 4, '病名：呼吸器']] },
    { id: 'd-gi', lv: 4, title: '病名：消化器', from: [['w', 4, '病名：消化管'], ['w', 4, '病名：肝胆膵']] },
    { id: 'd-renal', lv: 4, title: '病名：腎・泌尿器', from: [['w', 4, '病名：腎・泌尿器']] },
    { id: 'd-endo', lv: 4, title: '病名：内分泌・代謝', from: [['w', 4, '病名：内分泌・代謝']] },
    { id: 'd-blood', lv: 4, title: '病名：血液', from: [['w', 4, '病名：血液']] },
    { id: 'd-imm', lv: 4, title: '病名：膠原病・アレルギー', from: [['w', 4, '病名：膠原病・アレルギー']] },
    { id: 'd-inf', lv: 4, title: '病名：感染症', from: [['w', 4, '病名：感染症']] },
    { id: 'd-neuro', lv: 4, title: '病名：神経', from: [['w', 4, '病名：神経']] },
    { id: 'd-psy', lv: 4, title: '病名：精神', from: [['w', 4, '病名：精神']] },
    { id: 'd-ped', lv: 4, title: '病名：小児', from: [['w', 4, '病名：小児']] },
    { id: 'd-ob', lv: 4, title: '病名：産婦人科', from: [['w', 4, '病名：産婦人科']] },
    { id: 'd-orth', lv: 4, title: '病名：整形外科', from: [['w', 4, '病名：整形外科']] },
    { id: 'd-skin', lv: 4, title: '病名：皮膚・眼・耳鼻', from: [['w', 4, '病名：皮膚・眼・耳鼻']] },
    { id: 'd-onc', lv: 4, title: '腫瘍の用語', from: [['w', 4, '用語：腫瘍']] },
    { id: 'd-er', lv: 4, title: '救急・外傷・中毒', from: [['w', 4, '用語：救急・外傷・中毒']] },
    { id: 'g-sym', lv: 4, title: '症状の医学用語', from: [['w', 4, '用語：日常語と医学用語'], ['w', 4, '用語：症状の言い方']] },
    { id: 'g-verb', lv: 4, title: '医療でよく使う動詞', from: [['w', 4, '用語：医療でよく使う動詞'], ['w', 4, '用語：医療でよく使う動詞2']] },
    { id: 'g-adj', lv: 4, title: '医療でよく使う形容詞と略語', from: [['w', 4, '用語：医療でよく使う形容詞'], ['w', 4, '用語：略語']] },
    { id: 'g-soc', lv: 4, title: '社会医学と倫理', from: [['w', 4, '用語：社会医学と倫理']] },
    { id: 'g-phys', lv: 4, title: '生理と生化学', from: [['w', 4, '用語：生理と生化学']] },
    { id: 'g-part', lv: 4, title: '体の部位（医学用語）', from: [['w', 4, '用語：体の部位（医学用語）']] },
    { id: 'g-care', lv: 4, title: '看護とケア', from: [['w', 4, '用語：看護とケア']] }
  ];

  var cases = {
    stroke: { who: 'リンダさん', age: '急に倒れた夫ロバートさん（68歳）の妻', face: 3, intro: '観光中の夫の様子がおかしいと、奥さんが駆け込んできました。',
      end: '頭部CTで出血はなく、脳梗塞と考えて脳卒中チームがすぐに治療を始めました。発症時刻がわかっていたのが決め手でした。', steps: [
      { t: 'hear', en: 'My husband suddenly couldn\'t move his right arm, and his speech is slurred.', q: 'リンダさんは何と言った？', o: [
        ['夫が急に右腕を動かせなくなり、呂律が回らない', true], ['夫が右腕を骨折した', false], ['夫の話し方はいつもどおりだ', false]] },
      { t: 'say', q: '脳卒中でいちばん大事な質問', o: [
        ['When was he last seen normal?', true, '最終健常確認時刻。治療できるかどうかを決める、最重要の情報です。'],
        ['What did he have for lunch?', false, '昼ごはんの中身は、いまはあとまわしです。'],
        ['Is he always this quiet?', false, '性格の話ではありません。']] },
      { t: 'hear', en: 'About forty minutes ago. He was fine at lunch.', q: 'どういう意味？', o: [
        ['40分ほど前。昼食のときは普通だった', true], ['40時間前から様子がおかしい', false], ['昼食を食べていない', false]] },
      { t: 'say', q: '治療の前に、薬を確認しよう', o: [
        ['Does he take any blood thinners?', true, '抗凝固薬の有無は、治療法の選択に直結します。'],
        ['Does he like to drink tea?', false, 'お茶の好みは関係ありません。'],
        ['Is he a good husband?', false, 'それはお二人の問題です。']] },
      { t: 'hear', en: 'No, he only takes something for his blood pressure.', q: 'どういう意味？', o: [
        ['抗凝固薬は飲んでおらず、血圧の薬だけ', true], ['血液をサラサラにする薬を飲んでいる', false], ['薬は何も飲んでいない', false]] },
      { t: 'say', q: '次の一手', o: [
        ['We need a CT scan of his head right away.', true, 'まず出血を除外。時間との勝負です。'],
        ['Let\'s wait and see if he gets better.', false, '様子を見ている間に、治療のチャンスが失われます。'],
        ['Please take him back to the hotel to rest.', false, 'ホテルに帰すのは危険です。']] },
      { t: 'hear', en: 'Is he going to be okay?', q: 'リンダさんは何を聞いている？', o: [
        ['夫は大丈夫なのか', true], ['いつ帰れるのか', false], ['どこで待てばいいのか', false]] },
      { t: 'say', q: '不安な家族に', o: [
        ['We\'re moving as fast as we can. With strokes, every minute counts.', true, '急いで動いていることと、その理由を伝えました。'],
        ['He\'ll definitely be fine.', false, '約束できないことは言わないようにしましょう。'],
        ['I don\'t know. Please sit down.', false, '突き放された印象を与えてしまいます。']] }
    ] },
    child: { who: 'アヴァちゃんのお母さん', age: '1歳の娘がけいれんした', face: 5, intro: 'ぐったりした1歳の女の子を抱いて、お母さんが来ました。',
      end: 'お熱以外に異常はなく、単純型の熱性けいれんと考えました。お母さんは落ち着いて帰宅しました。', steps: [
      { t: 'hear', en: 'My daughter had a seizure at home. She was shaking all over.', q: 'お母さんは何と言った？', o: [
        ['娘が家でけいれんして、全身がふるえていた', true], ['娘が家で転んで頭を打った', false], ['ふるえていたのはお母さん自身', false]] },
      { t: 'say', q: '最初に確認したいこと', o: [
        ['How long did the shaking last?', true, 'けいれんの持続時間は、まず聞くべき情報です。'],
        ['Why did you let her shake?', false, 'お母さんを責める言い方になっています。'],
        ['Is she your first child?', false, 'いま必要な情報ではありません。']] },
      { t: 'hear', en: 'About two minutes. Now she\'s sleepy, but she\'s crying.', q: 'どういう意味？', o: [
        ['2分ほど。今は眠そうだが泣いている', true], ['20分以上続いた', false], ['今もふるえている', false]] },
      { t: 'say', q: '原因を探る質問', o: [
        ['Has she had a fever today?', true, '熱の有無で、熱性けいれんかどうかを考えます。'],
        ['Has she been to school today?', false, '1歳なので、学校にはまだ行っていません。'],
        ['Did she eat too much candy?', false, 'お菓子の食べすぎではけいれんしません。']] },
      { t: 'hear', en: 'Yes. It was thirty-nine point five this morning.', q: 'どういう意味？', o: [
        ['今朝39.5度あった', true], ['今朝は熱がなかった', false], ['体重が39.5キロ', false]] },
      { t: 'say', q: '見立てを伝えよう', o: [
        ['This looks like a febrile seizure. They\'re common in young children and usually not dangerous.', true, 'よくあることで、多くは心配いらないと伝えて安心してもらえました。'],
        ['This is definitely epilepsy.', false, '1回の熱性けいれんで、てんかんとは決めつけられません。'],
        ['Febrile seizures are always very dangerous.', false, '必要以上にこわがらせてしまいました。']] },
      { t: 'hear', en: 'What should I do if it happens again?', q: 'お母さんの質問は？', o: [
        ['また起きたらどうすればいいか', true], ['また来てもいいか', false], ['薬はいつ飲ませるか', false]] },
      { t: 'say', q: '家でできることを伝えよう', o: [
        ['Lay her on her side and time it. If it lasts more than five minutes, call an ambulance.', true, '横向きに寝かせて時間を測り、5分以上なら救急車。お手本どおりです。'],
        ['Put something in her mouth so she doesn\'t bite her tongue.', false, '口に物を入れるのは危険です。してはいけません。'],
        ['Hold her down as tightly as you can.', false, '押さえつけるとけがにつながります。']] }
    ] },
    ankle: { who: 'エマさん', age: '26歳・旅行者', face: 1, intro: '神社の観光中にけがをした旅行者が来ました。',
      end: 'レントゲンで骨折はなく、捻挫でした。シーネで固定して帰宅です。', steps: [
      { t: 'say', q: '最初のひとこと', o: [
        ['Hello, I\'m Dr. Sato. What brings you in today?', true, 'あいさつと名乗り、来院理由をたずねる。完璧です。'],
        ['What\'s wrong with you?', false, '「あなた、どこがおかしいの？」と聞こえて失礼です。'],
        ['Please wait here for a moment.', false, '来たばかりの患者さんを待たせてしまいました。']] },
      { t: 'hear', en: 'I twisted my ankle on the stairs at the shrine.', q: 'エマさんは何と言った？', o: [
        ['神社の階段で足首をひねった', true], ['神社の階段から落ちて頭を打った', false], ['足首を切ってしまった', false]] },
      { t: 'say', q: 'いつのことか聞こう', o: [
        ['When did it happen?', true, 'いつ起きたかを聞く基本の一文です。'],
        ['Do you smoke?', false, 'いまは足首の話をしています。'],
        ['Take a deep breath.', false, '深呼吸をお願いする場面ではありません。']] },
      { t: 'hear', en: 'About an hour ago. I can\'t put weight on my foot.', q: 'どういう意味？', o: [
        ['1時間ほど前。足に体重をかけられない', true], ['1時間ほど前。体重を量ってほしい', false], ['1時間前までは歩けていた', false]] },
      { t: 'say', q: '足首をさわって診察したい', o: [
        ['I\'m going to touch your ankle. Tell me if it hurts.', true, '何をするか先に伝え、痛かったら教えてもらう。やさしい診察です。'],
        ['Open your mouth and say "ah."', false, '足首のけがで喉を見られて、エマさんは困っています。'],
        ['Squeeze my fingers as hard as you can.', false, '握力の確認は、いま知りたいことではありません。']] },
      { t: 'hear', en: 'Ouch! Right there, on the outside.', q: 'どこが痛い？', o: [
        ['外側のそこが痛い', true], ['内側が痛い', false], ['痛くない', false]] },
      { t: 'say', q: '骨折がないか確かめよう', o: [
        ['We\'ll take an X-ray to check for a fracture.', true, '検査の目的までひとことで伝えられました。'],
        ['You have pneumonia.', false, '足首のけがで肺炎と言われて、エマさんは目を丸くしています。'],
        ['Please don\'t eat or drink anything.', false, 'いまは絶食にする理由がありません。']] }
    ] },
    fever: { who: 'リアムさん', age: '20歳・留学生', face: 2, intro: '熱と咳がつらそうな留学生が来ました。',
      end: '胸の音はきれいで、酸素も十分。かぜと考えて、アレルギーのない薬で帰宅です。', steps: [
      { t: 'say', q: '最初のひとこと', o: [
        ['Hi, I\'m Dr. Mori. How can I help you today?', true, '名乗って、どうしたかをたずねる。ばっちりです。'],
        ['Show me your passport.', false, '入国審査ではありません。'],
        ['Lie down on the bed and take off your clothes.', false, 'いきなりすぎて、リアムさんが固まっています。']] },
      { t: 'hear', en: 'I\'ve had a fever and a bad cough since Monday.', q: 'リアムさんは何と言った？', o: [
        ['月曜から熱とひどい咳がある', true], ['月曜に熱が下がった', false], ['月曜から咳だけが出ている', false]] },
      { t: 'say', q: '薬を出す前に、必ず確認すること', o: [
        ['Do you have any allergies to medications?', true, '薬のアレルギーの確認。大事です。'],
        ['Do you have any brothers or sisters?', false, '兄弟の有無は、いま必要ありません。'],
        ['Do you have any money?', false, 'お金の話から入るのはやめましょう。']] },
      { t: 'hear', en: 'Yes, I\'m allergic to penicillin. I get a rash.', q: 'どういう意味？', o: [
        ['ペニシリンのアレルギーで、発疹が出る', true], ['ペニシリンがよく効く', false], ['発疹が出たので来た', false]] },
      { t: 'say', q: '胸の音を聴きたい', o: [
        ['I\'m going to listen to your chest. Take a deep breath.', true, '何をするか伝えて、深呼吸してもらう。いい流れです。'],
        ['Please say "ah" five times.', false, '5回も「あー」と言わされて、リアムさんは不思議そうです。'],
        ['Squeeze my fingers.', false, '胸の音を聴く場面です。']] },
      { t: 'hear', en: 'Is it serious, doctor?', q: 'リアムさんは何を聞いている？', o: [
        ['重い病気かどうか', true], ['痛い検査かどうか', false], ['費用がいくらか', false]] },
      { t: 'say', q: '安心させつつ、念のため確認しよう', o: [
        ['It looks like a cold, but let\'s check your oxygen level to be sure.', true, '見立てを伝えたうえで、確認の検査を説明。安心してもらえました。'],
        ['Don\'t worry, it\'s probably cancer.', false, '「心配しないで、たぶんがんです」は、心配しかありません。'],
        ['I have no idea.', false, '正直すぎて、リアムさんが不安になっています。']] }
    ] },
    chest: { who: 'ジョージさん', age: '62歳', face: 3, intro: '胸をおさえた男性が、奥さんに連れられて来ました。',
      end: '心電図でST上昇。すぐに循環器の先生を呼び、カテーテル治療へ。早い対応でした。', steps: [
      { t: 'hear', en: 'I have a crushing pain in my chest.', q: 'ジョージさんの訴えは？', o: [
        ['押しつぶされるような胸の痛み', true], ['胸がかゆい', false], ['胸をぶつけた', false]] },
      { t: 'say', q: 'いつからか聞こう', o: [
        ['When did the pain start?', true, '発症時刻は胸痛でいちばん大事な情報のひとつです。'],
        ['Is it a nice pain?', false, '「いい痛みですか？」という痛みはありません。'],
        ['Do you like sports?', false, '趣味の話はあとにしましょう。']] },
      { t: 'hear', en: 'About thirty minutes ago, while I was shoveling snow.', q: 'いつ、何をしていた？', o: [
        ['30分前、雪かきをしているとき', true], ['30日前、雪で滑ったとき', false], ['30分前、寝ているとき', false]] },
      { t: 'say', q: '痛みが広がるか聞こう', o: [
        ['Does the pain go anywhere else?', true, '放散痛の確認。お手本どおりです。'],
        ['Does the pain have a name?', false, '痛みに名前はありません。'],
        ['Did you eat any snow?', false, '雪は食べていないと思います。']] },
      { t: 'hear', en: 'Yes, to my left arm and jaw. And I\'m sweating a lot.', q: 'どういう意味？', o: [
        ['左腕と顎に広がって、汗がたくさん出ている', true], ['左腕と顎を骨折した', false], ['汗はかいていない', false]] },
      { t: 'say', q: 'すぐにやるべき検査は？', o: [
        ['We\'re going to do an ECG right now.', true, '10分以内の心電図。完璧な判断です。'],
        ['Come back next week if it continues.', false, '来週では間に合わないかもしれません。'],
        ['Take this sleeping pill and rest.', false, '眠っている場合ではありません。']] },
      { t: 'hear', en: 'Am I having a heart attack?', q: 'ジョージさんは何を心配している？', o: [
        ['心筋梗塞（心臓発作）ではないか', true], ['心臓が止まったのではないか', false], ['熱中症ではないか', false]] },
      { t: 'say', q: 'こわがらせず、正直に答えよう', o: [
        ['It\'s possible. We\'re checking your heart right now so we can treat you quickly.', true, '可能性を正直に伝えつつ、すぐに動いていると安心させました。'],
        ['Yes. You\'re going to die.', false, 'ジョージさんの顔が真っ青です。'],
        ['No, it\'s just stress.', false, '検査の前に決めつけるのは危険です。']] }
    ] },
    belly: { who: 'ソフィアさん', age: '24歳', face: 4, intro: '右下腹部の痛みで、ソフィアさんが歩いて来ました。',
      end: 'エコーで虫垂の腫れ。外科の先生に相談して、虫垂炎の手術になりました。', steps: [
      { t: 'hear', en: 'The pain started around my belly button, and now it\'s in the lower right.', q: '痛みはどう変わった？', o: [
        ['へその周りから右下に移った', true], ['右下からへその周りに移った', false], ['ずっと左下が痛い', false]] },
      { t: 'say', q: '若い女性の腹痛で、必ず確認すること', o: [
        ['Is there any chance you could be pregnant?', true, '妊娠の可能性の確認。検査や薬を選ぶ前に必須です。'],
        ['Are you married?', false, '結婚しているかどうかと、妊娠の可能性は別の話です。'],
        ['How old is your boyfriend?', false, 'それは診察に関係ありません。']] },
      { t: 'hear', en: 'I don\'t think so. My last period was two weeks ago.', q: 'どういう意味？', o: [
        ['可能性は低いと思う。最後の生理は2週間前', true], ['妊娠2週目だと思う', false], ['生理が2週間続いている', false]] },
      { t: 'say', q: 'お腹を診察しよう', o: [
        ['I\'m going to press on your stomach. Tell me if it hurts.', true, '先に伝えてから押す。安心して診察を受けてもらえます。'],
        ['Follow my finger with your eyes.', false, 'お腹の痛みで目の動きを見ても、わかりません。'],
        ['Can you wiggle your ears?', false, '耳を動かせる人は少ないです。']] },
      { t: 'hear', en: 'Ouch! It hurts more when you let go!', q: 'どういう意味？', o: [
        ['押した手を離すと、もっと痛い', true], ['押されるとくすぐったい', false], ['押すのをやめてほしいだけ', false]] },
      { t: 'say', q: '次の方針を伝えよう', o: [
        ['We\'ll do a blood test and an ultrasound. Please don\'t eat or drink anything for now.', true, '検査と絶飲食。手術になるかもしれない場面での、正しい指示です。'],
        ['Eat something and wait in the lobby.', false, '手術になったら、食べたものが問題になります。'],
        ['Take a painkiller and go home.', false, '帰すにはまだ早すぎます。']] }
    ] },
    family: { who: 'メアリーさん', age: '肺炎で入院するお父さんの娘', face: 5, intro: '入院が決まった高齢男性の娘さんに、病状を説明します。',
      end: 'メアリーさんは「父と話してみます」と言いました。気持ちに寄りそった説明でした。', steps: [
      { t: 'say', q: '説明のはじめに', o: [
        ['What do you already know about your father\'s condition?', true, 'まず相手がどこまで知っているかを聞く。悪い知らせを伝えるときの基本です。'],
        ['Sign here, please.', false, '何も説明せずにサインを求めるのは、同意とは言えません。'],
        ['Your father is very old, so this is normal.', false, '年のせいで片づけられて、メアリーさんは傷ついています。']] },
      { t: 'hear', en: 'They told me he has pneumonia, but I don\'t understand why he needs to stay.', q: 'メアリーさんの気持ちは？', o: [
        ['肺炎とは聞いたが、なぜ入院が必要かわからない', true], ['肺炎ではないと思っている', false], ['すぐに入院させてほしい', false]] },
      { t: 'say', q: '入院の理由を伝えよう', o: [
        ['The infection is in both of his lungs, and his oxygen level is low, so we\'d like to admit him.', true, '理由を具体的に、わかる言葉で伝えられました。'],
        ['Because we have empty beds.', false, 'ベッドが空いているから、は理由になりません。'],
        ['Because I said so.', false, '「わたしがそう言ったから」は通用しません。']] },
      { t: 'hear', en: 'How long will he be in the hospital?', q: '何を聞かれた？', o: [
        ['入院の期間', true], ['入院の費用', false], ['面会の時間', false]] },
      { t: 'say', q: '見通しを伝えよう', o: [
        ['Probably about a week, but it depends on how he responds to treatment.', true, '目安を伝えつつ、変わりうることも説明。誠実です。'],
        ['Forever.', false, 'メアリーさんが泣きそうです。'],
        ['Exactly seven days. I promise.', false, '経過は約束できません。']] },
      { t: 'hear', en: 'If he gets worse, what will you do?', q: 'メアリーさんの質問は？', o: [
        ['悪くなったら、どうするのか', true], ['いつよくなるのか', false], ['ほかの病院に移れるか', false]] },
      { t: 'say', q: '大事な話を、本人の意思を大切にしながら', o: [
        ['We may need to talk about a breathing machine. What do you think he would want?', true, '本人ならどう望むかを一緒に考える。とてもよい問いかけです。'],
        ['Nothing. He is too old.', false, '一方的に治療をあきらめる言い方は、してはいけません。'],
        ['We\'ll decide everything without you.', false, '家族を置き去りにしてしまいました。']] }
    ] },
    wound: { who: 'ノアさん', age: '35歳・出張中', face: 6, intro: '手のひらの傷を縫い終わったノアさんが、帰る前に質問しています。',
      end: 'ノアさんは安心してホテルに帰りました。わかりやすい帰宅説明でした。', steps: [
      { t: 'say', q: '傷の手当ての説明', o: [
        ['Keep the wound clean and dry for two days.', true, 'してほしいことを、期間つきで伝えられました。'],
        ['Lick the wound every hour.', false, 'なめると感染のもとになります。'],
        ['Show the wound to everyone.', false, 'みんなに見せる必要はありません。']] },
      { t: 'hear', en: 'Can I take a shower?', q: 'ノアさんの質問は？', o: [
        ['シャワーを浴びてもいいか', true], ['お風呂の場所はどこか', false], ['泳いでもいいか', false]] },
      { t: 'say', q: 'シャワーについて答えよう', o: [
        ['You can shower after two days, but don\'t soak it in a bath.', true, 'できることと、避けてほしいことの両方を伝えました。'],
        ['Never shower again.', false, 'それは困ります。'],
        ['Sure, go swimming today!', false, '今日のプールはやめておきましょう。']] },
      { t: 'hear', en: 'When do the stitches come out?', q: '何を聞かれた？', o: [
        ['いつ抜糸するか', true], ['いつ縫うか', false], ['いつ仕事に戻れるか', false]] },
      { t: 'say', q: '抜糸について', o: [
        ['In about a week. You can have them removed at a clinic near your hotel.', true, '時期と、どこで抜けるかまで伝えられました。'],
        ['Take them out yourself tonight.', false, '自分で抜くのは危ないです。'],
        ['They never come out.', false, '一生このままではありません。']] },
      { t: 'hear', en: 'What should I watch out for?', q: 'ノアさんの質問は？', o: [
        ['何に気をつければいいか', true], ['何を見に行けばいいか', false], ['何時に来ればいいか', false]] },
      { t: 'say', q: 'すぐに戻ってきてほしいサインを伝えよう', o: [
        ['Come back right away if it gets red or swollen, or if you have a fever.', true, '再受診の目安を具体的に伝える。帰宅説明でいちばん大事なところです。'],
        ['Nothing at all. Bye!', false, '何かあったとき、ノアさんが困ってしまいます。'],
        ['Watch out for ghosts.', false, 'おばけは傷と関係ありません。']] }
    ] }
  };
  return { units: units, cases: cases };
})();
