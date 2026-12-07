/* 国試用の効果音。専門医アプリ（SND_A〜C）とは作りから変えてある：
   和の5音（民謡の「律」の音階 D E G A B）を、琴をつま弾くような短い音＋前打ちの装飾音で鳴らし、
   打点には拍子木のような乾いた木の音を使う。音色パック（ベル・マリンバ…）はそのまま効く */
var YO = [293.66, 329.63, 392.00, 440.00, 493.88,
          587.33, 659.25, 783.99, 880.00, 987.77,
          1174.66, 1318.51, 1567.98];
function yo(i){ return YO[Math.min(YO.length-1, Math.max(0, i))]; }
/* 琴の爪弾き：すぐ上の音から滑り込む装飾音を一瞬鳴らしてから本音 */
function pluck(i, t, v, d){
  tone(yo(i+1), t, {dur:0.05, vol:v*0.35, wet:0.2});
  tone(yo(i), t+0.03, {dur:d||0.4, vol:v, wet:0.8});
}
/* 拍子木：高めの短いノイズを2つ */
function clack(t, v){ noise(t, {f:1900, q:6, dur:0.035, vol:v||0.2, wet:0.25}); }
var SND_K = {
  /* 正解：拍子木→下から3音で跳ね上がり、5度で止める */
  correct: function(){
    clack(0, 0.22);
    pluck(2, 0.02, 0.40, 0.18);
    pluck(4, 0.10, 0.42, 0.20);
    tone(yo(7), 0.19, {dur:0.6, vol:0.36, wet:1.1});
    tone(yo(5), 0.19, {dur:0.6, vol:0.22, wet:1.1});
  },
  /* 不正解：都節の半音（ミ→ファの陰り）を下に向けて2音、低く置く */
  wrong: function(){
    clack(0, 0.12);
    tone(349.23, 0.00, {dur:0.24, vol:0.36, parts:[[1,1],[2,0.15]]});
    tone(329.63, 0.13, {dur:0.50, vol:0.34, parts:[[1,1],[2,0.12]], drop:0.92});
  },
  /* コンボ：段が上がるほど音数が増える上行の連打（最高段は和音でしめる） */
  combo: function(step){
    var s = Math.min(4, Math.max(0, step||0)), base = [0,2,3,5,5][s];
    clack(0, 0.16); clack(0.05, 0.12);
    for(var k=0;k<=Math.min(4,s+1);k++) tone(yo(base+k), 0.04+k*0.055, {dur:0.28, vol:0.40-k*0.02, wet:0.7});
    if(s>=4){ tone(yo(10), 0.34, {dur:1.0, vol:0.28, wet:1.4}); tone(yo(7), 0.34, {dur:1.0, vol:0.22, wet:1.4}); }
  },
  /* コンボ途切れ：弦をはじいて音程がしぼむ */
  broke: function(){
    tone(yo(7), 0, {dur:0.55, vol:0.40, drop:0.5, parts:[[1,1],[2,0.2]]});
    clack(0.02, 0.14);
  },
  /* 合格：律の音階を一気にかき鳴らす（箏の流し爪）→ 主音の和音 */
  pass: function(){
    for(var k=0;k<8;k++) tone(yo(k+2), k*0.045, {dur:0.35, vol:0.30, wet:0.9});
    tone(yo(5), 0.42, {dur:1.6, vol:0.32, wet:1.3}); tone(yo(7), 0.42, {dur:1.6, vol:0.26, wet:1.3}); tone(yo(10), 0.42, {dur:1.6, vol:0.22, wet:1.3});
    clack(0, 0.2); clack(0.4, 0.2);
  },
  /* 不合格：都節の下行で静かに沈む */
  fail: function(){
    [440.00, 349.23, 329.63, 246.94].forEach(function(f,i){ tone(f, i*0.16, {dur:0.6+i*0.15, vol:0.34, parts:[[1,1],[2,0.12]]}); });
  },
  /* 購入：拍子木2打＋高い2音 */
  buy: function(){
    clack(0, 0.18); clack(0.07, 0.16);
    tone(yo(8), 0.06, {dur:0.18, vol:0.34}); tone(yo(10), 0.13, {dur:0.5, vol:0.30, wet:1.1});
  }
};
