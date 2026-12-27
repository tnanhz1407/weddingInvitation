"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Brand from "../../components/Brand";
import { errorMessage } from "../../lib/api";
import { authClient } from "../../features/auth/auth.api";
import { useAuthSession } from "../../features/auth/auth-provider";
import {
  useHealthQuery,
  useDemoLoginMutation,
} from "../../features/auth/auth.queries";
export default function Login() {
  const router = useRouter(),
    [register, setRegister] = useState(false),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  const { refresh } = useAuthSession();
  const health = useHealthQuery();
  const demo = health.data?.demo ?? false;
  const demoLogin = useDemoLoginMutation();
  function destination() {
    const raw = new URLSearchParams(window.location.search).get("next");
    return raw && /^\/editor(?:\?|$)/.test(raw) ? raw : "/dashboard";
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setNotice("");
    const data = new FormData(e.currentTarget);
    try {
      if (!authClient) {
        if (!demo) throw new Error("Chưa cấu hình Supabase Auth.");
        const result = await demoLogin.mutateAsync();
        localStorage.setItem("wedding_demo_token", result.token);
        await refresh();
        demoLogin.reset();
        router.push(destination());
        return;
      }
      const method = register ? "signUp" : "signInWithPassword";
      const { data: session, error } = await authClient.auth[method]({
        email: String(data.get("email") ?? ""),
        password: String(data.get("password") ?? ""),
      });
      if (error) throw error;
      if (!session.session) {
        setNotice("Kiểm tra email để xác nhận tài khoản, sau đó đăng nhập.");
        return;
      }
      await refresh();
      router.push(destination());
    } catch (e) {
      setNotice(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Brand />
      <main className="wrap auth-page auth-v2">
        <form
          onSubmit={submit}
          className="panel auth-form"
          action="/login"
          method="POST"
        >
          <p className="kicker">KHU VỰC RIÊNG CỦA BẠN</p>
          <h1>{register ? "Tạo tài khoản" : "Chào mừng trở lại"}</h1>
          {authClient ? (
            <>
              <label>
                Email
                <input
                  required
                  name="email"
                  type="email"
                  autoComplete="email"
                />
              </label>
              <label>
                Mật khẩu
                <input
                  required
                  name="password"
                  type="password"
                  minLength={6}
                  autoComplete={register ? "new-password" : "current-password"}
                />
              </label>
            </>
          ) : (
            <p className="muted">
              Bản demo local dùng dữ liệu thử nghiệm, không lưu trên Supabase
              khi chưa cấu hình dự án.
            </p>
          )}
          <button
            className="btn"
            type="submit"
            disabled={busy || demoLogin.isPending || (!authClient && !demo)}
          >
            {busy
              ? "Đang xử lý…"
              : authClient
                ? register
                  ? "Đăng ký"
                  : "Đăng nhập"
                : "Vào bản demo"}
          </button>
          {authClient && (
            <button
              type="button"
              className="text-link"
              onClick={() => setRegister(!register)}
            >
              {register
                ? "Đã có tài khoản? Đăng nhập"
                : "Chưa có tài khoản? Đăng ký"}
            </button>
          )}
          <p role="status" className="notice">
            {notice}
          </p>
        </form>
      </main>
    </>
  );
}
