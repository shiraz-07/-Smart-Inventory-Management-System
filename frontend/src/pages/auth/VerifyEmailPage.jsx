import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Mail } from 'lucide-react';
import api from '../../api/axios';
import { Spinner } from '../../components/common/Spinner';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Verification token is missing from the link.');
      return;
    }

    let cancelled = false;
    api
      .get(`/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then((res) => {
        if (!cancelled) {
          setStatus('success');
          setMessage(res.data.message);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setStatus('error');
          setMessage(err.userMessage || 'Verification link is invalid or expired.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleResend = async (e) => {
    e.preventDefault();
    setResending(true);
    try {
      const res = await api.post('/auth/resend-verification', { email });
      setMessage(res.data.message);
    } catch (err) {
      setMessage(err.userMessage || 'Could not resend verification email.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="card w-full max-w-md p-8 text-center">
        {status === 'loading' && (
          <>
            <Spinner size="lg" className="mx-auto mb-4" />
            <h2 className="text-xl font-bold text-slate-900">Verifying your email...</h2>
            <p className="mt-1 text-sm text-slate-500">Please wait a moment.</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">Email Verified!</h2>
            <p className="mt-2 text-sm text-slate-600">{message}</p>
            <Link to="/login" className="btn-primary mt-6 w-full">
              Sign In to Your Account
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <XCircle className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">Verification Failed</h2>
            <p className="mt-2 text-sm text-slate-600">{message}</p>

            <form onSubmit={handleResend} className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-left">
              <label className="label-text">Request a new verification link</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10"
                  placeholder="Enter your account email"
                />
              </div>
              <button type="submit" disabled={resending} className="btn-secondary w-full">
                {resending && <Spinner size="sm" />}
                Resend Verification Email
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
