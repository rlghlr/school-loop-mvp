"use client";

import { useState } from "react";
import { useStore } from "@/contexts/StoreContext";
import { Shield, Camera, Lock, Check } from "@/components/icons";
import Link from "next/link";

export default function BadgePage() {
  const { currentUser, verifyCurrentUser, users, login } = useStore();
  const [selectedSchool, setSelectedSchool] = useState<string>("");
  const [schoolSearch, setSchoolSearch] = useState<string>("");
  const [fileUrl, setFileUrl] = useState<string>("");
  const [consentChecked, setConsentChecked] = useState<boolean>(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [verifyProgress, setVerifyProgress] = useState<number>(0);
  const [verifiedSuccess, setVerifiedSuccess] = useState<boolean>(false);

  const mockSchools = [
    "서울고등학교",
    "경기고등학교",
    "대원외국어고등학교",
    "한영외국어고등학교",
    "경복고등학교",
    "용산고등학교",
    "휘문고등학교",
    "중동고등학교",
    "상산고등학교",
    "민족사관고등학교",
  ];

  const filteredSchools = mockSchools.filter((sch) =>
    sch.toLowerCase().includes(schoolSearch.trim().toLowerCase())
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileUrl(URL.createObjectURL(file));
    }
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSchool || !fileUrl || !consentChecked) return;

    setIsVerifying(true);
    setVerifyProgress(10);

    // Simulate verification progress
    const timer = setInterval(() => {
      setVerifyProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            // Apply verify
            if (currentUser) {
              currentUser.verified = true;
              currentUser.schoolName = selectedSchool;
              // Trigger verify action in store (which saves to localStorage)
              verifyCurrentUser();
            }
            setIsVerifying(false);
            setVerifiedSuccess(true);
          }, 300);
          return 100;
        }
        return prev + 15;
      });
    }, 200);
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
    const verifiedSchool = currentUser.schoolName || selectedSchool || "우리 학교";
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
              학적 증명 분석 및 심사 중…
            </strong>
            <p className="mt-1 text-xs text-ink-soft">NEIS 학교 데이터베이스 검토 중입니다.</p>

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
                onChange={(e) => setSchoolSearch(e.target.value)}
                placeholder="학교명 검색 (예: 서울고, 대원외고)"
                className="w-full rounded-xl border border-border bg-surface-soft px-4 py-3 text-sm outline-none focus:border-purple/40"
              />

              {schoolSearch.trim() !== "" && !selectedSchool && (
                <div className="mt-2 max-h-40 overflow-y-auto rounded-xl border border-border bg-surface shadow-sm">
                  {filteredSchools.length === 0 ? (
                    <p className="p-3 text-center text-xs text-ink-soft">검색 결과가 없습니다.</p>
                  ) : (
                    filteredSchools.map((sch) => (
                      <button
                        key={sch}
                        type="button"
                        onClick={() => {
                          setSelectedSchool(sch);
                          setSchoolSearch(sch);
                        }}
                        className="flex w-full items-center p-3 text-left text-sm hover:bg-surface-soft transition"
                      >
                        {sch}
                      </button>
                    ))
                  )}
                </div>
              )}

              {selectedSchool && (
                <div className="mt-2 flex items-center justify-between rounded-xl bg-mint px-4 py-3 text-sm text-[#2f7d5b] border border-mint/20">
                  <span>선택된 학교: <b>{selectedSchool}</b></span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSchool("");
                      setSchoolSearch("");
                    }}
                    className="text-xs font-bold hover:underline"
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
              <p className="text-[11px] text-ink-soft">이름, 학교명, 학년 등이 잘 보이도록 캡처본 또는 촬영 이미지를 업로드해주세요.</p>

              <label className="relative flex aspect-[16/9] max-w-md cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-border bg-surface-soft text-center transition hover:border-purple/40">
                {fileUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={fileUrl} alt="학생증 미리보기" className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <>
                    <Camera size={28} className="text-ink-soft" />
                    <span className="text-xs font-bold text-navy">증빙자료 첨부하기</span>
                    <span className="text-[10px] text-ink-soft">JPG, PNG 파일 업로드</span>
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

            {/* Submit Button */}
            <button
              type="submit"
              disabled={!selectedSchool || !fileUrl || !consentChecked}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-purple/90 disabled:opacity-40 disabled:hover:bg-purple"
            >
              <Check size={18} />
              인증 신청서 제출하기
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
