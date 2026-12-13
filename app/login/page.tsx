import LoginForm from "../Components/login/loginForm";

export default function LoginPage() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-gray-100">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
        <h1 className="mb-6 text-2xl font-bold text-zinc-800">Login</h1>
          <LoginForm /> 
      </div>
    </div>
  );
}       