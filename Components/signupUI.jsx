"use client";
import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {signIn} from 'next-auth/react';
import { ToastContainer, toast, Slide } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

const Page = () => {
  const [form, setform] = useState({name: '', email: '', password: ''});
  const [loading, setLoading] = useState(false);
  const [loading1, setLoading1] = useState(false);
  const [loading2, setLoading2] = useState(false);

const handleChange = (e) => {
  setform({ ...form, [e.target.id]: e.target.value }) // e.target.id allows the function to dynamically know which field is being updated.
}

  async function handleSubmit(e){
    e.preventDefault(); // By default, form submission reloads the page. This prevents that so that fetch method doesn't get interrupted.
    const res = await fetch("/api/signup",{
      method: "POST",
      headers:{"Content-Type":"application/json"}, // tells the server that I am sending JSON data
      body: JSON.stringify({ // converts js object into JSON string so that it can be sent over the network
        name: form.name,
        email: form.email,
        password: form.password
      })
    })
    const data = await res.json(); // parse the JSON response into a JS object

    if (res.ok){
      const loginres = await signIn('credentials', {
        redirect: false, // “Don’t automatically navigate anywhere — just give me the result of the login request so I can handle it myself.”
        email: form.email,
        password: form.password,
      });
      if (!loginres?.error) {
        window.location.href = "/chats";
      }else{
        alert("Account created but automatic login failed. Please log in manually.");
      }
    }else{
      toast.error(data.error, {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: false,
        pauseOnHover: true,
        draggable: true,
        theme: "dark",
        transition: Slide,
      })
    }
  }

    const handle_Google = () => {
      signIn("google");
      setLoading1(true);
    }
  
    const handle_Github = () => {
      signIn("github");
      setLoading2(true);
    }

  return (
    <div className="relative min-h-screen bg-linear-to-b from-yellow-950 via-amber-950 to-orange-950 text-amber-50 flex items-center justify-center py-12 px-4">
     <ToastContainer />
      <div className="fixed inset-0 bg-[url('/bg.jpg')] opacity-20 mix-blend-overlay" />

      <div className="relative w-full max-w-md bg-amber-950/30 border border-amber-500/20 rounded-2xl p-8 backdrop-blur-xl shadow-lg">
        <div className="flex items-center gap-3 mb-6">
          <Image src="/nuts.png" width={48} height={48} alt="Chestnut logo" className="rounded-full" />
          <div>
            <h1 className="text-2xl font-bold">Chestnut</h1>
            <p className="text-sm text-amber-100/80">Create your account at Chestnut</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
            <span className="text-sm text-amber-100/80">Full name</span>
            <input
              type="text"
              id="name"
              onChange={handleChange}
              required
              placeholder="John Doe"
              className="mt-1 w-full bg-amber-800/40 border border-amber-500/20 rounded-xl p-3 text-amber-50 placeholder-amber-200/60 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
          </label>

          <label className="block">
            <span className="text-sm text-amber-100/80">Email</span>
            <input
              type="email"
              id="email"
              onChange={handleChange}
              required
              placeholder="you@example.com"
              className="mt-1 w-full bg-amber-800/40 border border-amber-500/20 rounded-xl p-3 text-amber-50 placeholder-amber-200/60 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
          </label>

          <label className="block">
            <span className="text-sm text-amber-100/80">Password</span>
            <input
              type="password"
              id="password"
              onChange={handleChange}
              required
              placeholder="••••••••"
              className="mt-1 w-full bg-amber-800/40 border border-amber-500/20 rounded-xl p-3 text-amber-50 placeholder-amber-200/60 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
          </label>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-amber-100/80">
              <input type="checkbox" className="w-4 h-4 rounded-sm bg-amber-800/40 border border-amber-500/30 focus:ring-2 focus:ring-amber-500/40" />
              Remember me
            </label>
            <Link href="#" className="text-amber-100/90 hover:underline">Forgot?</Link>
          </div>

          <button
            type="submit"
            className="w-full bg-amber-600 hover:bg-amber-500 text-amber-50 py-3 rounded-full font-medium transition-all flex items-center justify-center gap-2"
            aria-disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className='flex flex-col sm:flex-row mt-5'>
        <div><button onClick={handle_Google} type="button" className="text-amber-200/60 border lsBtn hover:bg-amber-800/40 focus:outline-none font-normal rounded-xl text-sm px-5 sm:px-5 py-2.5 text-center whitespace-nowrap inline-flex items-center border-amber-500/20 me-2 mb-2">
                  <svg width={20} className='my-auto mr-2' viewBox="-3 0 262 262" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid" fill="#000000"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622 38.755 30.023 2.685.268c24.659-22.774 38.875-56.282 38.875-96.027" fill="#4285F4"></path><path d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055-34.523 0-63.824-22.773-74.269-54.25l-1.531.13-40.298 31.187-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1" fill="#34A853"></path><path d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82 0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602l42.356-32.782" fill="#FBBC05"></path><path d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0 79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251" fill="#EB4335"></path></g></svg>
                    {loading1 ? "Loading..." : "Sign up with Google"}
                  </button></div>
                  <div><button onClick={handle_Github} type="button" className="text-amber-200/60 border lsBtn hover:bg-amber-800/40 focus:outline-none font-normal rounded-xl text-sm px-5 sm:px-5 py-2.5 text-center whitespace-nowrap inline-flex items-center me-2 border-amber-500/20 mb-2">
                    <svg width={20} className="me-2" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="white" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 .333A9.911 9.911 0 0 0 6.866 19.65c.5.092.678-.215.678-.477 0-.237-.01-1.017-.014-1.845-2.757.6-3.338-1.169-3.338-1.169a2.627 2.627 0 0 0-1.1-1.451c-.9-.615.07-.6.07-.6a2.084 2.084 0 0 1 1.518 1.021 2.11 2.11 0 0 0 2.884.823c.044-.503.268-.973.63-1.325-2.2-.25-4.516-1.1-4.516-4.9A3.832 3.832 0 0 1 4.7 7.068a3.56 3.56 0 0 1 .095-2.623s.832-.266 2.726 1.016a9.409 9.409 0 0 1 4.962 0c1.89-1.282 2.717-1.016 2.717-1.016.366.83.402 1.768.1 2.623a3.827 3.827 0 0 1 1.02 2.659c0 3.807-2.319 4.644-4.525 4.889a2.366 2.366 0 0 1 .673 1.834c0 1.326-.012 2.394-.012 2.72 0 .263.18.572.681.475A9.911 9.911 0 0 0 10 .333Z" clipRule="evenodd" />
                    </svg>
                    {loading2 ? "Loading..." : "Sign up with Github"}
                  </button></div>
                  </div>

        <div className="mt-6 text-center text-sm">
          <span className="text-amber-100/80">Already have an account? </span>
          <Link href="/log-in" className="text-amber-50 font-medium hover:underline">Log in</Link>
        </div>
      </div>
    </div>
  );
};

export default Page;