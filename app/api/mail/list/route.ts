import { NextRequest, NextResponse } from "next/server";
import { fetchMailList } from "@/lib/tempmail";

export async function GET(request: NextRequest) {
  const email = request.nextUrl.searchParams.get("email")?.trim();

  if (!email) {
    return NextResponse.json({ error: "缺少邮箱参数" }, { status: 400 });
  }

  try {
    const data = await fetchMailList(email);
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "加载失败，请稍后再试";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
