import numpy as np
import pandas as pd
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
from tensorflow.keras.losses import MeanSquaredError
from sklearn.preprocessing import MinMaxScaler
from joblib import dump, load
from pathlib import Path

def train_lstm(df, district, crop):
    if len(df) < 60:
        raise ValueError("Insufficient history for training.")
    scaler = MinMaxScaler()
    scaled = scaler.fit_transform(df["modal_price"].values.reshape(-1, 1))
    X, y = [], []
    for i in range(30, len(scaled)):
        X.append(scaled[i-30:i])
        y.append(scaled[i])
    X, y = np.array(X), np.array(y)
    model = Sequential([
        LSTM(128, return_sequences=True, input_shape=(X.shape[1], X.shape[2])),
        Dropout(0.2),
        LSTM(64),
        Dense(1)
    ])
    model.compile(optimizer="adam", loss=MeanSquaredError())
    model.fit(X, y, epochs=40, batch_size=32, verbose=0)
    Path("models").mkdir(exist_ok=True)
    model.save(f"models/{district}_{crop}_lstm.h5")
    dump(scaler, f"models/{district}_{crop}_scaler.pkl")

import pandas as pd
from datetime import datetime

def forecast_next_30_days(df, district, crop):
    from tensorflow.keras.models import load_model
    from joblib import load
    import numpy as np
    import tensorflow as tf

    scaler = load(f"models/{district}_{crop}_scaler.pkl")
    model = tf.keras.models.load_model(f"models/{district}_{crop}_lstm.h5")

    scaled = scaler.transform(df["modal_price"].values.reshape(-1, 1))
    recent = scaled[-30:]
    future_scaled = []
    for _ in range(30):
        x = np.expand_dims(recent, axis=0)
        pred = model.predict(x, verbose=0)[0][0]
        future_scaled.append(pred)
        recent = np.append(recent[1:], [[pred]], axis=0)

    inv = scaler.inverse_transform(np.array(future_scaled).reshape(-1, 1)).flatten()

    # Start date: max of today and latest date in data (normalized to midnight)
    start_date = max(pd.Timestamp(datetime.today().date()), df["arrival_date"].max())
    future_dates = pd.date_range(start_date + pd.Timedelta(days=1), periods=30)
    
    return pd.DataFrame({"date": future_dates, "forecast_price": inv})

