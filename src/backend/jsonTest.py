import json

# Your unformatted JSON (as a Python dictionary)
data = {
    "quiz_topic": "Basics of Python",
    "id": "5",
    "questions": [
        {
            "question": "What defines an operating system?",
            "options": ["A: file system", "B: time-sharing", "C: recursive I/O", "D: none of the above"],
            "correct_answer": "A"
        },
        {
            "question": "How does a computer manage tasks?",
            "options": ["A: time-sharing", "B: multiprocessing", "C: recursive I/O", "D: none of the above"],
            "correct_answer": "B"
        },
        {
            "question": "Define a variable in Python",
            "options": ["A: string literal", "B: integer literal", "C: boolean literal", "D: None value", "E: none of the above"],
            "correct_answer": "A"
        },
        {
            "question": "What is a loop used for in programming?",
            "options": ["A: summing numbers", "B: printing messages", "C: comparing values", "D: all that above", "E: none of the above"],
            "correct_answer": "D"
        },
        {
            "question": "Name Python's built-in functions",
            "options": ["A: len()", "B: max()", "C: min()", "D: None value", "E: none of the above"],
            "correct_answer": "A"
        }
    ]
}

# Convert to formatted JSON string
formatted_json = json.dumps(data, indent=4)

# Print formatted JSON
print(formatted_json)
