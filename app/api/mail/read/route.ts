import { NextRequest, NextResponse } from "next/server";
import { fetchMailDetail } from "@/lib/tempmail";

export async function GET(request: NextRequest) {
  const email = request.nextUrl.searchParams.get("email")?.trim();
  const id = request.nextUrl.searchParams.get("id")?.trim();

  if (!email || !id) {
    return NextResponse.json(
      { error: "缺少邮箱或邮件 ID 参数" },
      { status: 400 },
    );
  }

  try {
    const data = await fetchMailDetail(email, id);
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "加载失败，请稍后再试";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
