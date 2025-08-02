from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os
import bcrypt  
from supabase import create_client
import ollama
import re

load_dotenv()
import uuid
import json



url = os.environ.get("SUPABASE_URL")
key = os.environ.get("SUPABASE_KEY")


supabase_client = create_client(url, key)

app = Flask(__name__)
CORS(app)

@app.route('/signup', methods=['POST'])
def signup():
    try:
        data = request.json
        username = data.get("username")
        password = data.get("password")

        if not username or not password:
            return jsonify({"error": "Username and password are required"}), 400

        existing_user = supabase_client.table("loginDetails").select("username").eq("username", username).execute()
        if existing_user.data:
            return jsonify({"error": "Username already exists"}), 409

        hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

        
        supabase_client.table("loginDetails").insert({
            "username": username,
            "hashedPassword": hashed_password
        }).execute()

        return jsonify({"message": "User registered successfully"}), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/login', methods=['POST'])
def login():
    try:
        data = request.json
        username = data.get("username")
        password = data.get("password")

        if not username or not password:
            return jsonify({"error": "Username and password are required"}), 400

        response = supabase_client.table("loginDetails").select("*").eq("username", username).execute()
        users = response.data

        if not users:
            return jsonify({"error": "User not found"}), 404

        user = users[0]  
        hashed_password = user["hashedPassword"].encode("utf-8")

        if bcrypt.checkpw(password.encode("utf-8"), hashed_password):
            return jsonify({
                "message": "Login successful",
                "user_id": user["id"]
            }), 200
        else:
            return jsonify({"error": "Invalid password"}), 401

    except Exception as e:
        return jsonify({"error": str(e)}), 500


def sanitize_json_response(response_text):


    cleaned_text = re.sub(r"<think>.*?</think>\s*", "", response_text, flags=re.DOTALL).strip()
    
    cleaned_text = re.sub(r'^```json\s*', '', cleaned_text)
    cleaned_text = re.sub(r'```\s*$', '', cleaned_text)
    
    json_match = re.search(r'\{.*\}', cleaned_text, re.DOTALL)
    if json_match:
        cleaned_text = json_match.group(0)
    
    return cleaned_text

@app.route('/generateResult', methods=['POST'])
def generate_quiz():
    data = request.json
    topic = data.get("prompt", "").strip()
    user_id = data.get("id")  

    if not topic:
        return jsonify({"error": "No topic provided"}), 400

    prompt = f"""
    CRITICAL INSTRUCTION: Generate STRICTLY FORMATTED JSON QUIZ

    OUTPUT CONSTRAINTS:
    - MUST produce a VALID JSON object
    - NO additional text, comments, or explanations
    - EXACTLY match the specified JSON schema
    - RIGOROUS adherence to structure is MANDATORY

    QUIZ GENERATION RULES:
    1. Create exactly 5 multiple-choice questions
    2. Each question MUST have:
       - Precise, clear wording
       - 4 distinct answer options
       - Labeled options (A:, B:, C:, D:)
       - ONE definitively correct answer

    PRECISE JSON SCHEMA:
    {{
      "quiz_topic": "{topic}",
      "id": "{user_id}",
      "questions": [
        {{
          "question": "Formal, academically-phrased question",
          "options": [
            "A: Comprehensive first option", 
            "B: Distinct alternative option", 
            "C: Plausible but incorrect option", 
            "D: Another strategic option"
          ],
          "correct_answer": "Exact letter matching correct option"
        }},
        {{
          "question": "Second formal question",
          "options": [
            "A: Option A",
            "B: Option B",
            "C: Option C",
            "D: Option D"
          ],
          "correct_answer": "Correct answer letter"
        }},
        {{
          "question": "Third formal question",
          "options": [
            "A: Option A",
            "B: Option B",
            "C: Option C",
            "D: Option D"
          ],
          "correct_answer": "Correct answer letter"
        }},
        {{
          "question": "Fourth formal question",
          "options": [
            "A: Option A",
            "B: Option B",
            "C: Option C",
            "D: Option D"
          ],
          "correct_answer": "Correct answer letter"
        }},
        {{
          "question": "Fifth formal question",
          "options": [
            "A: Option A",
            "B: Option B",
            "C: Option C",
            "D: Option D"
          ],
          "correct_answer": "Correct answer letter"
        }}
      ]
    }}
    This is just the SCHEMA for the JSON format use the proper options for the questions relevant to the question 

    VALIDATION REQUIREMENTS:
    - Ensure zero grammatical errors
    - Use professional, academic language
    - Create intellectually challenging options
    - Avoid overly simplistic or trick questions
    - Maintain consistent difficulty level
    - Demonstrate deep subject matter expertise

    FORMAT WARNING:
    ANY deviation from this JSON structure will result in AUTOMATIC REJECTION. 
    PRECISION is your sole objective.

    CURRENT TOPIC: {topic}
    """

    max_retries = 3
    for attempt in range(max_retries):
        try:
            response = ollama.chat(
                model="deepseek-r1:1.5b",
                messages=[{"role": "user", "content": prompt}]
            )

            response_text = response.get("message", {}).get("content", "").strip()
            
            cleaned_response = sanitize_json_response(response_text)
            quiz_data = json.loads(cleaned_response)
            
          
            if not quiz_data.get('questions') or len(quiz_data['questions']) != 5:
                raise ValueError("Invalid number of questions")

            quiz_id = str(uuid.uuid4())


            supabase_client.table("quizzes").insert({
                "id": quiz_id,
                "created_by": user_id,
                "title": quiz_data.get("quiz_topic", ""),
                "questions": quiz_data.get("questions", [])
            }).execute()
            quiz_link = f"http://localhost:5173/{quiz_id}"
            return jsonify({"quiz_id": quiz_id, "quiz_link": quiz_link, **quiz_data})

        except (json.JSONDecodeError, ValueError) as e:
            print(f"Attempt {attempt + 1} failed: {e}")
            
            if attempt == max_retries - 1:
                return jsonify({
                    "error": "Failed to generate a valid quiz. Please try again.",
                    "details": str(e)
                }), 500

    return jsonify({"error": "Unable to generate quiz"}), 500




@app.route('/getQuizQuestions',methods=['POST'])
def getQuizQuestions():
    data = request.json
    quiz_id = data['quiz_id']
    response = supabase_client.table("quizzes").select("*").eq("id", quiz_id).single().execute()
    if response.data:
        print(response.data)
        return jsonify({"message":"Success"})
    else:
        return jsonify({"error": "Quiz not found"}), 404

@app.route('/quizGet', methods=["POST"])
def get_quiz():
    try:
        print("Received request data:", request.get_json())
        
        data = request.get_json()
        quiz_id = data.get('quiz_id')
        
        if not quiz_id:
            print("No quiz ID provided")
            return jsonify({"error": "No quiz ID provided"}), 400
        
        print(f"Querying quiz with ID: {quiz_id}")
        
        response = supabase_client.table("quizzes").select("*").eq("id", quiz_id).execute()
        
        print("Supabase response:", response)
        
        if not response.data:
            print(f"No quiz found with ID: {quiz_id}")
            return jsonify({"error":"Quiz not found"}), 404
        
        quiz_data = response.data[0]
        
        return jsonify({
            "id": quiz_data["id"],
            "title": quiz_data["title"],
            "questions": quiz_data["questions"]
        })
    except Exception as e:

        import traceback
        print("Full error traceback:")
        traceback.print_exc()
        return jsonify({"error":"Failed to fetch quiz", "details":str(e)}), 500


@app.route('/genMarks', methods=['POST'])
def genMarks():
    data = request.json
    quizId = data.get('quizId')
    quizAnswers = data.get('selectedOptions', [])

    if not quizId or not isinstance(quizAnswers, list):
        return jsonify({"error": "Invalid input"}), 400

    marks = 0

    response = supabase_client.table("quizzes").select("questions").eq("id", quizId).execute()

    if response.data:
        questions = response.data[0].get('questions', [])

        correct_answers = [q.get('correct_answer') for q in questions if 'correct_answer' in q]
        

        marks = sum(1 for correct, user in zip(correct_answers, quizAnswers) if correct == user)

        return jsonify({
            "message": "Quiz evaluated successfully!",
            "correct_answers": correct_answers,
            "marks": marks,
            "total_questions": len(correct_answers)
        }), 200
    else:
        return jsonify({"error": "Quiz not found"}), 404


@app.route('/internalDbApi', methods=['POST'])
def internalDbApi():
    data = request.json
    user_id = data.get('userId')     
    quiz_id = data.get('quizId')      
    user_marks = data.get('score')    
    print(f"User: {user_id}, Quiz: {quiz_id}, Score: {user_marks}")


    
    result_id = str(uuid.uuid4())

    supabase_client.table('quiz_results').insert({
        "id":result_id,
        "quiz_id":quiz_id,
        "user_id":user_id,
        "score":user_marks
    }).execute()

    return jsonify({"message": "success"})


@app.route('/getUserNameForQuizResults', methods=['POST'])
def getUserNameForQuizResults():
    data = request.json
    userId = data.get('user_id')

    userName = supabase_client.table('loginDetails').select("username").eq("id", userId).execute()
    
    if userName.data:
        print(userName)
        return jsonify({"username": userName.data[0]['username']})
    else:
        print("Error")
        return jsonify({"error": "User not found"}), 404



@app.route('/getScoreOfUser', methods=['GET'])
def getScoreOfUser():
    user_id = request.args.get('user_id')  

    if not user_id:
        return jsonify({"error": "user_id is required"}), 400
    result = supabase_client.table("quiz_results").select("score,quiz_id,quizzes(title)").eq("user_id",user_id).execute()
    print(result)
    return jsonify({"message": "success", "data": result.data}), 200
    
@app.route('/getTheNextInfo',methods=['POST'])
def somethingAPI():
    return jsonify({})


if __name__ == "__main__":
    app.run(debug=True)
