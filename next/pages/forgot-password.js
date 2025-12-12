import { useState } from 'react';
import { useRouter } from 'next/router';
import { FaEnvelope, FaKey } from 'react-icons/fa';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [step, setStep] = useState(1); 
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const sendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    if (res.ok) setStep(2);
    else alert("Email not found");
    setLoading(false);
  };

  const resetPass = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp, newPassword })
    });
    if (res.ok) {
      alert("Password Reset Successfully!");
      router.push('/login');
    } else {
      alert("Invalid OTP");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-gray-800 p-8 rounded-xl shadow-2xl border-t-4 border-purple-500">
        <h2 className="text-2xl font-bold text-white mb-6 text-center">Recover Account</h2>
        {step === 1 ? (
          <form onSubmit={sendOtp}>
            <div className="mb-4">
              <label className="text-gray-400 text-sm">Enter your registered email</label>
              <div className="relative mt-2">
                <FaEnvelope className="absolute left-3 top-3 text-gray-500"/>
                <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} className="w-full bg-gray-700 pl-10 p-2 rounded text-white focus:outline-none focus:ring-2 focus:ring-purple-500"/>
              </div>
            </div>
            <button disabled={loading} className="w-full bg-purple-600 p-2 rounded text-white font-bold hover:bg-purple-700">{loading ? "Sending..." : "Send OTP"}</button>
          </form>
        ) : (
          <form onSubmit={resetPass}>
            <div className="mb-4">
              <label className="text-gray-400 text-sm">OTP Code (Check Email)</label>
              <input type="text" required value={otp} onChange={e=>setOtp(e.target.value)} className="w-full bg-gray-700 p-2 rounded text-white text-center tracking-widest"/>
            </div>
            <div className="mb-4">
              <label className="text-gray-400 text-sm">New Password</label>
              <div className="relative mt-2">
                <FaKey className="absolute left-3 top-3 text-gray-500"/>
                <input type="password" required value={newPassword} onChange={e=>setNewPassword(e.target.value)} className="w-full bg-gray-700 pl-10 p-2 rounded text-white"/>
              </div>
            </div>
            <button disabled={loading} className="w-full bg-green-600 p-2 rounded text-white font-bold hover:bg-green-700">{loading ? "Resetting..." : "Set New Password"}</button>
          </form>
        )}
      </div>
    </div>
  );
}
