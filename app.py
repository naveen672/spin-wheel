from flask import Flask, render_template, request, jsonify
import sqlite3
import random
import os

app = Flask(__name__)
DB_FILE = 'spin_wheel.db'

def init_db():
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS users
                 (email TEXT PRIMARY KEY, prize TEXT, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP)''')
    conn.commit()
    conn.close()

init_db()

SECTIONS = [
    {"label": "1000 Rs", "value": "1000rs", "prob": 0.001, "color": "#FF0000"},
    {"label": "50 Rs", "value": "50rs", "prob": 0.01, "color": "#FF7F00"},
    {"label": "10 Rs", "value": "10rs", "prob": 0.05, "color": "#FFFF00"},
    {"label": "5 Rs", "value": "5rs", "prob": 0.1878, "color": "#00FF00"},
    {"label": "4 Rs", "value": "4rs", "prob": 0.1878, "color": "#0000FF"},
    {"label": "3 Rs", "value": "3rs", "prob": 0.1878, "color": "#4B0082"},
    {"label": "2 Rs", "value": "2rs", "prob": 0.1878, "color": "#9400D3"},
    {"label": "1 Rs", "value": "1rs", "prob": 0.1878, "color": "#FF1493"},
]
# Sum of probs should be close to 1.
# 0.001 + 0.01 + 0.05 = 0.061
# Remaining = 0.939
# 0.939 / 5 = 0.1878

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/spin', methods=['POST'])
def spin():
    data = request.json
    email = data.get('email')
    
    if not email:
        return jsonify({"error": "Email is required"}), 400
    
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    
    # Check if user already played
    c.execute("SELECT prize FROM users WHERE email=?", (email,))
    row = c.fetchone()
    
    if row:
        conn.close()
        return jsonify({"error": "You have already spun the wheel!", "prize": row[0]}), 403
    
    # Calculate prize
    labels = [s['label'] for s in SECTIONS]
    probs = [s['prob'] for s in SECTIONS]
    
    # Use random.choices for weighted selection
    # random.choices returns a list, we take the first element
    # Note: weights don't strictly need to sum to 1, but relative weights matter.
    # However, using exact probs is cleaner.
    
    result_label = random.choices(labels, weights=probs, k=1)[0]
    
    # Save result
    c.execute("INSERT INTO users (email, prize) VALUES (?, ?)", (email, result_label))
    conn.commit()
    conn.close()
    
    # Find the index of the result to help frontend animate
    result_index = labels.index(result_label)
    
    return jsonify({
        "result": result_label,
        "index": result_index,
        "sections": [s['label'] for s in SECTIONS],
        "colors": [s['color'] for s in SECTIONS]
    })

@app.route('/api/users', methods=['GET'])
def get_users():
    # Helper to see users (optional, for debugging)
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.execute("SELECT * FROM users")
    rows = c.fetchall()
    conn.close()
    return jsonify(rows)

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
