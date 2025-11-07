"use client";
import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { signOut } from 'next-auth/react';

const Page = () => {
  return (
    <div className="relative min-h-screen bg-linear-to-b from-yellow-950 via-amber-950/80 to-orange-950 overflow-x-hidden">
      {/* Background texture */}
      <div className="fixed inset-0 bg-[url('/bg.jpg')] opacity-20 mix-blend-overlay" />
      
      {/* Navbar */}
      <nav className='sticky top-0 z-50 flex justify-between px-4 sm:px-6 lg:px-8 py-4 bg-amber-950/30 border-b border-amber-100/10 backdrop-blur-lg items-center'>
        <div className='flex items-center space-x-2 sm:space-x-3'>
          <Image width={40} height={40} src="/nuts.png" alt="Chestnut Logo" className="w-8 sm:w-10" />
          <span onClick={() => signOut()} className='font-semibold text-xl sm:text-2xl text-amber-50'>Chestnut</span>
        </div>
        <div className='flex items-center gap-2 sm:gap-4'>
          <Link href="/log-in">
            <button className='text-sm sm:text-base bg-amber-700/60 hover:bg-amber-700/80 transition-all backdrop-blur-lg rounded-full border border-amber-500/50 text-amber-50 py-1.5 sm:py-2 px-4 sm:px-6 focus:ring-2 focus:ring-amber-500/40 focus:outline-none'>
              Login →
            </button>
          </Link>
          <Link href="/chats">
            <button className='text-sm sm:text-base bg-amber-950/40 hover:bg-amber-950/60 transition-all backdrop-blur-lg rounded-full border border-amber-500/30 text-amber-50 py-1.5 sm:py-2 px-4 sm:px-6 focus:ring-2 focus:ring-amber-500/40 focus:outline-none'>
              Chats
            </button>
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className='relative px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20'>
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto mb-24">
          <div className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-amber-50 mb-6">
              Connect in Warm Conversations
            </h1>
            <p className="text-lg sm:text-xl text-amber-100/80 max-w-2xl mx-auto">
              Experience chat in a cozy, intimate space. Share thoughts, create memories, 
              and build meaningful connections in our beautifully crafted environment.
            </p>
          </div>

          {/* Preview Card */}
          <div className="max-w-4xl mx-auto bg-linear-to-b from-amber-950/40 to-amber-900/30 rounded-2xl backdrop-blur-xl border border-amber-500/20 p-6 sm:p-8">
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3 max-w-sm">
                <Image
                  src="/person.jpg"
                  width={32}
                  height={32}
                  alt="Chat user 1"
                  className="w-8 h-8 rounded-full object-cover shrink-0"
                />
                <div className="bg-amber-800/40 rounded-2xl rounded-tl-sm p-4 backdrop-blur-sm border border-amber-500/10">
                  <p className="text-amber-200/90 text-sm sm:text-base">Hey! How's your day going? 😊</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 max-w-sm self-end">
                <div className="bg-amber-600/30 rounded-2xl rounded-tr-sm p-4 backdrop-blur-sm border border-amber-500/10">
                  <p className="text-amber-50 text-sm sm:text-base">Great! Just discovered this amazing chat app! ✨</p>
                </div>
                <Image
                  src="/person_2.jpeg"
                  width={32}
                  height={32}
                  alt="Chat user 2"
                  className="w-8 h-8 rounded-full object-cover shrink-0"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-24">
          {['Privacy First', 'Real Connections', 'Beautiful Design'].map((feature, i) => (
            <div key={i} className="bg-linear-to-br from-amber-950/40 to-amber-900/30 rounded-xl p-6 backdrop-blur-sm border border-amber-500/20 hover:border-amber-500/40 transition-all group">
              <h3 className="text-xl font-semibold text-amber-100 mb-3">{feature}</h3>
              <p className="text-amber-200/70 group-hover:text-amber-100/90 transition-colors">
                {i === 0 && "Your conversations are encrypted and secure. We prioritize your privacy above all."}
                {i === 1 && "Build meaningful relationships with like-minded individuals in a warm environment."}
                {i === 2 && "Immerse yourself in a thoughtfully crafted interface that feels natural and inviting."}
              </p>
            </div>
          ))}
        </section>

        {/* CTA Section */}
        <section className="max-w-3xl mx-auto text-center">
          <div className="bg-linear-to-r from-amber-900/50 via-amber-800/50 to-amber-900/50 rounded-2xl p-8 sm:p-12 backdrop-blur-xl border border-amber-500/30">
            <h2 className="text-2xl sm:text-3xl font-bold text-amber-50 mb-4">
              Ready to Join Our Community?
            </h2>
            <p className="text-amber-100/80 mb-8 max-w-xl mx-auto">
              Start your journey today and experience conversations in a whole new way.
              Join thousands of others who've found their chat home.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/sign-up">
                <button className="bg-amber-600 hover:bg-amber-500 text-amber-50 px-8 py-3 rounded-full text-lg font-medium transition-all focus:ring-2 focus:ring-amber-500/40 focus:outline-none">
                  Get Started Free
                </button>
              </Link>
              <button className="bg-amber-950/50 hover:bg-amber-950/70 text-amber-100 px-8 py-3 rounded-full text-lg font-medium transition-all border border-amber-500/30 focus:ring-2 focus:ring-amber-500/40 focus:outline-none">
                Learn More
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-amber-950/30 border-t border-amber-500/20 py-8 mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-2">
            <Image width={32} height={32} src="/nuts.png" alt="Chestnut Logo" className="w-6" />
            <span className="text-amber-100/90 text-sm">© 2025 Chestnut Chats</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="text-amber-100/70 hover:text-amber-50 text-sm">Privacy</a>
            <a href="#" className="text-amber-100/70 hover:text-amber-50 text-sm">Terms</a>
            <a href="#" className="text-amber-100/70 hover:text-amber-50 text-sm">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Page;
