import SignInForm from "../Components/signIn/signInForm";


export default function SignupPage() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-gray-100">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
        <h1 className="mb-6 text-2xl font-bold text-zinc-800">Sign Up</h1>
        <SignInForm />
      </div>
    </div>
  );
}