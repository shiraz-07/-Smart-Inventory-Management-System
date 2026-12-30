import { useState } from 'react';
import { User, Lock, CheckCircle2, Mail } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../../components/common/Badge';
import { Spinner } from '../../components/common/Spinner';

export function ProfilePage() {
  const { user, updateLocalUser } = useAuth();
  const toast = useToast();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
    country: user?.address?.country || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPw, setSavingPw] = useState(false);
  const [resending, setResending] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put('/users/profile', {
        name: profileForm.name,
        phone: profileForm.phone,
        address: {
          street: profileForm.street,
          city: profileForm.city,
          state: profileForm.state,
          postalCode: profileForm.postalCode,
          country: profileForm.country,
        },
      });
      updateLocalUser(res.data.data.user);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err.userMessage || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setSavingPw(true);
    try {
      const res = await api.put('/users/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success(res.data.message);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.userMessage || 'Failed to change password.');
    } finally {
      setSavingPw(false);
    }
  };

  const handleResendVerification = async () => {
    setResending(true);
    try {
      const res = await api.post('/auth/resend-verification', { email: user.email });
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.userMessage || 'Could not resend email.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-xl font-extrabold text-white">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">{user?.name}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <span>{user?.email}</span>
              <Badge tone={user?.role === 'admin' ? 'indigo' : 'slate'}>
                {user?.role === 'admin' ? 'Administrator' : 'Customer'}
              </Badge>
              <Badge tone={user?.isVerified ? 'emerald' : 'amber'}>
                {user?.isVerified ? 'Verified' : 'Unverified'}
              </Badge>
            </div>
          </div>
        </div>

        {!user?.isVerified && (
          <button
            onClick={handleResendVerification}
            disabled={resending}
            className="btn-secondary text-xs"
          >
            {resending ? <Spinner size="sm" /> : <Mail className="h-4 w-4" />}
            Resend Verification Email
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Profile Details Form */}
        <form onSubmit={handleProfileSubmit} className="card space-y-5 p-6 lg:col-span-7">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="h-5 w-5 text-brand-600" />
            <h2 className="text-lg font-bold text-slate-900">Personal Information</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Full Name</label>
              <input
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Phone Number</label>
              <input
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="input-field"
                placeholder="+1 (555) 123-4567"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label-text">Email Address (Read-only)</label>
              <input value={user?.email || ''} disabled className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="label-text">Street Address</label>
              <input
                value={profileForm.street}
                onChange={(e) => setProfileForm({ ...profileForm, street: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">City</label>
              <input
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">State / Province</label>
              <input
                value={profileForm.state}
                onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Postal Code</label>
              <input
                value={profileForm.postalCode}
                onChange={(e) => setProfileForm({ ...profileForm, postalCode: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Country</label>
              <input
                value={profileForm.country}
                onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <button type="submit" disabled={savingProfile} className="btn-primary">
            {savingProfile ? <Spinner size="sm" className="text-white" /> : <CheckCircle2 className="h-4 w-4" />}
            Save Profile Changes
          </button>
        </form>

        {/* Change Password Form */}
        <form onSubmit={handlePasswordSubmit} className="card h-fit space-y-4 p-6 lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Lock className="h-5 w-5 text-brand-600" />
            <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
          </div>

          <div>
            <label className="label-text">Current Password</label>
            <input
              type="password"
              required
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">New Password</label>
            <input
              type="password"
              required
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className="input-field"
              placeholder="Minimum 6 characters"
            />
          </div>
          <div>
            <label className="label-text">Confirm New Password</label>
            <input
              type="password"
              required
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              className="input-field"
            />
          </div>

          <button type="submit" disabled={savingPw} className="btn-secondary w-full">
            {savingPw && <Spinner size="sm" />}
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
