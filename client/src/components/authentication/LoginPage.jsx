import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash, faEnvelope, faLock, faCircleCheck, faCircleExclamation, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import '@fortawesome/fontawesome-svg-core/styles.css';
import './toastifyCustom.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    const cleanEmail = email.trim();
    const newErrors = {};

    if (!cleanEmail) newErrors.email = '*Please provide an email';
    else if (!EMAIL_REGEX.test(cleanEmail)) newErrors.email = '*Please enter a valid email address';

    if (!password) newErrors.password = '*Please provide a password';

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setIsLoading(true);

    try {
      const { data } = await axios.post(
        'https://e-bursary-backend.onrender.com/api/signin',
        { email: cleanEmail, password }
      );

      const { token, student, role, name } = data;

      // remove any previous login first
      sessionStorage.clear();
      localStorage.clear();

      const session = {
        authToken: token,
        student: JSON.stringify(student),
        userName: name,
        userId: student?.user_id ?? '',
        role,
      };

      // always save to sessionStorage (your pages read this)
      Object.entries(session).forEach(([key, value]) => {
        sessionStorage.setItem(key, value);
        if (rememberMe) localStorage.setItem(key, value);
      });

      if (role === 'Student' && student?.user_id) {
        let uploaded = false;
        try {
          const res = await axios.get(
            `https://e-bursary-backend.onrender.com/api/upload/status/${student.user_id}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          uploaded = res.data?.uploaded === true;
        } catch (err) {
          console.error('Failed to fetch document status:', err);
        }
        sessionStorage.setItem('documentUploaded', uploaded ? 'true' : 'false');
        if (rememberMe) localStorage.setItem('documentUploaded', uploaded ? 'true' : 'false');
      }

      const destinations = {
        Student: '/studentdashboard',
        Admin: '/admindashboard',
        Committee: '/committeedashboard',
      };

      if (!destinations[role]) {
        toast.warning('Role not recognized', {
          containerId: 'loginToast',
          icon: <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#fca311' }} />,
        });
        setIsLoading(false);
        return;
      }

      toast.success('Login successful', {
        containerId: 'loginToast',
        icon: <FontAwesomeIcon icon={faCircleCheck} style={{ color: '#00ff88' }} />,
      });

      setTimeout(() => navigate(destinations[role]), 800);
    } catch (err) {
      console.error('Login error:', err);

      let message = 'Something went wrong. Please try again.';

      if (!err.response) {
        message = 'Cannot reach the server. Check your internet and try again. The server may be waking up.';
      } else if (err.response.status === 404 || err.response.status === 401) {
        // same message for both, so attackers can't tell which emails exist
        message = 'Invalid email or password';
      } else if (err.response.status === 400) {
        message = err.response.data?.message || 'Please fill in all fields';
      }

      toast.error(message, {
        containerId: 'loginToast',
        icon: <FontAwesomeIcon icon={faCircleExclamation} style={{ color: '#ffffff' }} />,
      });

      setIsLoading(false);
    }
  };

const togglePasswordVisibility = () => {
setShowPassword((prevState) => !prevState);
};

return (
<div className="flex items-center justify-center -mt-5 md:-mt-20 min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-3 md:p-4">
<div className=" p-5 md:p-8 w-12/12 md:w-11/12 max-w-md backdrop-blur-xl bg-white/80 border border-gray-300 shadow-xl rounded-2xl transition-all duration-300 transform hover:scale-[1.01]">
<h2 className=" text-[#14213d] text-2xl md:text-3xl font-bold text-center mb-1">Welcome back</h2>

<h2 className="text-2xl md:text-[1.8rem] text-[#14213d] font-bold text-center mb-6">Sign in</h2>
<form onSubmit={handleSubmit}>
<div className="mb-4">
<label htmlFor="email" className="block text-[#14213d] font-semibold mb-1">
Email
</label>
<div className="flex items-center border border-gray-300 rounded-lg focus-within:ring-2 focus-within:ring-[#14213d] px-3">
<FontAwesomeIcon icon={faEnvelope} className="text-[#14213d] text-lg mr-2" />
<input
  type="email"
  id="email"
  name="email"
  required
  autoComplete="email"
  className="w-full py-2 focus:outline-none"
  value={email}
  onChange={(e) => setEmail(e.target.value.replace(/\s/g, ''))}
  placeholder="Enter your email"
/>
</div>
{errors.email && <div className="text-red-500 mt-1">{errors.email}</div>}
</div>


<div className="mb-4 relative">
<label htmlFor="password" className="block text-gray-700 font-semibold mb-1">
Password
</label>
<div className="flex items-center border border-gray-300 rounded-lg focus-within:ring-2 focus-within:ring-[#14213d] px-3">
<FontAwesomeIcon icon={faLock} className="text-[#14213d] text-base  mr-2" />
<input
  type={showPassword ? 'text' : 'password'}
  id="password"
  name="password"
  required
  autoComplete="current-password"
  className="w-full py-2 focus:outline-none"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
  placeholder="Enter your password"
/>
<span
className="text-lg inline-flex items-center cursor-pointer text-[#14213d] ml-2"
onClick={togglePasswordVisibility}
>
<FontAwesomeIcon icon={showPassword ? faEye : faEyeSlash} />
</span>
</div>
{errors.password && <div className="text-red-500 mt-1">{errors.password}</div>}
</div>


<div className="mb-4 flex items-center justify-between">
<div className="flex items-center">
<input
type="checkbox"
id="rememberMe"
name="rememberMe"
className="h-4 w-4 md:h-4.5 md:w-4.5 text-gray-600 cursor-pointer border-gray-300 rounded focus:ring-gray-500"
checked={rememberMe}
onChange={(e) => setRememberMe(e.target.checked)}
/>
<label htmlFor="rememberMe" className="ml-2 text-[#14213d]">
Remember me
</label>
</div>
<Link to="/forgotpassword" className="ml-2 text-blue-600 hover:text-blue-800">
Forgot password?
</Link>
</div>

<button
  type="submit"
  disabled={isLoading}
  className="w-full text-white font-bold focus:ring-2 focus:ring-indigo-600 py-2 rounded-lg bg-[#14213d] hover:bg-gray-700 cursor-pointer transition disabled:opacity-60 disabled:cursor-not-allowed"
>
  {isLoading ? 'Signing in...' : 'Sign in'}
</button>

<div className="text-center mt-4">
<span className=" text-[#14213d]">Don't have an account? </span>
<Link to="/register" className=" text-blue-600 hover:text-blue-800">
Create an Account
</Link>
</div>
</form>
<ToastContainer containerId="loginToast" position="top-center"/>
</div>
</div>
);
};

export default LoginPage;
