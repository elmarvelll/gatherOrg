import SignInForm from "../Components/signIn/signInForm";

export default function SignupPage() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <span className="eyebrow">WELCOME TO GATHER0RG</span>
        <h1>Find your people.</h1>
        <p className="auth-subtitle">Join a community that learns together.</p>
        <SignInForm />
      </div>
    </div>
  );
}
