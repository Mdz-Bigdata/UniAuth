'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

type LoginType = 'emailCode' | 'phoneCode' | 'password';

export default function LoginPage() {
  const [loginType, setLoginType] = useState<LoginType>('emailCode');
  const [showPasswordLogin, setShowPasswordLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countdown, setCountdown] = useState(0);
  
  const { login, loginWithCode, sendVerificationCode, isLoading } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  const handleSendCode = async () => {
    if (countdown > 0) return;
    
    const identifier = loginType === 'emailCode' ? email : phone;
    const type = loginType === 'emailCode' ? 'email' : 'phone';
    
    if (!identifier) {
      setError(type === 'email' ? t.emailRequired : t.phoneRequired);
      return;
    }
    
    try {
      const sent = await sendVerificationCode(identifier, type);
      if (sent) {
        setSuccess(t.codeSent);
        setError('');
        setCountdown(60);
        const timer = setInterval(() => {
          setCountdown(prev => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        setError(t.codeError);
      }
    } catch (err) {
      setError(t.codeError);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    try {
      let successLogin = false;
      
      if (showPasswordLogin) {
        if (!email) {
          setError(t.emailRequired);
          setIsSubmitting(false);
          return;
        }
        if (!password) {
          setError(t.passwordRequired);
          setIsSubmitting(false);
          return;
        }
        successLogin = await login(email, password);
      } else {
        const identifier = loginType === 'emailCode' ? email : phone;
        const type = loginType === 'emailCode' ? 'email' : 'phone';
        
        if (!identifier) {
          setError(type === 'email' ? t.emailRequired : t.phoneRequired);
          setIsSubmitting(false);
          return;
        }
        if (!code) {
          setError(t.codeRequired);
          setIsSubmitting(false);
          return;
        }
        successLogin = await loginWithCode(identifier, code, type);
      }
      
      if (successLogin) {
        setSuccess(t.loginSuccess);
        setTimeout(() => {
          router.push('/');
        }, 1000);
      } else {
        setError(t.loginError);
      }
    } catch (err) {
      setError(t.loginError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-xl dark:bg-gray-800">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            {t.loginPage}
          </h2>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setLoginType('emailCode')}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              loginType === 'emailCode'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            {t.emailCodeLogin}
          </button>
          <button
            type="button"
            onClick={() => setLoginType('phoneCode')}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              loginType === 'phoneCode'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            {t.phoneCodeLogin}
          </button>
        </div>
        
        <div className="text-center">
          <button
            type="button"
            onClick={() => setShowPasswordLogin(!showPasswordLogin)}
            className="text-sm text-blue-600 hover:text-blue-500 dark:text-blue-400"
          >
            {showPasswordLogin ? t.switchToCode : t.switchToPassword}
          </button>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4 rounded-md shadow-sm">
            {showPasswordLogin ? (
              <>
                <div>
                  <label htmlFor="email" className="sr-only">
                    {t.email}
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    className="relative block w-full rounded-lg border-0 px-3 py-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:z-10 focus:ring-2 focus:ring-inset focus:ring-blue-600 dark:bg-gray-700 dark:text-white dark:ring-gray-600 dark:placeholder-gray-400"
                    placeholder={t.email}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="password" className="sr-only">
                    {t.password}
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    className="relative block w-full rounded-lg border-0 px-3 py-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:z-10 focus:ring-2 focus:ring-inset focus:ring-blue-600 dark:bg-gray-700 dark:text-white dark:ring-gray-600 dark:placeholder-gray-400"
                    placeholder={t.password}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </>
            ) : (
              <>
                {loginType === 'emailCode' && (
                  <div>
                    <label htmlFor="email" className="sr-only">
                      {t.email}
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      className="relative block w-full rounded-lg border-0 px-3 py-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:z-10 focus:ring-2 focus:ring-inset focus:ring-blue-600 dark:bg-gray-700 dark:text-white dark:ring-gray-600 dark:placeholder-gray-400"
                      placeholder={t.email}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                )}
                
                {loginType === 'phoneCode' && (
                  <div>
                    <label htmlFor="phone" className="sr-only">
                      {t.phone}
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      className="relative block w-full rounded-lg border-0 px-3 py-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:z-10 focus:ring-2 focus:ring-inset focus:ring-blue-600 dark:bg-gray-700 dark:text-white dark:ring-gray-600 dark:placeholder-gray-400"
                      placeholder={t.phone}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                )}
                
                <div className="flex gap-2">
                  <input
                    id="code"
                    name="code"
                    type="text"
                    autoComplete="one-time-code"
                    className="relative flex-1 rounded-lg border-0 px-3 py-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:z-10 focus:ring-2 focus:ring-inset focus:ring-blue-600 dark:bg-gray-700 dark:text-white dark:ring-gray-600 dark:placeholder-gray-400"
                    placeholder={t.verificationCode}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={handleSendCode}
                    disabled={countdown > 0 || isLoading}
                    className="px-4 py-3 rounded-lg bg-gray-200 text-gray-900 font-medium hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 whitespace-nowrap"
                  >
                    {countdown > 0 ? `${countdown}${t.seconds}` : t.sendCode}
                  </button>
                </div>
              </>
            )}
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/30 dark:text-red-400">
              {error}
            </div>
          )}
          
          {success && (
            <div className="rounded-lg bg-green-50 p-3 text-sm text-green-600 dark:bg-green-900/30 dark:text-green-400">
              {success}
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={isSubmitting || isLoading}
              className="group relative flex w-full justify-center rounded-lg bg-blue-600 px-3 py-3 text-sm font-semibold text-white hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting || isLoading ? '...' : t.loginButton}
            </button>
          </div>
        </form>

        <div className="mt-6 border-t border-gray-200 pt-6 dark:border-gray-700">
          <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            {t.noAccount}{' '}
            <Link
              href="/register"
              className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
            >
              {t.registerNow}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
