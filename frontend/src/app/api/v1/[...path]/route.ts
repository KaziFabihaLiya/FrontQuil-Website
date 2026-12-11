import { NextRequest, NextResponse } from "next/server";

const BACKEND_ORIGIN =
  process.env.BACKEND_ORIGIN?.replace(/\/$/, "") || "http://127.0.0.1:8000";

async function proxyToDjango(request: NextRequest) {
  // Preserve trailing slash for Django APPEND_SLASH compatibility
  const rawPath = request.nextUrl.pathname;
  const targetPath = rawPath.endsWith("/") ? rawPath : `${rawPath}/`;
  const targetUrl = `${BACKEND_ORIGIN}${targetPath}${request.nextUrl.search}`;

  const headers = new Headers();
  const forwardHeaderNames = [
    "content-type",
    "cookie",
    "x-csrftoken",
    "accept",
  ];
  for (const name of forwardHeaderNames) {
    const val = request.headers.get(name);
    if (val) headers.set(name, val);
  }
  headers.set("origin", request.nextUrl.origin);
  headers.set("referer", `${request.nextUrl.origin}/`);

  const method = request.method.toUpperCase();
  const body =
    method === "GET" || method === "HEAD"
      ? undefined
      : await request.arrayBuffer();

  try {
    const backendRes = await fetch(targetUrl, {
      method,
      headers,
      body,
      redirect: "manual",
    });

    const resHeaders = new Headers();
    const contentType = backendRes.headers.get("content-type");
    if (contentType) resHeaders.set("content-type", contentType);

    // Forward all Set-Cookie headers (sessionid, csrftoken)
    const setCookies =
      typeof backendRes.headers.getSetCookie === "function"
        ? backendRes.headers.getSetCookie()
        : [];
    for (const c of setCookies) {
      resHeaders.append("set-cookie", c);
    }
    if (setCookies.length === 0) {
      const singleCookie = backendRes.headers.get("set-cookie");
      if (singleCookie) resHeaders.append("set-cookie", singleCookie);
    }

    const resBody = await backendRes.arrayBuffer();
    return new NextResponse(resBody, {
      status: backendRes.status,
      headers: resHeaders,
    });
  } catch {
    return NextResponse.json(
      { detail: "Backend API server is unreachable." },
      { status: 502 }
    );
  }
}

export async function GET(request: NextRequest) {
  return proxyToDjango(request);
}
export async function POST(request: NextRequest) {
  return proxyToDjango(request);
}
export async function PUT(request: NextRequest) {
  return proxyToDjango(request);
}
export async function PATCH(request: NextRequest) {
  return proxyToDjango(request);
}
export async function DELETE(request: NextRequest) {
  return proxyToDjango(request);
}
