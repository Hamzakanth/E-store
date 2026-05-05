// ═══════════════════════════════════════
// REGISTER PAGE — Real API auth
// ═══════════════════════════════════════
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '../../components/ui/Button';
import useAuthStore from '../../store/authStore';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const { register, loading } = useAuthStore();
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Valid email required';
    if (!form.password || form.password.length < 8) errs.password = 'Min 8 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;
    try {
      await register({ name: form.name, email: form.email, password: form.password, phone: form.phone });
      navigate('/');
    } catch (err) {
      setApiError(err.message || 'Registration failed');
    }
  };

  const Field = ({ label, name, type = 'text', placeholder }) => (
    <div>
      <label className="text-xs font-medium text-text-secondary mb-1 block">{label}</label>
      <input type={type} value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} placeholder={placeholder}
        className={`w-full px-4 py-2.5 rounded-lg border text-sm outline-none transition-all
          ${errors[name] ? 'border-danger' : 'border-gray-200 focus:border-accent-blue focus:ring-1 focus:ring-accent-blue'}`} />
      {errors[name] && <p className="text-xs text-danger mt-1">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-black text-lg">TV</span>
          </div>
          <h1 className="text-2xl font-bold text-text-primary">Create your account</h1>
          <p className="text-text-secondary text-sm mt-1">Join <span className="font-semibold">TechVerse</span> by Hamza today</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-8">
          {apiError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-danger">{apiError}</div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Full Name" name="name" placeholder="John Doe" />
            <Field label="Email" name="email" type="email" placeholder="you@example.com" />
            <Field label="Phone" name="phone" placeholder="+1 (555) 000-0000" />
            <Field label="Password" name="password" type="password" placeholder="Min 8 characters" />
            <Field label="Confirm Password" name="confirmPassword" type="password" placeholder="Repeat password" />
            <Button type="submit" size="lg" className="w-full" loading={loading}>Create Account</Button>
          </form>
        </div>

        <p className="text-center text-sm text-text-secondary mt-6">
          Already have an account? <Link to="/login" className="text-accent-blue font-semibold hover:underline">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
