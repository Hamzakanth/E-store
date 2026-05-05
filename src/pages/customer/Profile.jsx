// ═══════════════════════════════════════
// PROFILE PAGE — API-connected profile management
// ═══════════════════════════════════════
import { useState } from 'react';
import { motion } from 'framer-motion';
import Button from '../../components/ui/Button';
import useAuthStore from '../../store/authStore';

const Profile = () => {
  const { user, updateProfile, changePassword } = useAuthStore();
  const [tab, setTab] = useState('profile');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await updateProfile(profileForm);
      setSuccess('Profile updated successfully');
    } catch (err) {
      setError(err.message || 'Update failed');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    try {
      await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      setSuccess('Password changed successfully');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(err.message || 'Password change failed');
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile' },
    { id: 'password', label: 'Password' },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold text-text-primary mb-8">Account Settings</h1>

      <div className="flex gap-2 mb-6">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => { setTab(t.id); setError(''); setSuccess(''); }}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-all cursor-pointer
              ${tab === t.id ? 'bg-primary text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {success && <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">{success}</div>}
      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-danger">{error}</div>}

      <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-gray-100 p-6">
        {tab === 'profile' && (
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-text-secondary mb-1 block">Email</label>
              <input type="email" value={user?.email || ''} disabled
                className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm bg-gray-50 text-text-secondary" />
            </div>
            <div>
              <label className="text-xs font-medium text-text-secondary mb-1 block">Name</label>
              <input type="text" value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-accent-blue focus:ring-1 focus:ring-accent-blue outline-none" />
            </div>
            <div>
              <label className="text-xs font-medium text-text-secondary mb-1 block">Phone</label>
              <input type="text" value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-accent-blue focus:ring-1 focus:ring-accent-blue outline-none" />
            </div>
            <Button type="submit">Save Changes</Button>
          </form>
        )}

        {tab === 'password' && (
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-text-secondary mb-1 block">Current Password</label>
              <input type="password" value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-accent-blue focus:ring-1 focus:ring-accent-blue outline-none" />
            </div>
            <div>
              <label className="text-xs font-medium text-text-secondary mb-1 block">New Password</label>
              <input type="password" value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-accent-blue focus:ring-1 focus:ring-accent-blue outline-none" />
            </div>
            <div>
              <label className="text-xs font-medium text-text-secondary mb-1 block">Confirm New Password</label>
              <input type="password" value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-accent-blue focus:ring-1 focus:ring-accent-blue outline-none" />
            </div>
            <Button type="submit">Change Password</Button>
          </form>
        )}
      </motion.div>
    </div>
  );
};

export default Profile;
