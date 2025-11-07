"use client";
import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { ToastContainer, toast, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useEffect } from 'react';

const Page = () => {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [nut, setNut] = useState(Array(8).fill(''));
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const nutRefs = useRef([]);

  useEffect(() => {
  if (!session) {
    router.push('/log-in');
  }
}, [session, router]);

  const handleChange = (index, value) => {
    if (/^\d?$/.test(value)) {
      const updated = [...nut];
      updated[index] = value;
      setNut(updated);
      if (value && index < 7) nutRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace') {
      const updated = [...nut];
      updated[index] = '';
      setNut(updated);
      if (!nut[index] && index > 0) nutRefs.current[index - 1].focus();
    }
  };

  const handleAutoGenerate = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      let uniqueNut = '';
      let isUnique = false;
      while (!isUnique) {
        uniqueNut = Math.floor(10000000 + Math.random() * 90000000).toString();
        const res = await fetch('/api/check-nut', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nut_id: uniqueNut })
        });
        const data = await res.json();
        if (data.available) isUnique = true;
      }
      setNut(uniqueNut.split(''));
      setSuccess('Unique NUT generated');
    } catch {
      setError('Failed to generate unique NUT');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nut_id = nut.join('');
    if (nut_id.length !== 8) return setError('Enter all 8 digits');
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/update-nut', {
        method: 'PATCH', // Update only specific fields in existing data
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nut_id, email: session?.user?.email })
      });
      const data = await res.json();
      if (data.error) setError(data.error);
      else {setSuccess('NUT ID updated successfully');
        router.push('/chats');
      }
    } catch {
      setError('Failed to update NUT ID');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-linear-to-b from-yellow-950 via-amber-950 to-orange-950 text-amber-50 flex items-center justify-center py-12 px-2 sm:px-4">
      <ToastContainer />
      <div className="fixed inset-0 bg-[url('/bg.jpg')] opacity-20 mix-blend-overlay" />

      <div className="relative w-full max-w-md bg-amber-950/30 border border-amber-500/20 rounded-2xl p-8 backdrop-blur-xl shadow-lg">
        <div className="flex items-center gap-3 mb-6">
          <Image src="/nuts.png" width={48} height={48} alt="Chestnut logo" className="rounded-full" />
          <div>
            <h1 className="text-2xl font-bold">Chestnut</h1>
            <p className="text-sm text-amber-100/80">Create your nut to continue</p>
          </div>
        </div>
        <p className="text-sm text-amber-100/80 mb-5">
          The NUT is your personal 8-digit ID for this chat app. Other users can use it to add you and chat securely.
        </p>

        {error && <p className="text-red-400 mb-2">{error}</p>}
        {success && <p className="text-green-400 mb-2">{success}</p>}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-sm text-amber-100/80">8-digit Nut</span>
            <div className="flex gap-2 mt-1">
              {nut.map((val, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={1}
                  id={`nut-${idx}`}
                  value={val}
                  ref={(el) => (nutRefs.current[idx] = el)}
                  onChange={(e) => handleChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  className="h-8 w-8 sm:w-10 sm:h-10 text-center text-amber-50 bg-amber-800/40 border border-amber-500/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                />
              ))}
            </div>
          </label>

          <button
            type="button"
            onClick={handleAutoGenerate}
            className="mt-2 w-full bg-amber-700 hover:bg-amber-600 transition-all py-2 rounded-xl text-amber-50 font-medium"
            disabled={loading}
          >
            {loading ? 'Generating...' : 'Auto Generate Unique NUT'}
          </button>

          <button
            type="submit"
            className="w-full bg-amber-600 hover:bg-amber-500 text-amber-50 py-3 rounded-full font-medium transition-all flex items-center justify-center gap-2"
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Get Started →'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Page;
