import AuthGate from "@components/Auth/AuthGate";
import LoginForm from "@components/Auth/LoginForm";

interface LoginPageProps {
  searchParams: Promise<{
    returnTo?: string | string[];
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { returnTo } = await searchParams;

  return (
    <main id="main-content" className="workspace">
      <AuthGate
        isProtected={false}
        destination={typeof returnTo === "string" ? returnTo : "/"}
      >
        <LoginForm />
      </AuthGate>
    </main>
  );
}
