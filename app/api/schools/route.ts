import { NextRequest, NextResponse } from "next/server";

// NEIS(교육부 나이스) 학교기본정보 공공데이터 API 프록시
// 문서: https://open.neis.go.kr/portal/data/service/selectServicePage.do?infId=OPEN17020190531110010104913
// KEY 없이도 소량 호출이 가능하나, 대량/안정 호출은 NEIS_API_KEY 환경변수 권장.
const NEIS_ENDPOINT = "https://open.neis.go.kr/hub/schoolInfo";

export type School = {
  code: string; // 표준학교코드 (SD_SCHUL_CODE)
  officeCode: string; // 시도교육청코드 (ATPT_OFCDC_SC_CODE)
  name: string; // 학교명
  office: string; // 시도교육청명
  kind: string; // 학교종류 (초/중/고 등)
  region: string; // 소재지 (시도)
  address: string; // 도로명주소
  foundation: string; // 설립구분 (공립/사립 등)
  homepage: string | null;
};

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  const kind = req.nextUrl.searchParams.get("kind")?.trim() ?? ""; // e.g. "고등학교"

  if (q.length < 2) {
    return NextResponse.json({ schools: [] as School[] });
  }

  const params = new URLSearchParams({
    Type: "json",
    pIndex: "1",
    pSize: "30",
    SCHUL_NM: q,
  });
  if (kind) params.set("SCHUL_KND_SC_NM", kind);
  const key = process.env.NEIS_API_KEY;
  if (key) params.set("KEY", key);

  try {
    const res = await fetch(`${NEIS_ENDPOINT}?${params.toString()}`, {
      // 결과를 잠깐 캐시해 반복 검색 부담을 줄임
      next: { revalidate: 60 * 60 * 24 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { schools: [], error: `NEIS 응답 오류 (${res.status})` },
        { status: 502 }
      );
    }

    const data = await res.json();

    // 검색 결과 없음: NEIS는 INFO-200 코드를 head에 담아 반환
    const rows = data?.schoolInfo?.[1]?.row;
    if (!Array.isArray(rows)) {
      return NextResponse.json({ schools: [] as School[] });
    }

    const schools: School[] = rows.map((r: Record<string, string | null>) => ({
      code: (r.SD_SCHUL_CODE as string) ?? "",
      officeCode: (r.ATPT_OFCDC_SC_CODE as string) ?? "",
      name: (r.SCHUL_NM as string) ?? "",
      office: (r.ATPT_OFCDC_SC_NM as string) ?? "",
      kind: (r.SCHUL_KND_SC_NM as string) ?? "",
      region: (r.LCTN_SC_NM as string) ?? "",
      address: (r.ORG_RDNMA as string) ?? "",
      foundation: (r.FOND_SC_NM as string) ?? "",
      homepage: (r.HMPG_ADRES as string) ?? null,
    }));

    return NextResponse.json({ schools });
  } catch {
    return NextResponse.json(
      { schools: [], error: "NEIS 요청 실패" },
      { status: 502 }
    );
  }
}
