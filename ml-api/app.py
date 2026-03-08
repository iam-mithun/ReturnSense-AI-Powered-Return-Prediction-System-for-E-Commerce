from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import os

app = Flask(__name__)
CORS(app)

model = None
MODEL_PATH = 'return_model.pkl'

if os.path.exists(MODEL_PATH):
    model = joblib.load(MODEL_PATH)

@app.route('/predict', methods=['POST'])
def predict():
    if model is None:
        return jsonify({'error': 'Model not trained yet.'}), 500
        
    data = request.json
    
    # Expected fields from Node server:
    # {
    #   "category": "Electronics",
    #   "price": 150,
    #   "totalPurchases": 12,
    #   "totalReturns": 1,
    #   "deliveryDays": 2
    # }
    
    try:
        total_p = max(1, data.get('totalPurchases', 1))
        total_r = data.get('totalReturns', 0)
        user_return_ratio = total_r / total_p
        
        df = pd.DataFrame([{
            'category': data.get('category', 'Other'),
            'price': float(data.get('price', 0)),
            'user_return_ratio': user_return_ratio,
            'deliveryDays': int(data.get('deliveryDays', 3))
        }])
        
        # Predict probability of class 1 (returned)
        prob = model.predict_proba(df)[0][1]
        
        # Return probability as percentage (0-100)
        risk_score = round(prob * 100, 2)
        
        return jsonify({
            'riskScore': risk_score,
            'riskLevel': 'High' if risk_score > 70 else 'Medium' if risk_score > 40 else 'Low'
        })
        
    except Exception as e:
        print(f"Prediction error: {e}")
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(port=5000, debug=True)
