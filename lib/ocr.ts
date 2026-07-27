// 학생증 OCR 판독 + 학교/이름 대조 유틸 (브라우저 전용, Tesseract.js 사용)
//
// 이미지가 서버로 전송되지 않고 사용자의 브라우저에서 직접 판독됩니다.
// tesseract.js는 최초 실행 시 워커/언어데이터(kor+eng)를 CDN에서 내려받습니다.

import Tesseract from "tesseract.js";

export type OcrProgress = (ratio: number) => void; // 0~1

export type StudentIdCheck = {
  rawText: string; // OCR로 읽어낸 원본 텍스트
  ocrConfidence: number; // Tesseract 평균 신뢰도 (0~100)
  schoolMatched: boolean; // 선택한 학교명이 학생증에서 확인됨
  schoolMatchRatio: number; // 학교명 일치 정도 (0~1)
  nameMatched: boolean; // 로그인 사용자 이름이 학생증에서 확인됨
  passed: boolean; // 최종 판단 (통과 여부)
  reason: string; // 판단 사유 (사용자 안내용)
};

// 한글/영문/숫자만 남기고 공백·특수문자 제거해 비교를 안정화
function normalize(s: string): string {
  return s.replace(/[^0-9a-zA-Z가-힣]/g, "");
}

// "서울고등학교" → "서울고" 처럼 흔한 접미사를 떼어 축약형도 비교 대상에 포함
function schoolNameVariants(name: string): string[] {
  const base = normalize(name);
  const variants = new Set<string>([base]);
  const suffixes = ["등학교", "학교", "고등학교", "중학교", "초등학교"];
  for (const suf of suffixes) {
    if (base.endsWith(suf) && base.length > suf.length) {
      variants.add(base.slice(0, base.length - suf.length));
    }
  }
  return [...variants].filter((v) => v.length >= 2);
}

// 두 문자열의 문자 단위 부분일치 비율 (target의 문자 중 몇 %가 원문에 순서대로 존재하는지)
function containsRatio(haystack: string, needle: string): number {
  if (!needle) return 0;
  if (haystack.includes(needle)) return 1;
  // OCR 오탐을 감안한 느슨한 일치: needle의 각 문자가 haystack에 순서대로 나타나는지
  let idx = 0;
  let hit = 0;
  for (const ch of needle) {
    const found = haystack.indexOf(ch, idx);
    if (found >= 0) {
      hit += 1;
      idx = found + 1;
    }
  }
  return hit / needle.length;
}

export type StudentIdInput = {
  image: string | File | Blob; // data URL, 객체 URL 또는 파일
  schoolName: string; // 선택한 학교명
  userName: string; // 로그인 사용자 이름 (필수 대조)
  onProgress?: OcrProgress;
};

// 학교명 통과 판정 기준 (부분일치 비율)
const SCHOOL_PASS_THRESHOLD = 0.8;

export async function verifyStudentId({
  image,
  schoolName,
  userName,
  onProgress,
}: StudentIdInput): Promise<StudentIdCheck> {
  const { data } = await Tesseract.recognize(image, "kor+eng", {
    logger: (m) => {
      if (m.status === "recognizing text" && onProgress) {
        onProgress(m.progress);
      }
    },
  });

  const rawText = data.text ?? "";
  const ocrConfidence = typeof data.confidence === "number" ? data.confidence : 0;
  const normText = normalize(rawText);

  // 학교명 대조: 여러 축약형 중 가장 높은 일치율 사용
  const variants = schoolNameVariants(schoolName);
  let schoolMatchRatio = 0;
  for (const v of variants) {
    schoolMatchRatio = Math.max(schoolMatchRatio, containsRatio(normText, v));
  }
  const schoolMatched = schoolMatchRatio >= SCHOOL_PASS_THRESHOLD;

  // 이름 대조: 로그인 사용자 이름이 학생증에 그대로 있어야 함
  const normName = normalize(userName);
  const nameMatched = normName.length >= 2 && normText.includes(normName);

  // 최종 판단
  let passed = false;
  let reason = "";

  if (normText.length < 4) {
    reason =
      "학생증에서 글자를 거의 읽지 못했습니다. 이름·학교명이 선명하게 보이도록 밝은 곳에서 다시 촬영해주세요.";
  } else if (!schoolMatched && !nameMatched) {
    reason = `학생증에서 '${schoolName}' 학교명과 '${userName}' 이름을 모두 확인하지 못했습니다. 선택한 학교와 로그인 이름을 확인하고 다시 촬영해주세요.`;
  } else if (!schoolMatched) {
    reason = `이름은 확인했지만 '${schoolName}' 학교명을 확인하지 못했습니다. 학교명이 선명하게 보이도록 다시 촬영해주세요.`;
  } else if (!nameMatched) {
    reason = `학교명은 확인했지만 로그인 이름 '${userName}'을 확인하지 못했습니다. 프로필 이름과 학생증 이름이 같은지 확인해주세요.`;
  } else {
    passed = true;
    reason = "학생증에서 학교명과 이름이 모두 확인되었습니다.";
  }

  return {
    rawText,
    ocrConfidence,
    schoolMatched,
    schoolMatchRatio,
    nameMatched,
    passed,
    reason,
  };
}
