import { NextResponse } from "next/server";
import { registerUser } from "@/lib/auth/user-service";

interface RegisterBody {
  email?: string;
  password?: string;
}

export async function POST(req: Request) {
  const body = (await req.json()) as RegisterBody;
  const email = body.email?.trim() ?? "";
  const password = body.password ?? "";

  try {
    await registerUser(email, password);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const code = error instanceof Error ? error.message : "UNKNOWN";
    if (code === "INVALID_EMAIL") {
      return NextResponse.json({ message: "邮箱格式不正确" }, { status: 400 });
    }
    if (code === "INVALID_PASSWORD") {
      return NextResponse.json({ message: "密码至少 6 位" }, { status: 400 });
    }
    if (code === "EMAIL_EXISTS") {
      return NextResponse.json({ message: "邮箱已注册" }, { status: 409 });
    }
    return NextResponse.json({ message: "注册失败" }, { status: 500 });
  }
}
