import LoginForm from "../Components/login/loginForm";

export default function LoginPage() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <span className="eyebrow">WELCOME TO GATHER0RG</span>
        <h1>Welcome back.</h1>
        <p className="auth-subtitle">
          Your community is one good question away.
        </p>
        <LoginForm />
      </div>
    </div>
  );
}
