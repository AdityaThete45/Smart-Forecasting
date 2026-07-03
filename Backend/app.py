from flask import Flask
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

import models

from auth import auth
from startups import startup
from ai_routes import ai_bp
from ai_chat import chat_bp
app.register_blueprint(chat_bp)
app.register_blueprint(auth)
app.register_blueprint(startup)
app.register_blueprint(ai_bp)

@app.route("/")
def home():
    return {"message": "Backend running ✅"}

if __name__ == "__main__":
    app.run(debug=True)
