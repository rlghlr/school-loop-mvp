"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/contexts/StoreContext";
import { Shield, Camera, Lock, Check } from "@/components/icons";
import { verifyStudentId, type StudentIdCheck } from "@/lib/ocr";
import Link from "next/link";

type School = {
  code: string;
  officeCode: string;
  name: string;
  office: string;
  kind: string;
  region: string;
  address: string;
  foundation: string;
  homepage: string | null;
};

export default function BadgePage() {
  const { currentUser, verifyCurrentUser } = useStore();
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);
  const [schoolSearch, setSchoolSearch] = useState<string>("");
  const [results, setResults] = useState<School[]>([]);
  const [searching, setSearching] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string>("");
  const [fileUrl, setFileUrl] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [consentChecked, setConsentChecked] = useState<boolean>(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [verifyProgress, setVerifyProgress] = useState<number>(0);
  const [verifyStage, setVerifyStage] = useState<string>("");
  const [ocrError, setOcrError] = useState<string>("");
  const [ocrResult, setOcrResult] = useState<StudentIdCheck | null>(null);
  const [verifiedSuccess, setVerifiedSuccess] = useState<boolean>(false);

  // NEIS 공공데이터로 학교명 실시간 검색 (디바운스 350ms)
  useEffect(() => {
    const q = schoolSearch.trim();
    if (selectedSchool || q.length < 2) {
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError("");
      try {
        const res = await fetch(
          `/api/schools?q=${encodeURIComponent(q)}&kind=고등학교`,
          { signal: ctrl.signal }
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "검색 실패");
        setResults(data.schools ?? []);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setSearchError("학교 검색 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
          setResults([]);
        }
      } finally {
        setSearching(false);
      }
    }, 350);

    return () => {
      ctrl.abort();
      clearTimeout(timer);
    };
  }, [schoolSearch, selectedSchool]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      if (!f.type.startsWith("image/")) {
        setFile(null);
        setFileUrl("");
        setOcrError("JPG, PNG 등 이미지 파일만 업로드할 수 있습니다.");
        setOcrResult(null);
        e.target.value = "";
        return;
      }
      if (f.size > 10 * 1024 * 1024) {
        setFile(null);
        setFileUrl("");
        setOcrError("이미지 용량은 10MB 이하만 업로드할 수 있습니다.");
        setOcrResult(null);
        e.target.value = "";
        return;
      }
      setFile(f);
      setFileUrl(URL.createObjectURL(f));
      setOcrError("");
      setOcrResult(null);
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSchool || !file || !consentChecked || !currentUser) return;

    setIsVerifying(true);
    setOcrError("");
    setOcrResult(null);
    setVerifyProgress(0);
    setVerifyStage("학생증 이미지를 판독하는 중…");

    try {
      // 브라우저에서 학생증 OCR 판독 → 선택한 학교명/이름과 대조
      const result = await verifyStudentId({
        image: file,
        schoolName: selectedSchool.name,
        userName: currentUser.name,
        onProgress: (ratio) => {
          // OCR 판독 0~90%, 마지막 대조/심사 단계 90~100%
          setVerifyProgress(Math.min(90, Math.round(ratio * 90)));
        },
      });

      setVerifyStage("학적 정보를 대조하는 중…");
      setVerifyProgress(100);
      setOcrResult(result);

      // 살짝 텀을 두어 심사 진행 느낌 유지
      await new Promise((r) => setTimeout(r, 500));

      if (result.passed) {
        // 실제 NEIS 학교 데이터를 스토어에 저장
        verifyCurrentUser({
          schoolName: selectedSchool.name,
          schoolCode: selectedSchool.code,
          schoolOffice: selectedSchool.office,
        });
        setIsVerifying(false);
        setVerifiedSuccess(true);
      } else {
        // 판독 실패 — 사유를 안내하고 다시 시도하도록
        setOcrError(result.reason);
        setIsVerifying(false);
      }
    } catch {
      setOcrError(
        "학생증 판독 중 오류가 발생했습니다. 네트워크 상태를 확인하고 다시 시도해주세요."
      );
      setIsVerifying(false);
    }
  };

  if (!currentUser) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-surface px-6 py-16 text-center shadow-sm">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-lavender text-purple">
          <Lock size={32} />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-navy">
          로그인이 필요합니다
        </h2>
        <p className="mt-2 max-w-sm text-sm text-ink-soft leading-relaxed">
          학교 인증을 신청하려면 먼저 로그인하여 계정을 시작해주세요.
        </p>
      </div>
    );
  }

  // Already verified success screen OR verified initially
  if (currentUser.verified || verifiedSuccess) {
    const verifiedSchool = currentUser.schoolName || selectedSchool?.name || "우리 학교";
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-gradient-to-tr from-[#edfcf8] via-white to-surface px-6 py-16 text-center shadow-sm">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-mint text-[#2f7d5b] animate-bounce shadow-md">
          <Shield size={44} />
        </div>
        <span className="mt-6 text-[10px] font-bold tracking-widest text-[#2f7d5b] uppercase">
          VERIFICATION COMPLETED
        </span>
        <h2 className="mt-2 text-2xl lg:text-3xl font-extrabold text-navy">
          학교 인증이 완료되었습니다! 🎓
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
          학우님은 <span className="font-extrabold text-navy">{verifiedSchool}</span> 학생으로 성공적으로 확인되었습니다. 이제 학교 채널 배지가 피드에 표시되며 전용 <b>학교 공간</b>에 입장할 수 있습니다.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <Link
            href="/school-space"
            className="flex items-center justify-center gap-2 rounded-xl bg-purple px-6 py-3.5 text-sm font-bold text-white shadow-md hover:bg-purple/90 active:scale-95 transition"
          >
            학교 공간으로 가기
          </Link>
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-6 py-3.5 text-sm font-semibold text-ink-soft hover:bg-surface-soft active:scale-95 transition"
          >
            홈 피드로 돌아가기
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-3xl border border-border bg-surface p-6 lg:p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-lavender text-purple">
            <Shield size={24} />
          </span>
          <div>
            <h2 className="text-xl font-extrabold text-navy">학교 인증하고 배지 받기</h2>
            <p className="text-xs text-ink-soft">교육부 학교 DB 확인과 재학 검토를 통과하여 학교별 교표 배지를 받습니다.</p>
          </div>
        </div>

        {isVerifying ? (
          <div className="mt-12 flex flex-col items-center justify-center py-10">
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-surface-soft border border-border">
              <span className="absolute h-16 w-16 animate-ping rounded-full bg-purple/10" />
              <Shield size={36} className="text-purple animate-pulse" />
            </div>
            <strong className="mt-6 text-base font-extrabold text-navy">
              {verifyStage || "학적 증명 분석 및 심사 중…"}
            </strong>
            <p className="mt-1 text-xs text-ink-soft">
              학생증 이미지는 브라우저에서만 판독되며 서버로 전송되지 않습니다.
            </p>

            <div className="mt-8 w-full max-w-xs overflow-hidden rounded-full bg-surface-soft border border-border">
              <div
                className="h-2 rounded-full bg-purple transition-all duration-200"
                style={{ width: `${verifyProgress}%` }}
              />
            </div>
            <span className="mt-2 text-xs font-bold text-purple">{verifyProgress}%</span>
          </div>
        ) : (
          <form onSubmit={handleVerifySubmit} className="mt-8 flex flex-col gap-6">
            {/* Step 1: School Selection */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-navy flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-md bg-purple/10 text-[11px] font-extrabold text-purple">
                  1
                </span>
                재학 중인 학교 선택
              </label>
              <input
                type="text"
                value={schoolSearch}
                onChange={(e) => {
                  setSchoolSearch(e.target.value);
                  setSearchError("");
                  setOcrError("");
                  setOcrResult(null);
                }}
                placeholder="학교명 검색 (예: 서울고, 대원외고)"
                className="w-full rounded-xl border border-border bg-surface-soft px-4 py-3 text-sm outline-none focus:border-purple/40"
              />
              <p className="text-[11px] text-ink-soft">교육부 NEIS 공공데이터에서 실시간으로 검색합니다.</p>

              {schoolSearch.trim().length >= 2 && !selectedSchool && (
                <div className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-border bg-surface shadow-sm">
                  {searching ? (
                    <p className="p-3 text-center text-xs text-ink-soft">검색 중…</p>
                  ) : searchError ? (
                    <p className="p-3 text-center text-xs text-red-500">{searchError}</p>
                  ) : results.length === 0 ? (
                    <p className="p-3 text-center text-xs text-ink-soft">검색 결과가 없습니다.</p>
                  ) : (
                    results.map((sch) => (
                      <button
                        key={sch.code}
                        type="button"
                        onClick={() => {
                          setSelectedSchool(sch);
                          setSchoolSearch(sch.name);
                        }}
                        className="flex w-full flex-col items-start gap-0.5 border-b border-border p-3 text-left last:border-b-0 hover:bg-surface-soft transition"
                      >
                        <span className="text-sm font-semibold text-navy">{sch.name}</span>
                        <span className="text-[11px] text-ink-soft">
                          {sch.office} · {sch.foundation} · {sch.address}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}

              {selectedSchool && (
                <div className="mt-2 flex items-start justify-between gap-3 rounded-xl bg-mint px-4 py-3 text-sm text-[#2f7d5b] border border-mint/20">
                  <span className="flex flex-col gap-0.5">
                    <span>선택된 학교: <b>{selectedSchool.name}</b></span>
                    <span className="text-[11px] opacity-80">
                      {selectedSchool.office} · 학교코드 {selectedSchool.code}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSchool(null);
                      setSchoolSearch("");
                    }}
                    className="shrink-0 text-xs font-bold hover:underline"
                  >
                    변경
                  </button>
                </div>
              )}
            </div>

            {/* Step 2: Proof Upload */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-navy flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-md bg-purple/10 text-[11px] font-extrabold text-purple">
                  2
                </span>
                학생증 또는 모바일 학생증 첨부
              </label>
              <p className="text-[11px] text-ink-soft">
                업로드한 학생증은 브라우저에서 자동 판독(OCR)되며,
                선택한 학교명과 프로필 이름 <b>{currentUser.name}</b>이 모두
                확인되어야 통과합니다.
              </p>

              <label className="relative flex aspect-[16/9] max-w-md cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-border bg-surface-soft text-center transition hover:border-purple/40">
                {fileUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={fileUrl} alt="학생증 미리보기" className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <>
                    <Camera size={28} className="text-ink-soft" />
                    <span className="text-xs font-bold text-navy">증빙자료 첨부하기</span>
                    <span className="text-[10px] text-ink-soft">JPG, PNG · 최대 10MB</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            {/* Step 3: Consent Checkbox */}
            <div className="flex flex-col gap-2 border-t border-border pt-4">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs leading-relaxed text-ink-soft select-none">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-purple"
                />
                <span>
                  본인은 실제 위에 선택한 학교의 학생이며 타인 학생증 도용, 위조 등의 사실이 있을 시 서비스 이용 차단 등 모든 제재 조치에 동의합니다.
                </span>
              </label>
            </div>

            {/* OCR 판독 실패 안내 */}
            {ocrError && (
              <div className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-600">
                <span className="font-bold">학생증을 확인하지 못했습니다</span>
                <span>{ocrError}</span>
                {ocrResult && (
                  <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <span
                      className={`rounded-lg px-2.5 py-2 font-semibold ${
                        ocrResult.schoolMatched
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-white/70 text-red-600"
                      }`}
                    >
                      {ocrResult.schoolMatched ? "✓" : "✕"} 학교명 대조
                    </span>
                    <span
                      className={`rounded-lg px-2.5 py-2 font-semibold ${
                        ocrResult.nameMatched
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-white/70 text-red-600"
                      }`}
                    >
                      {ocrResult.nameMatched ? "✓" : "✕"} 이름 대조
                    </span>
                    <span className="rounded-lg bg-white/70 px-2.5 py-2 font-semibold text-ink-soft">
                      OCR 신뢰도 {Math.round(ocrResult.ocrConfidence)}%
                    </span>
                  </div>
                )}
                {ocrResult && ocrResult.rawText.trim() && (
                  <details className="mt-1">
                    <summary className="cursor-pointer font-semibold text-red-500/80 hover:underline">
                      판독된 내용 보기
                    </summary>
                    <pre className="mt-1 max-h-28 overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-white/60 p-2 text-[11px] text-ink-soft">
                      {ocrResult.rawText.trim()}
                    </pre>
                  </details>
                )}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={!selectedSchool || !fileUrl || !consentChecked}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-purple/90 disabled:opacity-40 disabled:hover:bg-purple"
            >
              <Check size={18} />
              학생증 판독하고 인증하기
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
