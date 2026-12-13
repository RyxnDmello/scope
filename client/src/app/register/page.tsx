import AuthGate from "@components/Auth/AuthGate";
import RegisterForm from "@components/Auth/RegisterForm";

export default function RegisterPage() {
  return (
    <main id="main-content" className="workspace">
      <AuthGate isProtected={false}>
        <RegisterForm />
      </AuthGate>
    </main>
  );
}
