import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
faUser,
faEnvelope,
faPhone,
faLock,
faEye,
faEyeSlash,
faCircleCheck,
faCircleExclamation,
} from '@fortawesome/free-solid-svg-icons';
import '@fortawesome/fontawesome-svg-core/styles.css';
import './toastifyCustom.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^(?:\+254|254|0)[17]\d{8}$/;   // 07xx / 01xx / +2547xx
const NAME_REGEX = /^[A-Za-z][A-Za-z\s'.-]{1,}$/;

const passwordRules = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { label: 'One lowercase letter', test: (p) => /[a-z]/.test(p) },
  { label: 'One number', test: (p) => /\d/.test(p) },
  { label: 'One special character (e.g. @, #, !)', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

const RegisterPage = () => {
const [formData, setFormData] = useState({
name: '',
email: '',
phoneNumber: '',
password: '',
confirmPassword: '',
role: 'Student',
});
const [errors, setErrors] = useState({});
const [isTermsAccepted, setIsTermsAccepted] = useState(false);
const [showPassword, setShowPassword] = useState(false);
const navigate = useNavigate();

const handleSubmit = (e) => {
  e.preventDefault();
  const newErrors = {};

  const name = formData.name.trim();
  const email = formData.email.trim();
  const phone = formData.phoneNumber.trim();

  if (!name) newErrors.name = '*Please provide your full name';
  else if (!NAME_REGEX.test(name)) newErrors.name = '*Name can only contain letters and spaces';

  if (!email) newErrors.email = '*Please provide an email';
  else if (!EMAIL_REGEX.test(email)) newErrors.email = '*Please enter a valid email address';

  if (!phone) newErrors.phoneNumber = '*Please provide a phone number';
  else if (!PHONE_REGEX.test(phone)) newErrors.phoneNumber = '*Enter a valid phone number, e.g. 0712345678';

  if (!formData.password) newErrors.password = '*Please provide a password';
  else if (!passwordRules.every((rule) => rule.test(formData.password))) {
    newErrors.password = '*Password does not meet all the requirements below';
  }

  if (!formData.confirmPassword) newErrors.confirmPassword = '*Please confirm your password';
  else if (formData.password !== formData.confirmPassword) {
    newErrors.confirmPassword = '*Passwords do not match';
  }

  setErrors(newErrors);

  if (Object.keys(newErrors).length > 0) return;

  if (!isTermsAccepted) {
    toast.warning('You must accept the terms and conditions.', {
      containerId: 'loginToast',
      position: 'top-center',
      icon: <FontAwesomeIcon icon={faCircleExclamation} style={{ color: '#ffff' }} />,
    });
    return;
  }

  const payload = {
    name,
    email,
    phoneNumber: phone,
    password: formData.password,
    role: formData.role,
  };

  axios
    .post('https://e-bursary-backend.onrender.com/api/post', payload)
    .then(() => {
      toast.success('Registration successful!', {
        containerId: 'loginToast',
        icon: <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#00ff88' }} />,
      });
      setTimeout(() => navigate('/login'), 3000);
    })
    
.catch((err) => {
let errorMsg = '';
if (err.response && err.response.data) {
if (typeof err.response.data === 'object' && err.response.data.message) {
errorMsg = err.response.data.message.toLowerCase();
} else if (typeof err.response.data === 'object' && err.response.data.error) {
errorMsg = err.response.data.error.toLowerCase();
} else if (typeof err.response.data === 'string') {
errorMsg = err.response.data.toLowerCase();
} else if (Array.isArray(err.response.data) && err.response.data.length > 0) {
errorMsg = String(err.response.data[0]).toLowerCase();
}
}

if (errorMsg.includes('email')) {
setErrors({ email: '*This email is already registered. Please use another.' });
} else if (errorMsg.includes('name')) {
setErrors({ name: '*This name is already registered. Please use another.' });
} else if (errorMsg) {
toast.error(errorMsg, {
icon: <FontAwesomeIcon icon={faCircleExclamation} style={{ color: '#ffffff' }} />,
});
} else {
toast.error('An error occurred. Please try again.', {
icon: <FontAwesomeIcon icon={faCircleExclamation} style={{ color: '#ffffff' }} />,
});
}
});
};

const togglePasswordVisibility = () => {
setShowPassword((prev) => !prev);
};

return (
<div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
<div className="p-6 md:p-8 w-full max-w-md backdrop-blur-xl bg-white/80 border border-gray-300 shadow-xl rounded-2xl transition-all duration-300 transform hover:scale-[1.01]">
<h2 className="text-[#14213d] text-2xl md:text-3xl font-bold text-center mb-6">Create Account</h2>
<form onSubmit={handleSubmit}>
{/* Full Name */}
<div className="mb-4">
<label className="block text-[#14213d] font-semibold mb-1">Full Name</label>
<div className="flex items-center border border-gray-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-[#14213d]">
<FontAwesomeIcon icon={faUser} className="text-[#14213d] text-lg mr-2" />
<input
  type="text"
  required
  minLength={2}
  autoComplete="name"
  className="w-full py-2 focus:outline-none"
  value={formData.name}
  onChange={(e) =>
    setFormData({ ...formData, name: e.target.value.replace(/[^A-Za-z\s'.-]/g, '') })
  }
  placeholder="Enter your full name"
/>
</div>
{errors.name && <div className="text-red-500  mt-1">{errors.name}</div>}
</div>

{/* Email */}
<div className="mb-4">
<label className="block text-[#14213d] font-semibold mb-1">Email</label>
<div className="flex items-center border border-gray-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-[#14213d]">
<FontAwesomeIcon icon={faEnvelope} className="text-[#14213d] text-lg mr-2" />
<input
  type="email"
  required
  autoComplete="email"
  className="w-full py-2 focus:outline-none"
  value={formData.email}
  onChange={(e) => setFormData({ ...formData, email: e.target.value.replace(/\s/g, '') })}
  placeholder="Enter your email"
/>
</div>
{errors.email && <div className="text-red-500 mt-1">{errors.email}</div>}
</div>

{/* Phone */}
<div className="mb-4">
<label className="block text-[#14213d] font-semibold mb-1">Phone Number</label>
<div className="flex items-center border border-gray-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-[#14213d]">
<FontAwesomeIcon icon={faPhone} className="text-[#14213d] text-lg mr-2" />
<input
  type="tel"
  required
  inputMode="numeric"
  maxLength={13}
  autoComplete="tel"
  className="w-full py-2 focus:outline-none"
  value={formData.phoneNumber}
  onChange={(e) =>
    setFormData({
      ...formData,
      phoneNumber: e.target.value.replace(/(?!^\+)[^\d]/g, ''),
    })
  }
  placeholder="e.g. 0712345678"
/>
</div>
{errors.phoneNumber && <div className="text-red-500 mt-1">{errors.phoneNumber}</div>}
</div>

{/* Password */}
<div className="mb-4">
<label className="block text-[#14213d] font-semibold mb-1">Password</label>
<div className="flex items-center border border-gray-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-[#14213d]">
<FontAwesomeIcon icon={faLock} className="text-[#14213d] text-lg mr-2" />
<input
  type={showPassword ? 'text' : 'password'}
  required
  minLength={8}
  autoComplete="new-password"
  className="w-full py-2 focus:outline-none"
  value={formData.password}
  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
  placeholder="Enter your password"
/>
</div>
{errors.password && <div className="text-red-500 mt-1">{errors.password}</div>}
</div>

<ul className="mt-2 space-y-1 text-sm">
  {passwordRules.map((rule) => {
    const passed = rule.test(formData.password);
    return (
      <li key={rule.label} className={passed ? 'text-green-600' : 'text-gray-500'}>
        {passed ? '✓' : '○'} {rule.label}
      </li>
    );
  })}
</ul>

{/* Confirm Password */}
<div className="mb-4">
<label className="block text-[#14213d] font-semibold mb-1">Confirm Password</label>
<div className="flex items-center border border-gray-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-[#14213d]">
<FontAwesomeIcon icon={faLock} className="text-[#14213d] text-lg mr-2" />
<input
  type={showPassword ? 'text' : 'password'}
  required
  autoComplete="new-password"
  className="w-full py-2 focus:outline-none"
  value={formData.confirmPassword}
  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
  placeholder="Confirm your password"
/>
<span
className="ml-2 text-lg text-[#14213d] cursor-pointer"
onClick={togglePasswordVisibility}
>
<FontAwesomeIcon icon={showPassword ? faEye : faEyeSlash} />
</span>
</div>
{errors.confirmPassword && <div className="text-red-500 mt-1">{errors.confirmPassword}</div>}
</div>

{/* Terms */}
<div className="mb-4 flex items-center justify-center">
<input
  type="checkbox"
  id="terms"
  required
  className="h-4 w-4 text-gray-600 cursor-pointer border-gray-300 rounded"
  checked={isTermsAccepted}
  onChange={(e) => setIsTermsAccepted(e.target.checked)}
/>
<label htmlFor="terms" className="ml-2 text-[#14213d]">
I agree with terms and conditions
</label>
</div>

{/* Submit */}
<button
type="submit"
className="text-white w-full font-bold py-2 cursor-pointer rounded-lg bg-[#14213d] hover:bg-gray-700  focus:ring-2 focus:ring-indigo-600"
>
Register
</button>

<div className="text-center mt-4">
<span className="text-[#14213d]">Already have an account? </span>
<Link to="/login" className="text-blue-600 cursor-pointer hover:text-blue-800">Sign in</Link>
</div>
</form>
<ToastContainer containerId="loginToast" position="top-center" autoClose={4000}/>
</div>
</div>
);
};

export default RegisterPage;
