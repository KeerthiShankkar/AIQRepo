import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom"; // Import for navigation

const QuizPage = () => {
  const [quiz, setQuiz] = useState(null);
  const [error, setError] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [marks, setMarks] = useState(null); 
  const quizId = localStorage.getItem("quiz_id");
  const userId = localStorage.getItem("user_id")
  const navigate = useNavigate();

  useEffect(() => {
    const quiz_id = localStorage.getItem("quiz_id");
    if (!quiz_id) {
      setError("No quiz ID found in local storage");
      return;
    }

    async function fetchQuiz() {
      try {
        console.log("Fetching quiz with ID:", quiz_id);
        const response = await axios.post("http://localhost:5000/quizGet", { quiz_id });
        setQuiz(response.data);
        setSelectedAnswers(Array(response.data.questions.length).fill(null)); 
      } catch (error) {
        console.error("Failed to fetch quiz", error);
        setError(error.response?.data?.error || "Failed to fetch quiz");
      }
    }
    fetchQuiz();
  }, []);

  const handleOptionSelect = (questionIndex, option) => {
    setSelectedAnswers((prev) => {
      const newAnswers = [...prev];
      newAnswers[questionIndex] = option.charAt(0); // Store only the first letter (option ID)
      return newAnswers;
    });
  };

  const isQuizCompleted = quiz && selectedAnswers.length === quiz.questions.length && selectedAnswers.every((answer) => answer !== null);

  const handleSubmit = async () => {
    if (!isQuizCompleted) return;

    try {
      console.log("Submitting answers:", selectedAnswers);

      const response = await axios.post("http://localhost:5000/genMarks", {
        selectedOptions: selectedAnswers,
        quizId: quizId,
      });

      if (response.status === 200) {
        setMarks(response.data.marks);
      } else {
        alert("Something went wrong");
      }
    } catch (error) {
      console.error("Error submitting quiz:", error);
      alert("Failed to submit quiz");
    }
  };
  const handleSubmit2 = async () => {
    try {
      const response = await axios.post("http://localhost:5000/internalDbApi", {
        quizId: quizId,
        userId: userId,
        score: marks,
      });
      console.log("Saved to DB:", response.data);
      navigate('/main')
    } catch (error) {
      console.error("Error saving to DB:", error);
    }
  };

  if (error) {
    return <div className="text-center text-lg text-red-500">{error}</div>;
  }

  if (!quiz) return <div className="text-center text-lg">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">{quiz.title}</h1>

      {marks === null ? (
        <>
          {quiz.questions.map((q, index) => (
            <div key={index} className="p-4 mb-4 border rounded-lg">
              <h2 className="font-semibold mb-2">{q.question}</h2>
              <div className="grid gap-2">
                {q.options.map((option, i) => (
                  <button
                    key={i}
                    className={`w-full text-left p-2 border rounded ${
                      selectedAnswers[index] === option.charAt(0) ? "bg-blue-500 text-white" : "bg-white text-black"
                    }`}
                    onClick={() => handleOptionSelect(index, option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button
            className={`w-full p-2 mt-4 text-white font-bold rounded ${
              isQuizCompleted ? "bg-green-500 hover:bg-green-600" : "bg-gray-400 cursor-not-allowed"
            }`}
            onClick={handleSubmit}
            disabled={!isQuizCompleted}
          >
            Submit
          </button>
        </>
      ) : (
        <div className="text-center">
          <h2 className="text-xl font-semibold mt-4">Your Score: {marks}/{quiz.questions.length}</h2>
          <button
            className="w-full p-2 mt-4 text-white font-bold rounded bg-blue-500 hover:bg-blue-600"
            onClick={handleSubmit2} // Redirect on click
          >
            Continue
          </button>
        </div>
      )}
    </div>
  );
};

export default QuizPage;
