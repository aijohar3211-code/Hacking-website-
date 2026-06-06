import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Landmark, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { cn } from '../lib/utils';

export default function PublicLanding() {
  const [formData, setFormData] = useState({
    fullName: '',
    fatherName: '',
    phone: '',
    schoolName: '',
    className: '',
  });

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const validatePhone = (phone: string) => /^[0-9]+$/.test(phone) && phone.length >= 10;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePhone(formData.phone)) {
      setErrorMsg('Please enter a valid numeric phone number (minimum 10 digits).');
      setStatus('error');
      return;
    }

    setStatus('submitting');
    try {
      await addDoc(collection(db, 'applications'), {
        ...formData,
        status: 'pending',
        createdAt: serverTimestamp(),
      });
      setStatus('success');
      setFormData({
        fullName: '',
        fatherName: '',
        phone: '',
        schoolName: '',
        className: '',
      });
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to submit application. Please try again later.');
      setStatus('error');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (status === 'error') setStatus('idle');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Header */}
      <header className="bg-[#003366] text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Landmark className="w-10 h-10 text-blue-200" />
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Ministry of Education</h1>
                <p className="text-blue-100 text-sm uppercase tracking-widest font-medium">Student Laptop Scheme 2026</p>
              </div>
            </div>
            <nav className="hidden md:flex gap-6 text-sm font-medium">
              <a href="#" className="hover:text-blue-200 transition-colors">Guidelines</a>
              <a href="#" className="hover:text-blue-200 transition-colors">Eligibility</a>
              <a href="#" className="hover:text-blue-200 transition-colors">Contact</a>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-extrabold text-[#003366] mb-4">Empowering the Future Leaders</h2>
          <p className="text-slate-600 text-lg">
            Registration is now open for the 2026 Student Laptop Scheme. 
            Fill in the form below to apply for a high-performance educational laptop.
          </p>
        </motion.div>

        <section className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 px-8 py-6 border-b border-slate-200">
            <h3 className="text-xl font-bold text-[#003366]">Scheme Registration Form</h3>
            <p className="text-slate-500 text-sm">Please ensure all details are accurate according to your official records.</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Full Name</label>
                <input
                  required
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-[#003366] focus:border-transparent outline-none transition-all"
                  placeholder="As per CNIC/B-Form"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Father's Name</label>
                <input
                  required
                  type="text"
                  name="fatherName"
                  value={formData.fatherName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-[#003366] focus:border-transparent outline-none transition-all"
                  placeholder="Full Father's Name"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Phone Number</label>
                <input
                  required
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className={cn(
                    "w-full px-4 py-3 rounded-lg border outline-none transition-all",
                    status === 'error' && !validatePhone(formData.phone) ? "border-red-500 focus:ring-red-200" : "border-slate-300 focus:ring-2 focus:ring-[#003366]"
                  )}
                  placeholder="e.g. 03001234567"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Class / Grade</label>
                <input
                  required
                  type="text"
                  name="className"
                  value={formData.className}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-[#003366] focus:border-transparent outline-none transition-all"
                  placeholder="e.g. BS Computer Science (Sem 4)"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">School / College Name</label>
              <input
                required
                type="text"
                name="schoolName"
                value={formData.schoolName}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-[#003366] focus:border-transparent outline-none transition-all"
                placeholder="Full Institution Name"
              />
            </div>

            {status === 'error' && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2 p-4 bg-red-50 text-red-700 rounded-lg border border-red-100"
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm">{errorMsg}</p>
              </motion.div>
            )}

            {status === 'success' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-3 p-8 bg-green-50 text-green-800 rounded-lg border border-green-100 text-center"
              >
                <CheckCircle2 className="w-12 h-12 text-green-500" />
                <div>
                  <h4 className="text-xl font-bold">Application Submitted!</h4>
                  <p className="text-sm text-green-700 mt-1">Your application has been successfully received. We will contact you via your provided phone number.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="mt-4 px-6 py-2 bg-green-800 text-white rounded-full text-sm font-medium hover:bg-green-900 transition-colors"
                >
                  Apply for another student
                </button>
              </motion.div>
            )}

            {status !== 'success' && (
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full bg-[#003366] text-white py-4 rounded-lg font-bold text-lg hover:bg-[#002244] active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {status === 'submitting' ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Submit Official Application'
                )}
              </button>
            )}
          </form>
        </section>

        <footer className="mt-12 text-center text-slate-500 text-sm pb-12">
          <p>© 2026 Ministry of Higher Education & Information Technology. All rights reserved.</p>
          <div className="flex justify-center gap-4 mt-2">
            <a href="/admin/login" className="hover:text-[#003366] underline">Admin Access</a>
            <span>•</span>
            <a href="#" className="hover:text-[#003366] underline">Privacy Policy</a>
          </div>
        </footer>
      </main>
    </div>
  );
}
