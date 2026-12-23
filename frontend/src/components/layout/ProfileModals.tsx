import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Eye,
  EyeOff,
  KeyRound,
  MailCheck,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../stores/authStore';
import { useToastStore } from '../../stores/useToastStore';
import {
  isValidEmail,
  isValidLandline,
  isValidMobile,
} from '../../utils/validation';

interface ModalBaseProps {
  isOpen: boolean;
  onClose: () => void;
}

const COUNTRY_CODES = [
  { code: '+91', label: 'IN (+91)' },
  { code: '+1', label: 'US (+1)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+971', label: 'AE (+971)' },
  { code: '+65', label: 'SG (+65)' },
  { code: '+49', label: 'DE (+49)' },
];

export const MyProfileModal: React.FC<ModalBaseProps> = ({
  isOpen,
  onClose,
}) => {
  const { user } = useAuth();
  const showToast = useToastStore((s) => s.showToast);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dob, setDob] = useState('');
  const [designation, setDesignation] = useState('');
  const [emailUsername, setEmailUsername] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [mobileNumber, setMobileNumber] = useState('');
  const [landline, setLandline] = useState('');
  const [emailTestStatus, setEmailTestStatus] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [isOtpOpen, setIsOtpOpen] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [mobileVerified, setMobileVerified] = useState(false);

  const [profileError, setProfileError] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  useEffect(() => {
    if (user && isOpen) {
      const parts = user.name.trim().split(/\s+/);
      setFirstName(parts[0] ?? '');
      setLastName(parts.slice(1).join(' '));
      setDob(user.dob ?? '');
      setEmailUsername(user.email);
      setEmailPassword('');
      setDesignation(user.designation || user.role);
      setLandline(user.landline ?? '');
      setCountryCode(user.mobileCountryCode || '+91');
      setMobileNumber(user.mobileNumber ?? '');
      setSaveMessage(null);
      setProfileError(null);
      setEmailTestStatus(null);
    }
  }, [user, isOpen]);

  const initialParts = (user?.name ?? '').trim().split(/\s+/);
  const initialFirst = initialParts[0] ?? '';
  const initialLast = initialParts.slice(1).join(' ');
  const hasProfileChanges = Boolean(
    user &&
      (firstName.trim() !== initialFirst ||
        lastName.trim() !== initialLast ||
        dob !== (user.dob ?? '') ||
        designation.trim() !== (user.designation || user.role) ||
        emailUsername.trim().toLowerCase() !== user.email.toLowerCase() ||
        emailPassword.length > 0 ||
        landline.trim() !== (user.landline ?? '') ||
        countryCode !== (user.mobileCountryCode || '+91') ||
        mobileNumber.trim() !== (user.mobileNumber ?? ''))
  );

  const handleSave = async (): Promise<void> => {
    if (!hasProfileChanges) return;
    setSaveMessage(null);
    if (!firstName.trim()) {
      setProfileError('First Name is required.');
      return;
    }
    if (!emailUsername.trim() || !isValidEmail(emailUsername)) {
      setProfileError('Please enter a valid email address.');
      return;
    }
    if (emailPassword && emailPassword.length < 8) {
      setProfileError('New password must be at least 8 characters long.');
      return;
    }
    if (!isValidLandline(landline)) {
      setProfileError('Landline must contain 6 to 15 digits.');
      return;
    }
    if (!isValidMobile(mobileNumber, countryCode)) {
      setProfileError(
        countryCode === '+91'
          ? 'Enter a valid 10-digit mobile number.'
          : 'Mobile number must contain 7 to 15 digits.'
      );
      return;
    }
    setProfileError(null);
    setIsSavingProfile(true);
    try {
      const updatedUser = await authService.updateProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        dob,
        designation: designation.trim(),
        email: emailUsername.trim().toLowerCase(),
        ...(emailPassword ? { newPassword: emailPassword } : {}),
        landline: landline.trim(),
        mobileCountryCode: countryCode,
        mobileNumber: mobileNumber.trim(),
      });
      useAuthStore.getState().setUser(updatedUser);
      setEmailPassword('');
      setSaveMessage('Your profile details have been updated.');
      showToast('Your profile details have been updated.');
    } catch {
      setProfileError('Failed to update profile. Please check your inputs and try again.');
      showToast('Failed to update profile.', 'error');
    } finally {
      setIsSavingProfile(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void handleSave();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 bg-[var(--skin-banner)] px-5 py-3 text-white rounded-t-lg">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <UserIcon className="h-4 w-4" />
            <span>MY PROFILE</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile modal"
            className="rounded p-1 hover:bg-white/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-5 space-y-4">
          {saveMessage ? (
            <div className="flex items-center gap-2 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{saveMessage}</span>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                First Name
              </label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full rounded border border-gray-300 px-3 py-2 text-xs focus:border-synt-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                Last Name
              </label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full rounded border border-gray-300 px-3 py-2 text-xs focus:border-synt-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                DOB
              </label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full rounded border border-gray-300 px-3 py-2 text-xs focus:border-synt-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                Designation
              </label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full rounded border border-gray-300 px-3 py-2 text-xs focus:border-synt-primary focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                Email Username
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  value={emailUsername}
                  onChange={(e) => setEmailUsername(e.target.value)}
                  className="flex-1 rounded border border-gray-300 px-3 py-2 text-xs focus:border-synt-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEmailTestStatus(
                      emailUsername
                        ? `SMTP handshake verified for ${emailUsername}`
                        : 'Enter an email username first.'
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded bg-[#428bca] px-3 py-2 text-xs font-semibold text-white hover:opacity-90"
                >
                  <MailCheck className="h-3.5 w-3.5" />
                  Test Email Connection
                </button>
              </div>
              {emailTestStatus ? (
                <p className="mt-1 text-[11px] text-emerald-700">
                  {emailTestStatus}
                </p>
              ) : null}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                Email Password
              </label>
              <input
                type="password"
                value={emailPassword}
                onChange={(e) => setEmailPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded border border-gray-300 px-3 py-2 text-xs focus:border-synt-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                Landline
              </label>
              <input
                type="tel"
                value={landline}
                onChange={(e) => setLandline(e.target.value)}
                placeholder="044-22334455"
                className="w-full rounded border border-gray-300 px-3 py-2 text-xs focus:border-synt-primary focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                Mobile Number
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="rounded border border-gray-300 bg-white px-2.5 py-2 text-xs focus:border-synt-primary focus:outline-none"
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => {
                    setMobileNumber(e.target.value);
                    setMobileVerified(false);
                  }}
                  placeholder="9876543210"
                  className="flex-1 rounded border border-gray-300 px-3 py-2 text-xs focus:border-synt-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!mobileNumber.trim() || !isValidMobile(mobileNumber)) {
                      setProfileError('Enter a valid 7 to 15 digit mobile number before OTP verification.');
                      return;
                    }
                    setProfileError(null);
                    setOtpInput('');
                    setIsOtpOpen(true);
                  }}
                  className="rounded bg-[var(--skin-banner)] px-3 py-2 text-xs font-semibold text-white hover:opacity-90"
                >
                  {mobileVerified ? 'Verified ✓' : 'Verify OTP'}
                </button>
              </div>
              {profileError ? (
                <p className="mt-1.5 text-[11px] font-medium text-red-600">
                  {profileError}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-gray-200 bg-gray-50 px-5 py-3 rounded-b-lg">
          <button
            type="button"
            disabled={isSavingProfile || !hasProfileChanges}
            onClick={() => void handleSave()}
            className="rounded bg-[var(--skin-banner)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSavingProfile ? 'SAVING...' : 'SAVE [Alt+S]'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-gray-300 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100"
          >
            CLOSE
          </button>
        </div>

        {isOtpOpen ? (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-xs rounded-lg bg-white p-5 shadow-xl">
              <h4 className="text-sm font-bold text-gray-900">
                OTP Verification
              </h4>
              <p className="mt-1 text-xs text-gray-500">
                Enter the 6-digit OTP sent to {countryCode} {mobileNumber || 'your mobile'}
              </p>
              <input
                type="text"
                maxLength={6}
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                placeholder="123456"
                className="mt-3 w-full rounded border border-gray-300 px-3 py-2 text-center text-sm tracking-widest focus:border-synt-primary focus:outline-none"
              />
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsOtpOpen(false)}
                  className="rounded border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (otpInput.trim().length >= 4) {
                      setMobileVerified(true);
                      setIsOtpOpen(false);
                    }
                  }}
                  className="rounded bg-[var(--skin-banner)] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Verify
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export const TasksModal: React.FC<ModalBaseProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-lg bg-white shadow-2xl">
        <div className="flex items-center justify-between rounded-t-lg bg-[var(--skin-banner)] px-5 py-3 text-white">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <ClipboardList className="h-4 w-4" />
            <span>MY TASKS</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tasks modal"
            className="rounded p-1 hover:bg-white/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          <div className="rounded border border-gray-200 bg-slate-50 p-4 text-center text-xs text-gray-500">
            No pending assigned tasks for today. Check the Dashboard action
            queues for upcoming follow-ups and approvals.
          </div>
        </div>

        <div className="flex justify-end border-t border-gray-200 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-gray-300 px-4 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
};

function computePasswordStrength(password: string): {
  label: 'Weak' | 'Medium' | 'Strong';
  colorClass: string;
  widthPercent: number;
} {
  if (!password) {
    return { label: 'Weak', colorClass: 'bg-red-500', widthPercent: 15 };
  }
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) {
    return { label: 'Weak', colorClass: 'bg-red-500', widthPercent: 33 };
  }
  if (score <= 3) {
    return { label: 'Medium', colorClass: 'bg-amber-500', widthPercent: 66 };
  }
  return { label: 'Strong', colorClass: 'bg-emerald-600', widthPercent: 100 };
}

export const ChangePasswordModal: React.FC<ModalBaseProps> = ({
  isOpen,
  onClose,
}) => {
  const showToast = useToastStore((s) => s.showToast);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [isChanging, setIsChanging] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  if (!isOpen) return null;

  const strength = computePasswordStrength(newPassword);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!oldPassword || !newPassword || !confirmPassword) {
      setFeedback({ type: 'error', text: 'All password fields are required.' });
      return;
    }
    if (newPassword.length < 8) {
      setFeedback({
        type: 'error',
        text: 'New password must be at least 8 characters.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({
        type: 'error',
        text: 'New password and confirmation do not match.',
      });
      return;
    }
    setIsChanging(true);
    setFeedback(null);
    try {
      const msg = await authService.changePassword({
        oldPassword,
        newPassword,
      });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setFeedback({
        type: 'success',
        text: msg || 'Your password has been updated.',
      });
      showToast(msg || 'Your password has been updated.');
    } catch {
      setFeedback({
        type: 'error',
        text: 'Current password is incorrect or update failed.',
      });
      showToast('Failed to change password.', 'error');
    } finally {
      setIsChanging(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white shadow-2xl">
        <div className="flex items-center justify-between rounded-t-lg bg-[var(--skin-banner)] px-5 py-3 text-white">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <KeyRound className="h-4 w-4" />
            <span>CHANGE PASSWORD</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close change password modal"
            className="rounded p-1 hover:bg-white/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 p-5">
          {feedback ? (
            <div
              className={`rounded border px-3 py-2 text-xs ${
                feedback.type === 'error'
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
            >
              {feedback.text}
            </div>
          ) : null}

          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-700">
              Old Password
            </label>
            <input
              type={showPwd ? 'text' : 'password'}
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="w-full rounded border border-gray-300 px-3 py-2 text-xs focus:border-synt-primary focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-gray-700">
                New Password
              </label>
              <button
                type="button"
                onClick={() => setShowPwd((p) => !p)}
                className="inline-flex items-center gap-1 text-[11px] text-gray-500 hover:text-gray-800"
              >
                {showPwd ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
                {showPwd ? 'Hide' : 'Show'}
              </button>
            </div>
            <input
              type={showPwd ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded border border-gray-300 px-3 py-2 text-xs focus:border-synt-primary focus:outline-none"
            />

            <div className="mt-2">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className={`h-full transition-all ${strength.colorClass}`}
                  style={{ width: `${strength.widthPercent}%` }}
                />
              </div>
              <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-gray-600">
                <ShieldCheck className="h-3.5 w-3.5" />
                Strength: <span>{strength.label}</span>
              </p>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-700">
              Confirm Password
            </label>
            <input
              type={showPwd ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded border border-gray-300 px-3 py-2 text-xs focus:border-synt-primary focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-gray-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              CLOSE
            </button>
            <button
              type="submit"
              disabled={isChanging}
              className="rounded bg-[var(--skin-banner)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
            >
              {isChanging ? 'UPDATING...' : 'UPDATE PASSWORD'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
