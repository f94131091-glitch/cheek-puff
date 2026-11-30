// exercises.js — 各動作的幾何比例計算（不碰計數狀態，回傳正規化後的 A 值）

export const LM = Object.freeze({
  noseTip: 1,
  upperLipIn: 13,
  lowerLipIn: 14,
  eyeOuterRight: 33,
  mouthLeft: 61,
  cheekRightLower: 205,
  faceLeft: 234,
  eyeOuterLeft: 263,
  mouthRight: 291,
  cheekLeftLower: 425,
  faceRight: 454,
});

function dist2D(a, b, w = 1, h = 1) {
  return Math.hypot((a.x - b.x) * w, (a.y - b.y) * h);
}

// 單側鼓腮共用計算（和豚鼓鼓）
function measureCheekPuff(lm, cheekIndex, w = 1, h = 1) {
  const leftEye = lm[LM.eyeOuterLeft];
  const rightEye = lm[LM.eyeOuterRight];
  const nose = lm[LM.noseTip];
  const cheek = lm[cheekIndex];

  // 1. 兩眼外眼角距離（比例尺）
  const eyeDist = dist2D(leftEye, rightEye, w, h);
  if (eyeDist === 0) return 0;

  // 2. 兩眼中心點（位於頭部旋轉軸心，轉頭時比鼻尖穩定）
  const midX = (leftEye.x + rightEye.x) / 2;
  const midY = (leftEye.y + rightEye.y) / 2;
  const midZ = ((leftEye.z || 0) + (rightEye.z || 0)) / 2;

  // 3. 防歪頭、防轉頭：頭歪斜超過約 10 度或明顯轉頭時直接回傳 0（不計分）
  const isTilted = Math.abs((leftEye.y - rightEye.y) * h) / eyeDist > 0.18;
  const isTurned = Math.abs((nose.x - midX) * w) / eyeDist > 0.22;
  if (isTilted || isTurned) return 0;

  // 4. 結合「2D 臉頰外擴距離」與「Z 軸向前凸出深度」（MediaPipe 中 Z 越小代表越靠近鏡頭）
  const dist2DCheek = Math.hypot((cheek.x - midX) * w, (cheek.y - midY) * h) / eyeDist;
  const forwardProtrusion = Math.max(0, midZ - (cheek.z || 0));

  return dist2DCheek + forwardProtrusion * 2.0;
}

export const EXERCISES = Object.freeze({
  // 章魚吸盤（嘟嘴）：嘴角寬度 ÷ 臉寬（用力時數值變小）
  pucker: {
    name: "章魚吸盤（嘟嘴）",
    measure(lm, w = 1, h = 1) {
      const faceW = dist2D(lm[LM.faceLeft], lm[LM.faceRight], w, h);
      if (faceW === 0) return 0;
      return dist2D(lm[LM.mouthLeft], lm[LM.mouthRight], w, h) / faceW;
    },
  },

  // 我是演唱家（張大嘴）：上下唇內緣距離 ÷ 臉寬
  mouthOpen: {
    name: "我是演唱家（張大嘴）",
    measure(lm, w = 1, h = 1) {
      const faceW = dist2D(lm[LM.faceLeft], lm[LM.faceRight], w, h);
      if (faceW === 0) return 0;
      return dist2D(lm[LM.upperLipIn], lm[LM.lowerLipIn], w, h) / faceW;
    },
  },

  // 露齒微笑：嘴角寬度 ÷ 臉寬（用力時數值變大）
  smile: {
    name: "露齒微笑",
    measure(lm, w = 1, h = 1) {
      const faceW = dist2D(lm[LM.faceLeft], lm[LM.faceRight], w, h);
      if (faceW === 0) return 0;
      return dist2D(lm[LM.mouthLeft], lm[LM.mouthRight], w, h) / faceW;
    },
  },

  // 和豚鼓鼓（左臉頰）
  leftCheek: {
    name: "和豚鼓鼓（左臉頰）",
    measure(lm, w = 1, h = 1) {
      return measureCheekPuff(lm, LM.cheekLeftLower, w, h);
    },
  },

  // 和豚鼓鼓（右臉頰）
  rightCheek: {
    name: "和豚鼓鼓（右臉頰）",
    measure(lm, w = 1, h = 1) {
      return measureCheekPuff(lm, LM.cheekRightLower, w, h);
    },
  },
});
