import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;

  if (!token) {
    return NextResponse.json(
      { error: "Instagram access token missing" },
      { status: 500 }
    );
  }

  try {
    const url = new URL("https://graph.facebook.com/v25.0/me/accounts");
    url.searchParams.set("fields", "name,instagram_business_account{id,username}");

    const response = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { error: "Instagram API connection failed" },
      { status: 500 }
    );
  }
}
