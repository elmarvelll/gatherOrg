'use client'
import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
    

export default function LoginForm() {
    const [data, setData] = useState({
        email: '',
        password: ''
    });

async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
        await signIn('credentials', data)
        .then(response => {
            console.log('Login successful:',response);
        })
        .catch(error => {
            console.error('Login failed:', error);
        });
}

  return (
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={data.email}
              onChange={(e) => setData({ ...data, email: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={data.password}
              onChange={(e) => setData({ ...data, password: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-zinc-800 sm:text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            Login
          </button>
           <div>
            <button
              type="button"
              onClick={() => signIn('google')}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-zinc-800 sm:text-sm"
            >
              Continue with Google
            </button>
          </div>
          <div className="w-full text-sm text-gray-500 mt-4 text-center">
            <Link href="/signup" className="text-sm text-indigo-600 hover:text-indigo-500">don't have an account?, Sign up</Link>
            </div>
        </form>
  );
}          