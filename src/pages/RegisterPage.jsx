// import React, { useState } from 'react';
// import { useNavigate, Link } from 'react-router-dom';

// function RegisterPage() {
//   const [formData, setFormData] = useState({
//     fullName: '',
//     email: '',
//     username: '',
//     password: '',
//     confirmPassword: ''
//   });
//   const navigate = useNavigate();

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prevData => ({
//       ...prevData,
//       [name]: value
//     }));
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     // Here you would typically handle registration logic
//     // For now, just navigate to login page
//     navigate('/');
//   };

//   return (
//     <div className="h-screen w-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50">
//       <div className="p-10 rounded-2xl bg-white border border-indigo-100 shadow-xl w-96 transform transition duration-500 hover:shadow-2xl">
//         <div className="mb-6 text-center">
//           <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">Create Account</h1>
//           <p className="text-gray-500 mt-2">Join our community today</p>
//         </div>
        
//         <form className="flex flex-col" onSubmit={handleSubmit}>
//           {/* Full Name Input */}
//           <div className="mb-4">
//             <label className="block text-gray-700 font-medium mb-2 text-sm">FULL NAME</label>
//             <div className="relative">
//               <input
//                 type="text"
//                 name="fullName"
//                 value={formData.fullName}
//                 onChange={handleChange}
//                 placeholder="Enter your full name"
//                 className="w-full p-3 pl-4 border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
//                 required
//               />
//             </div>
//           </div>

//           {/* Email Input */}
//           <div className="mb-4">
//             <label className="block text-gray-700 font-medium mb-2 text-sm">EMAIL</label>
//             <div className="relative">
//               <input
//                 type="email"
//                 name="email"
//                 value={formData.email}
//                 onChange={handleChange}
//                 placeholder="Enter your email"
//                 className="w-full p-3 pl-4 border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
//                 required
//               />
//             </div>
//           </div>

//           {/* Username Input */}
//           <div className="mb-4">
//             <label className="block text-gray-700 font-medium mb-2 text-sm">USERNAME</label>
//             <div className="relative">
//               <input
//                 type="text"
//                 name="username"
//                 value={formData.username}
//                 onChange={handleChange}
//                 placeholder="Choose a username"
//                 className="w-full p-3 pl-4 border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
//                 required
//               />
//             </div>
//           </div>

//           {/* Password Input */}
//           <div className="mb-4">
//             <label className="block text-gray-700 font-medium mb-2 text-sm">PASSWORD</label>
//             <div className="relative">
//               <input
//                 type="password"
//                 name="password"
//                 value={formData.password}
//                 onChange={handleChange}
//                 placeholder="Create a password"
//                 className="w-full p-3 pl-4 border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
//                 required
//               />
//             </div>
//           </div>

//           {/* Confirm Password Input */}
//           <div className="mb-6">
//             <label className="block text-gray-700 font-medium mb-2 text-sm">CONFIRM PASSWORD</label>
//             <div className="relative">
//               <input
//                 type="password"
//                 name="confirmPassword"
//                 value={formData.confirmPassword}
//                 onChange={handleChange}
//                 placeholder="Confirm your password"
//                 className="w-full p-3 pl-4 border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
//                 required
//               />
//             </div>
//           </div>

//           {/* Register Button */}
//           <button 
//             type="submit"
//             className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium transform transition-all duration-300 hover:shadow-lg hover:translate-y-px focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50"
//           >
//             Create Account
//           </button>
          
//           <div className="mt-6 text-center">
//             <span className="text-gray-500 text-sm">Already have an account? </span>
//             <Link to="/" className="text-indigo-600 text-sm font-medium hover:text-indigo-800">Sign in</Link>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

// export default RegisterPage;




import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function RegisterPage() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:5000/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to register");
      }

      alert("Registration Successful!");
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen flex items-center justify-center bg-white">
      <div className="p-12 rounded-xl bg-white border border-gray-100 shadow-lg w-96 max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold text-gray-800">
            Create Account
          </h1>
          <p className="text-gray-500 mt-2 text-sm">Join our community today</p>
        </div>

        {error && (
          <div className="mb-5 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-md">{error}</div>
        )}

        <form className="flex flex-col" onSubmit={handleSubmit}>
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Username
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Choose a username"
              className="w-full p-2.5 border border-gray-200 rounded-md bg-gray-50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
              required
            />
          </div>

          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
              className="w-full p-2.5 border border-gray-200 rounded-md bg-gray-50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              className="w-full p-2.5 border border-gray-200 rounded-md bg-gray-50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
              required
            />
          </div>

          <button
            type="submit"
            className="bg-emerald-600 text-white py-2.5 px-4 rounded-md font-medium transition-all duration-200 hover:bg-emerald-700 focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

          <div className="mt-6 text-center pt-4 border-t border-gray-100">
            <span className="text-gray-600 text-sm">Already have an account?</span>{" "}
            <Link to="/" className="text-emerald-600 text-sm font-medium hover:text-emerald-700">
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RegisterPage;
