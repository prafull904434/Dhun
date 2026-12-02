import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { errorMessage } from '../api/client';
import AuthShell from '../components/AuthShell';
import { useAuth } from '../context/AuthContext';

export default function SignUp() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Quick checks in the browser for fast feedback. The backend checks again with @Valid.
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await signup(form.name, form.email, form.password);
      navigate('/home', { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Sign up failed. Please try again.'));
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="Free forever. Start listening in seconds."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-white hover:underline">Log in</Link></>}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Name
          <input className="input" autoComplete="name" required maxLength={50} value={form.name}
            onChange={update('name')} placeholder="What should we call you?" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Email
          <input type="email" className="input" autoComplete="email" required value={form.email}
            onChange={update('email')} placeholder="you@example.com" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Password
          <input type="password" className="input" autoComplete="new-password" required minLength={6} maxLength={72}
            value={form.password} onChange={update('password')} placeholder="At least 6 characters" />
        </label>
        {error && <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>}
        <button type="submit" className="btn-primary mt-2 py-3"
          disabled={submitting || !form.name.trim() || !form.email || !form.password}>
          {submitting ? 'Creating account…' : 'Sign up'}
        </button>
      </form>
    </AuthShell>
  );
}
