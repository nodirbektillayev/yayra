import { env } from "@/config/env";
import MainLogo from "@/assets/icons/Logo.png";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { Lock } from "lucide-react";
import { Alert, Button, Form, Input } from "antd";
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { LoginCredentials } from "@/types/api";

const LoginPage = () => {
  const { login, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const targetPath =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname ?? "/dashboard";
  const from =
    targetPath.startsWith("/") && !targetPath.startsWith("//")
      ? targetPath
      : "/dashboard";

  useEffect(() => clearError, [clearError]);

  const onFinish = async (values: LoginCredentials) => {
    try {
      await login(values);
      navigate(from, { replace: true });
    } catch {
      // xatomi AuthContext saqlaydi, shu yerda ko'rsatiladi
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-4 py-10">
      <div className="mb-8 flex items-center gap-2">
        <img src={MainLogo} alt="" className="size-7" />
        <span className="text-[19px] font-semibold tracking-wide text-ink">
          YAYRA
        </span>
      </div>

      <div className="panel w-full max-w-84 p-6">
        <h1 className="text-[22px] font-semibold text-ink">Kirish</h1>
        <p className="mt-1 mb-6 text-[13px] text-muted">
          YAYRA boshqaruv paneliga xush kelibsiz.
        </p>

        {error && (
          <Alert
            type="error"
            showIcon
            title={error}
            className="mb-4"
            closable
            onClose={clearError}
          />
        )}

        <Form<LoginCredentials>
          layout="vertical"
          requiredMark={false}
          initialValues={{ username: "", password: "" }}
          onFinish={onFinish}
        >
          <Form.Item
            label="Username"
            name="username"
            rules={[
              { required: true, message: "Username kiriting" },
              {
                min: 3,
                message: "Username kamida 3 ta belgidan iborat bo'lishi kerak!",
              },
              {
                max: 20,
                message: "Username 20 ta belgidan oshmasligi kerak!",
              },
            ]}
          >
            <Input
              placeholder="malika"
              autoComplete="username"
              size="large"
              className="field"
            />
          </Form.Item>

          <Form.Item
            label="Parol"
            name="password"
            rules={[{ required: true, message: "Parol kiriting" }]}
            className="mt-4"
          >
            <Input.Password
              placeholder="••••••••"
              autoComplete="current-password"
              size="large"
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={isLoading}
            className="mt-2"
          >
            Kirish
          </Button>
        </Form>

        <p className="mt-5 flex items-center gap-1.5 text-[12px] text-muted">
          <Lock className="size-3.5 shrink-0" />
          Faqat ruxsat berilgan adminlar uchun
        </p>
      </div>

      <p className="mt-8 text-[12px] text-faint">YAYRA · Boshqaruv paneli</p>

      {env.BYPASS_AUTH && (
        <Alert
          type="warning"
          className="mt-4 max-w-84"
          title="Autentifikatsiya o'chirilgan (VITE_BYPASS_AUTH)"
        />
      )}
    </div>
  );
};

export default LoginPage;
