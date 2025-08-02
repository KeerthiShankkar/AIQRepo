// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";

// const LoginPage = () => {
//     const [username, setUsername] = useState("");
//     const [password, setPassword] = useState("");
//     const [error, setError] = useState("");
//     const navigate = useNavigate();

//     const handleLogin = async (e) => {
//         e.preventDefault();
//         setError("");

//         try {
//             const response = await fetch("http://127.0.0.1:5000/login", {
//                 method: "POST",
//                 headers: {
//                     "Content-Type": "application/json",
//                 },
//                 body: JSON.stringify({ username, password }),
//             });

//             const data = await response.json();

//             if (response.ok) {
//                 navigate("/main"); 
//             } else {
//                 setError(data.error || "Login failed");
//             }
//         } catch (error) {
//             setError("Server error, try again later");
//         }
//     };

//     const handleSignUp = () => {
//         navigate("/register");
//     };

//     return (
//         <div className="h-screen w-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50">
//             <div className="p-10 rounded-2xl bg-white border border-indigo-100 shadow-xl w-96 transition duration-500 hover:scale-102 hover:shadow-2xl">
//                 <div className="mb-6 text-center">
//                     <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
//                         Welcome Back
//                     </h1>
//                     <p className="text-gray-500 mt-2">Sign in to your account</p>
//                 </div>

//                 {error && (
//                     <div className="mb-4 text-red-500 text-center text-sm">{error}</div>
//                 )}

//                 <form className="flex flex-col" onSubmit={handleLogin}>
//                     {/* Username Input */}
//                     <div className="mb-4">
//                         <input
//                             type="text"
//                             value={username}
//                             onChange={(e) => setUsername(e.target.value)}
//                             placeholder="Username"
//                             className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                         />
//                     </div>

//                     {/* Password Input */}
//                     <div className="mb-6">
//                         <input
//                             type="password"
//                             value={password}
//                             onChange={(e) => setPassword(e.target.value)}
//                             placeholder="Password"
//                             className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                         />
//                     </div>

//                     {/* Login Button */}
//                     <button
//                         type="submit"
//                         className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium transition-all duration-300 hover:shadow-lg hover:translate-y-px"
//                     >
//                         Sign In
//                     </button>

//                     {/* Sign Up */}
//                     <div className="mt-4 text-center">
//                         <span className="text-gray-500 text-sm">Don't have an account?</span>
//                         <button
//                             onClick={handleSignUp}
//                             className="text-indigo-600 text-sm font-medium hover:text-indigo-800 px-1"
//                         >
//                             Sign up
//                         </button>
//                     </div>
//                 </form>
//             </div>
//         </div>
//     );
// };

// export default LoginPage;


import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const LoginPage = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
    
        try {
            const response = await fetch("http://127.0.0.1:5000/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ username, password }),
            });
    
            const data = await response.json();
    
            if (response.ok) {
                localStorage.setItem("user_id", data.user_id);  
                navigate("/main");
            } else {
                setError(data.error || "Login failed");
            }
        } catch (error) {
            setError("Server error, try again later");
        }
    };
    
    const handleSignUp = () => {
        navigate("/register");
    };

    return (
        <div className="h-screen w-screen flex items-center justify-center bg-white">
            <div className="p-12 rounded-xl bg-white border border-gray-100 shadow-lg w-96 max-w-md">
                <div className="mb-8 text-center">
                    <h1 className="text-2xl font-semibold text-gray-800">
                        Welcome to <span className="text-emerald-600">AIQ</span>
                    </h1>
                    <p className="text-gray-500 mt-2 text-sm">Sign in to your account</p>
                </div>

                {error && (
                    <div className="mb-5 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-md">{error}</div>
                )}

                <form className="flex flex-col" onSubmit={handleLogin}>
                    {/* Username Input */}
                    <div className="mb-5">
                        <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                            Username
                        </label>
                        <input
                            id="username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter your username"
                            className="w-full p-2.5 border border-gray-200 rounded-md bg-gray-50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                        />
                    </div>

                    {/* Password Input */}
                    <div className="mb-6">
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            className="w-full p-2.5 border border-gray-200 rounded-md bg-gray-50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                        />
                        <div className="mt-1 text-right">
                            <a href="#" className="text-xs text-emerald-600 hover:text-emerald-700">
                                Forgot password?
                            </a>
                        </div>
                    </div>

                    {/* Login Button */}
                    <button
                        type="submit"
                        className="bg-emerald-600 text-white py-2.5 px-4 rounded-md font-medium transition-all duration-200 hover:bg-emerald-700 focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
                    >
                        Sign In
                    </button>

                    {/* Sign Up */}
                    <div className="mt-6 text-center pt-4 border-t border-gray-100">
                        <span className="text-gray-600 text-sm">Don't have an account?</span>{" "}
                        <button
                            onClick={handleSignUp}
                            className="text-emerald-600 text-sm font-medium hover:text-emerald-700"
                        >
                            Create account
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;