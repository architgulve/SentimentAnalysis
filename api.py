import joblib
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np

# Configuration
MODEL_INPUT_FILE = 'trained_model.joblib' 

# Initialize Flask App
app = Flask(__name__)
# Enable CORS for the frontend running on a different port (e.g., React on 3000)
CORS(app) 

# Global variable for the loaded model
loaded_model = None

# --- Model Loading and Prediction Logic ---

def load_model():
    """Loads the pre-trained model pipeline from the joblib file."""
    global loaded_model
    try:
        # Load the entire trained pipeline (Vectorizer + Model)
        loaded_model = joblib.load(MODEL_INPUT_FILE)
        print(f"✅ Model: {MODEL_INPUT_FILE} loaded successfully.")
    except FileNotFoundError:
        print(f"❌ ERROR: Model file '{MODEL_INPUT_FILE}' not found.")
        print("Please run sentiment_analyzer_trainer.py first.")
        # Exit if model isn't found, preventing API startup error
        exit(1)

def predict_sentiment(review_text):
    """Performs prediction using the loaded pipeline."""
    if loaded_model is None:
        return {"error": "Model not loaded. Check server logs."}, 500

    # 1. Predict Sentiment
    # The loaded model pipeline automatically handles the TF-IDF and preprocessing steps 
    final_sentiment = loaded_model.predict([review_text])[0]
    
    # 2. Get Raw Scores and Confidence
    classes = loaded_model.classes_
    probabilities = loaded_model.predict_proba([review_text])[0]
    
    # Map probabilities to a dictionary
    prob_dict = dict(zip(classes, [float(p) for p in probabilities]))
    
    # Generate confidence score
    confidence = np.max(probabilities)
    
    return {
        'sentiment': final_sentiment,
        'confidence': float(confidence),
        'breakdown': prob_dict
    }, 200

# --- API Endpoint ---

@app.route('/analyze', methods=['POST'])
def analyze_review():
    """Endpoint to receive a review and return its sentiment."""
    try:
        # Get JSON data from the request body
        data = request.get_json(force=True)
        raw_text = data.get('review_text', '')

        if not raw_text:
            return jsonify({"error": "No 'review_text' provided in the request."}), 400

        # Perform the prediction
        result, status_code = predict_sentiment(raw_text)
        
        return jsonify(result), status_code
        
    except Exception as e:
        print(f"An unexpected error occurred during analysis: {e}")
        return jsonify({"error": "Internal Server Error during prediction."}), 500

# --- Run Application ---
if __name__ == '__main__':
    # Load the model once when the server starts
    load_model()
    # Run the Flask app on a specified port (e.g., 5000)
    print("Flask server running on http://127.0.0.1:5000")
    app.run(debug=True, port=5000)