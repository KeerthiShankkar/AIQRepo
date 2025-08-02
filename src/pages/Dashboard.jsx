import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Dashboard = () => {
  const [username, setUsername] = useState('');
  const [data, setData] = useState([]);
  const userId = localStorage.getItem('user_id');


  useEffect(() => {
    const fetchUsername = async () => {
      try {
        const response = await axios.post("http://127.0.0.1:5000/getUserNameForQuizResults", {
          user_id: userId,
        });

        const fetchedUsername = response.data.username;
        setUsername(fetchedUsername);
        localStorage.setItem("user_name", fetchedUsername);
      } catch (error) {
        console.log("Error fetching username:", error);
      }
    };

    if (userId) {
      const cachedUsername = localStorage.getItem("user_name");
      if (!cachedUsername) {
        fetchUsername();
      } else {
        setUsername(cachedUsername);
      }
    }
  }, [userId]);

  //  Get Quiz Score Data (console log only)
  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const response = await axios.get("http://127.0.0.1:5000/getScoreOfUser", {
          params: { user_id: userId }
        });
        console.log("Quiz data:", response.data);
      } catch (error) {
        console.log("Error fetching quiz data:", error);
      }
    };

    if (userId) {
      fetchDetails();
    }
  }, [userId]);

  return (
    <>
      <div className="tableContainer">
        <h1 className="text-center font-bold text-3xl">Previous Quiz Scores</h1>
        <br />
        <h3>Username: {username || 'Loading...'}</h3>
      </div>

      <div className="tableData p-4">
        <div className="w-full max-w-4xl overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="border border-gray-300 px-4 py-2 text-left">Quiz</th>
                <th className="border border-gray-300 px-4 py-2 text-left">Score</th>
              </tr>
            </thead>
            <tbody>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2">Indiana</td>
                <td className="border border-gray-300 px-4 py-2">Indianapolis</td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2">Ohio</td>
                <td className="border border-gray-300 px-4 py-2">Columbus</td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2">Michigan</td>
                <td className="border border-gray-300 px-4 py-2">Detroit</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
