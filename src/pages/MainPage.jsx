import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useNavigate } from "react-router-dom";

const formatResponse = (response, theme) => {
  if (typeof response !== 'string') {
    try {
      response = JSON.stringify(response, null, 2);
    } catch (error) {
      response = String(response); 
    }
  }

  const isListLike = response.split('\n').some(line => 
    line.trim().startsWith('-') || 
    line.trim().startsWith('*') || 
    line.trim().match(/^\d+\./)
  );

  const isParagraphLong = response.split('\n').some(line => line.length > 200);

  const isCode = response.trim().startsWith('```') || 
                 response.trim().split('\n').some(line => line.trim().startsWith('    ') || line.trim().startsWith('\t'));

  const isJson = response.trim().startsWith('{') || response.trim().startsWith('[');

  if (isCode) {
    return {
      type: 'code',
      content: response
    };
  }

  if (isJson) {
    return {
      type: 'json',
      content: response
    };
  }

  if (isListLike) {
    return {
      type: 'list',
      content: response
    };
  }

  if (isParagraphLong) {
    // Try to add structure to long text
    const paragraphs = response.split('\n\n').map(para => {
      // Detect potential headings
      const headingMatch = para.match(/^(#{1,6})\s(.+)/);
      if (headingMatch) {
        return {
          type: 'heading',
          level: headingMatch[1].length,
          text: headingMatch[2]
        };
      }
      return {
        type: 'paragraph',
        text: para
      };
    });

    return {
      type: 'structured',
      content: paragraphs
    };
  }

  // Default to simple paragraph
  return {
    type: 'paragraph',
    content: response
  };
};

const ResponseRenderer = ({ response, theme }) => {
  const formattedResponse = formatResponse(response, theme);

  const renderContent = () => {
    switch (formattedResponse.type) {
      case 'code':
        return (
          <pre className={`p-4 rounded-lg overflow-x-auto whitespace-pre-wrap break-words ${
            theme === 'dark' 
              ? 'bg-white-800 text-gray-200' 
              : 'bg-gray-100 text-gray-800'
          }`}>
            <code>{formattedResponse.content}</code>
          </pre>
        );

      case 'json':
        return (
          <pre className={`p-4 rounded-lg overflow-x-auto whitespace-pre-wrap break-words ${
            theme === 'dark' 
              ? 'bg-white-800 text-gray-200' 
              : 'bg-gray-100 text-gray-800'
          }`}>
            {formattedResponse.content}
          </pre>
        );

      case 'list':
        return (
          <Markdown 
            remarkPlugins={[remarkGfm]}
            components={{
              ul: ({node, ...props}) => (
                <ul 
                  {...props} 
                  className={`list-disc pl-6 ${
                    theme === 'dark' 
                      ? 'text-gray-300' 
                      : 'text-gray-700'
                  }`} 
                />
              ),
              ol: ({node, ...props}) => (
                <ol 
                  {...props} 
                  className={`list-decimal pl-6 ${
                    theme === 'dark' 
                      ? 'text-gray-300' 
                      : 'text-gray-700'
                  }`} 
                />
              )
            }}
          >
            {formattedResponse.content}
          </Markdown>
        );

      case 'structured':
        return formattedResponse.content.map((section, index) => {
          if (section.type === 'heading') {
            const HeadingTag = `h${Math.min(section.level, 6)}`;
            return (
              <HeadingTag 
                key={index} 
                className={`font-bold mt-4 mb-2 ${
                  theme === 'dark' 
                    ? 'text-emerald-400' 
                    : 'text-emerald-600'
                }`}
              >
                {section.text}
              </HeadingTag>
            );
          }
          return (
            <p 
              key={index} 
              className={`mb-4 ${
                theme === 'dark' 
                  ? 'text-gray-300' 
                  : 'text-gray-700'
              }`}
            >
              {section.text}
            </p>
          );
        });

      default:
        return (
          <p 
            className={`whitespace-pre-wrap break-words ${
              theme === 'dark' 
                ? 'text-gray-300' 
                : 'text-gray-700'
            }`}
          >
            {formattedResponse.content}
          </p>
        );
    }
  };

  return (
    <div className="prose max-w-full">
      {renderContent()}
    </div>
  );
};

const AIQChatPage = () => {
  const [userInput, setUserInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [theme, setTheme] = useState("light");
  const [error, setError] = useState(null);
  const [quizDetails, setQuizDetails] = useState(null);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const navigate = useNavigate();

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  const startNewChat = () => {
    setMessages([]);
    setIsMenuOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleSubmit = async (e) => {
    const userId = localStorage.getItem("user_id");
    console.log(userId)
    e.preventDefault();
    if (userInput.trim() === "") return;

    setError(null);

    const newMessages = [...messages, { text: userInput, sender: "user" }];
    setMessages(newMessages);
    setUserInput("");
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = "56px";
    }

    // Show typing indicator
    setIsTyping(true);

    try {
      // Make API call to Flask backend for quiz generation
      const response = await axios.post('http://localhost:5000/generateResult', {
        id: userId,
        prompt: userInput,
      });
    
      // Log full response for debugging
      console.log('Full Response:', response);
    
      // Adjust response extraction based on actual backend structure
      const aiResponse = response.data.response?.content || 
                         response.data.response || 
                         response.data || 
                         "No response received";
    
      // Store the quiz ID in localStorage if present
      if (response.data && response.data.quiz_id) {
        localStorage.setItem("quiz_id", response.data.quiz_id);
        console.log("Quiz ID stored in localStorage:", response.data.quiz_id);
      } else {
        console.warn("Quiz ID not found in response");
      }
    
      // Add AI response to chat
      setMessages(prevMessages => [
        ...prevMessages, 
        { 
          text: aiResponse, 
          sender: "aiq",
          isFormatted: true  // New flag to indicate advanced formatting
        }
      ]);
    
      // Try to parse the response as JSON quiz
      try {
        const parsedQuiz = JSON.parse(aiResponse);
        setQuizDetails(parsedQuiz);
      } catch (parseError) {
        console.warn("Could not parse quiz JSON:", parseError);
      }
    
      // ✅ Call the second API immediately after getting quiz_id
      if (response.data.quiz_id) {
        const responseTwo = await axios.post('http://localhost:5000/getQuizQuestions', {
          quiz_id: response.data.quiz_id  // ✅ Pass the quiz ID received from the first API
        });
    
        console.log("Quiz Questions Response:", responseTwo.data);
      }
      
    } catch (error) {
      console.error("Error generating response:", error);
    
      // Set error message
      const errorMessage = error.response?.data?.error || 
                           error.message || 
                           "Sorry, there was an error processing your request.";
    
      setMessages(prevMessages => [
        ...prevMessages, 
        { text: errorMessage, sender: "aiq", isError: true }
      ]);
    
      setError(errorMessage);
    } finally {
      
      setIsTyping(false);
    }
  }    

  const generateQuizLink = async () => {
    setIsMenuOpen(false);

    if (!quizDetails) {
      setMessages(prevMessages => [
        ...prevMessages, 
        { 
          text: "Please generate a quiz first by sending a topic.", 
          sender: "aiq", 
          isError: true 
        }
      ]);
      return;
    }

    // Show typing indicator
    setIsTyping(true);

    try {
      // Call backend to generate quiz link
      const response = await axios.post('http://localhost:5000/generateQuizLink', {
        id: 'current_user_id',
        title: `Quiz on ${userInput}`,
        questions: quizDetails
      });

      const { quiz_id, quiz_link } = response.data;
      
      // Add message about quiz generation with the button to go to quiz
      setMessages(prevMessages => [
        ...prevMessages, 
        { 
          text: "Quiz generated successfully! Click the button below to start your quiz.", 
          sender: "aiq",
          isFormatted: true
        },
        {
          text: quiz_link,
          sender: "aiq",
          isQuizLink: true,
          quizId: quiz_id  // Store quiz ID for the button
        }
      ]);

    } catch (error) {
      console.error("Error generating quiz link:", error);
      
      // Set error message
      const errorMessage = error.response?.data?.error || 
                           error.message || 
                           "Sorry, there was an error generating the quiz link.";

      // Add error message to chat
      setMessages(prevMessages => [
        ...prevMessages, 
        { text: errorMessage, sender: "aiq", isError: true }
      ]);
    } finally {
      // Hide typing indicator
      setIsTyping(false);
    }
  };

  // Function to navigate to quiz page
  const goToQuiz = (quizId) => {
    // If quizId is provided, store it in localStorage so quiz page can use it
    if (quizId) {
      localStorage.setItem("current_quiz_id", quizId);
    }
    // Navigate to the quiz route
    navigate("/quiz");
  };

  // Function to navigate to dashboard page
  const goToDashboard = () => {
    navigate("/dashboard");
    setIsMenuOpen(false);
  };
  
  // Function to log out user
  const logoutUser = () => {
    localStorage.removeItem("user_id");
    localStorage.removeItem("quiz_id");
    navigate("/login");
    setIsMenuOpen(false);
  };

  const renderMessage = (msg) => {
    if (msg.isError) {
      return (
        <div className="text-red-600">{msg.text}</div>
      );
    }
  
    if (msg.isQuizLink) {
      return (
        <div className="flex flex-col space-y-3">
          <a 
            href={msg.text} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-emerald-500 hover:underline break-all"
          >
            {msg.text}
          </a>
          {/* New Take Quiz button */}
          <button
            onClick={() => goToQuiz(msg.quizId)}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium flex items-center justify-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="8" y1="12" x2="16" y2="12"></line>
              <line x1="12" y1="8" x2="12" y2="16"></line>
            </svg>
            Take Quiz
          </button>
          <Link to="/quiz">
    <button>Go to Quiz</button>
</Link>
        </div>
      );
    }
  
    if (msg.isFormatted) {
      return (
        <ResponseRenderer 
          response={msg.text} 
          theme={theme} 
        />
      );
    }
  
    return (
      <div className="text-white-700">{msg.text}</div>
    );
  };

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "56px";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 240)}px`;
    }
  }, [userInput]);

  return (
    <div className={`flex flex-col h-screen ${
      theme === "dark" ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"
    } transition-colors duration-200`}>
      {/* Header */}
      <header className={`${
        theme === "dark" ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
      } shadow-lg p-4 flex justify-between items-center border-b transition-colors duration-200`}>
        <div className="flex items-center space-x-3">
          <div className="h-8 w-8 rounded-full bg-emerald-600 flex items-center justify-center">
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="white" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              className="h-5 w-5"
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <h1 className="text-xl font-bold">AIQ Chat</h1>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={toggleTheme}
            className={`p-2 rounded-full transition shadow-md ${
              theme === "dark" ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-100 hover:bg-gray-200"
            }`}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
              </svg>
            )}
          </button>
          
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            className={`p-2 rounded-full transition shadow-md ${
              theme === "dark" ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-100 hover:bg-gray-200"
            }`}
            aria-label="Open menu"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>
      </header>

      {/* Welcome message when chat is empty */}
      {messages.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className={`${
              theme === "dark" ? "bg-gray-800" : "bg-white"
            } p-8 rounded-2xl shadow-xl max-w-md`}
          >
            <div className="h-16 w-16 bg-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="white" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                className="h-8 w-8"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
            </div>
            <h2 className="text-2xl font-bold mb-2">Welcome to AIQ Chat</h2>
            <p className={`mb-6 ${theme === "dark" ? "text-gray-300" : "text-gray-600"}`}>
              I'm AIQ, Ready to Create Some Quiz?
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button 
                className="p-3 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition text-sm"
                onClick={() => setUserInput("Generate a quiz about science")}
              >
                Science Quiz
              </button>
              <button 
                className="p-3 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition text-sm"
                onClick={() => setUserInput("Create a quiz about world history")}
              >
                History Quiz
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Chat Messages */}
      {messages.length > 0 && (
        <div className={`flex-1 overflow-y-auto p-4 space-y-4 ${
          theme === "dark" ? "bg-gray-900" : "bg-gray-50"
        }`}>
          {messages.map((msg, index) => (
            <motion.div 
              key={index} 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.sender === "aiq" && (
                <div className="h-8 w-8 rounded-full bg-emerald-600 flex items-center justify-center mr-2 mt-1 flex-shrink-0">
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="white" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    className="h-5 w-5"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                  </svg>
                </div>
              )}
              
              <div
                className={`p-4 rounded-2xl shadow-md max-w-md ${
                  msg.sender === "user" 
                    ? "bg-emerald-600 text-white" 
                    : msg.isError
                      ? "bg-red-600 text-white"
                      : theme === "dark" 
                        ? "bg-gray-800 text-white border border-gray-700" 
                        : "bg-white text-gray-800 border border-gray-200"
                }`}
              >
                {renderMessage(msg)}
              </div>
              
              {msg.sender === "user" && (
                <div className="h-8 w-8 rounded-full bg-emerald-600 flex items-center justify-center ml-2 mt-1 flex-shrink-0">
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="white" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    className="h-5 w-5"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                </div>
              )}
            </motion.div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="h-8 w-8 rounded-full bg-emerald-600 flex items-center justify-center mr-2 mt-1 flex-shrink-0">
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="white" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  className="h-5 w-5"
                >
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              </div>
              
              <div className={`p-4 rounded-2xl shadow-md ${
                theme === "dark" ? "bg-gray-800 border border-gray-700" : "bg-white border border-gray-200"
              }`}>
                <div className="flex space-x-2">
                  <div className="h-2 w-2 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                  <div className="h-2 w-2 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                  <div className="h-2 w-2 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: "600ms" }}></div>
                </div>
              </div>
            </motion.div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      )}

      {/* Input Section */}
      <div className={`${
        theme === "dark" ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
      } border-t shadow-md p-4 transition-colors duration-200`}>
        <div className="max-w-4xl mx-auto relative">
          <form onSubmit={handleSubmit} className="relative flex items-center gap-3">
            <textarea
              ref={textareaRef}
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message AIQ... (Enter to send, Shift+Enter for new line)"
              className={`flex-1 p-4 rounded-xl border outline-none resize-none min-h-[56px] max-h-60 shadow-sm transition-colors duration-200 ${
                theme === "dark" 
                  ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400" 
                  : "bg-white border-gray-300 text-gray-700 placeholder-gray-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500"
              }`}
              rows={1}
            />

            <button
              type="submit"
              disabled={!userInput.trim() || isTyping}
              className={`p-3 rounded-full transition shadow-md ${
                userInput.trim() && !isTyping
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                  : theme === "dark"
                    ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                <line x1="22" y1="2" x2="11" y2="13"></line>
              </svg>
            </button>
          </form>
          
          <div className={`mt-2 text-xs text-center font-bold ${
            theme === "dark" ? "text-gray-400" : "text-gray-500"
          }`}>
            AIQ by NEXYS
          </div>
        </div>
      </div>

      {/* Sidebar Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className={`fixed inset-0 ${
                theme === "dark" ? "bg-black" : "bg-gray-900"
              } z-40`}
              onClick={() => setIsMenuOpen(false)}
            />
            
            {/* Sidebar */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className={`fixed top-0 right-0 w-80 h-full ${
                theme === "dark" 
                  ? "bg-gray-800 border-gray-700 text-white" 
                  : "bg-white border-gray-200 text-gray-900"
              } shadow-2xl border-l p-6 flex flex-col z-50 transition-colors duration-200`}
            >
              <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold flex items-center">
                  <div className="h-6 w-6 rounded-full bg-emerald-600 flex items-center justify-center mr-2">
                    <svg 
                      xmlns="http://www.w3.org/2000/svg" 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      stroke="white" 
                      strokeWidth="2" 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      className="h-3 w-3"
                    >
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                      <polyline points="22 4 12 14.01 9 11.01"></polyline>
                    </svg>
                  </div>
                  Menu
                </h2>
                
                <button
                  onClick={() => setIsMenuOpen(false)}
                  className={`p-2 rounded-full ${
                    theme === "dark" ? "hover:bg-gray-700" : "hover:bg-gray-100"
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </div>
              
              <div className="space-y-2 mb-6">
                <button
                  onClick={startNewChat}
                  className={`flex items-center w-full p-3 rounded-lg transition ${
                    theme === "dark" 
                      ? "hover:bg-gray-700" 
                      : "hover:bg-gray-100"
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mr-3"
                  >
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                  </svg>
                  New Chat
                </button>
                
                <button
                  onClick={generateQuizLink}
                  className={`flex items-center w-full p-3 rounded-lg transition ${
                    theme === "dark" 
                      ? "hover:bg-gray-700" 
                      : "hover:bg-gray-100"
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mr-3"
                  >
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                    <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
                    <path d="M9 14h6"></path>
                    <path d="M9 10h6"></path>
                    <path d="M9 18h6"></path>
                  </svg>
                  Generate Quiz Link
                </button>
                
                <button
                  onClick={goToDashboard}
                  className={`flex items-center w-full p-3 rounded-lg transition ${
                    theme === "dark" 
                      ? "hover:bg-gray-700" 
                      : "hover:bg-gray-100"
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mr-3"
                  >
                    <rect x="3" y="3" width="7" height="7"></rect>
                    <rect x="14" y="3" width="7" height="7"></rect>
                    <rect x="14" y="14" width="7" height="7"></rect>
                    <rect x="3" y="14" width="7" height="7"></rect>
                  </svg>
                  Dashboard
                </button>
              </div>
              
              <div className="mt-auto">
                <button
                  onClick={logoutUser}
                  className={`flex items-center w-full p-3 rounded-lg transition ${
                    theme === "dark" 
                      ? "hover:bg-gray-700 text-red-400" 
                      : "hover:bg-gray-100 text-red-600"
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mr-3"
                  >
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                  </svg>
                  Logout
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      
    </div>
  );
};

export default AIQChatPage;