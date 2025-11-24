import joblib # Library for saving/loading the trained model
import numpy as np

# Configuration
# This is the name of the file saved by sentiment_analyzer_trainer.py
MODEL_INPUT_FILE = 'trained_model.joblib' 

# --- 1. MODEL LOADING (Load Trained Sentiment Model) ---
# This is where the .joblib file is read and deserialized.

try:
    # Load the entire trained pipeline (Vectorizer + Model)
    # The loaded object 'loaded_model' is the full pipeline from training.
    loaded_model = joblib.load(MODEL_INPUT_FILE)
    print(f"✅ Trained model loaded successfully from {MODEL_INPUT_FILE}.")
except FileNotFoundError:
    print(f"Error: Model file '{MODEL_INPUT_FILE}' not found.")
    print("Please run sentiment_analyzer_trainer.py first to create the trained model file.")
    exit()

# --- 2. PREDICTION AND FEEDBACK GENERATION (using the loaded model) ---

def analyze_review_sentiment(raw_text, model):
    """
    Analyzes a new review using the loaded, pre-trained model.
    This simulates the 'Enter Review' -> 'Predict Sentiment' flow.
    """
    print(f"Analyzing Review: '{raw_text}'")
    
    # The loaded model pipeline automatically handles the 'Preprocess Text' 
    # and 'Transform Text to Numerical Features' steps internally because 
    # the raw_text is passed directly to the model.predict() method.
    
    # Predict Sentiment (Categorize Score)
    final_sentiment = model.predict([raw_text])[0]
    
    # Get classes and probabilities (Generate Raw_Score)
    classes = model.classes_
    probabilities = model.predict_proba([raw_text])[0]
    
    # Map probabilities to a dictionary
    prob_dict = dict(zip(classes, probabilities))
    
    # Generate confidence score
    confidence = np.max(probabilities)
    
    print("-> Status: Classification successful.")

    # 3. Display Feedback (Output Interface)
    print("\n[ Final Feedback ]")
    print(f"Sentiment: {final_sentiment}")
    print(f"Confidence: {confidence * 100:.2f}%")
    print(f"Breakdown: {prob_dict}")
    print("------------------\n")
    
    return final_sentiment

# --- RUNNING PREDICTOR ON NEW REVIEWS ---

print("\n--- Running Prediction with Loaded Model ---")

# Example 1: Strongly Positive
analyze_review_sentiment("The headphones are incredibly comfortable and the noise cancellation is unreal. Five stars!", loaded_model)

# Example 2: Strongly Negative
analyze_review_sentiment("Worst piece of technology I have ever bought. It stopped working after 3 days.", loaded_model)

# Example 3: Neutral
analyze_review_sentiment("It's okay. The features are standard, nothing special, but it works fine.", loaded_model)