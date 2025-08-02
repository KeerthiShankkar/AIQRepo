import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import PageOne from './pages/LoginPage';
import MainPage from './pages/MainPage';
import RegisterPage from './pages/RegisterPage';
import QuizDisplay from './pages/QuizDisplay';
import Dashboard from './pages/Dashboard';
const App = () => {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<PageOne />} />
                <Route path="/main" element={<MainPage />}/>
                <Route path="/register" element={<RegisterPage />}/>
                {/* <Route path="/quiz" element={<QuizGenPage />}/> */}
                <Route path="/quiz" element={<QuizDisplay />}/>
                <Route path='/dashboard' element={<Dashboard />}/>
            </Routes>
        </Router>
    );
};

export default App;
