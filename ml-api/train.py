import pandas as pd
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
import joblib

def main():
    print("Generating synthetic data...")
    # Features: category, price, user_return_ratio (totalReturns/totalPurchases), deliveryDays
    
    # Synthetic data
    np.random.seed(42)
    n_samples = 1000
    
    categories = ['Electronics', 'Apparel', 'Home', 'Fitness']
    category = np.random.choice(categories, n_samples)
    price = np.random.uniform(10, 500, n_samples)
    
    total_purchases = np.random.randint(1, 50, n_samples)
    total_returns = np.array([np.random.randint(0, p + 1) for p in total_purchases])
    user_return_ratio = total_returns / total_purchases
    
    delivery_days = np.random.randint(1, 14, n_samples)
    
    # Target: returned (0 or 1)
    # Let's make it dependent on features
    # Higher price, higher return ratio, longer delivery -> higher chance of return
    # Electronics and Apparel slightly higher returns
    
    base_risk = user_return_ratio * 0.4 + (delivery_days / 14) * 0.2 + (price / 500) * 0.1
    category_risk = np.array([0.2 if c in ['Electronics', 'Apparel'] else 0.05 for c in category])
    
    prob = np.clip(base_risk + category_risk + np.random.normal(0, 0.1, n_samples), 0, 1)
    returned = np.random.binomial(1, prob)
    
    df = pd.DataFrame({
        'category': category,
        'price': price,
        'user_return_ratio': user_return_ratio,
        'deliveryDays': delivery_days,
        'returned': returned
    })
    
    print("Training model...")
    X = df[['category', 'price', 'user_return_ratio', 'deliveryDays']]
    y = df['returned']
    
    categorical_features = ['category']
    numeric_features = ['price', 'user_return_ratio', 'deliveryDays']
    
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), numeric_features),
            ('cat', OneHotEncoder(handle_unknown='ignore'), categorical_features)
        ])
        
    model = Pipeline(steps=[('preprocessor', preprocessor),
                            ('classifier', LogisticRegression())])
                            
    model.fit(X, y)
    
    print("Saving model...")
    joblib.dump(model, 'return_model.pkl')
    print("Model saved to return_model.pkl")

if __name__ == '__main__':
    main()
