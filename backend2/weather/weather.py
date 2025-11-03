from fastapi import APIRouter, Body, HTTPException
from fastapi.responses import JSONResponse
import pandas as pd
import requests
import pickle

router = APIRouter()

TAMILNADU_DISTRICTS = [
    "Ariyalur", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri",
    "Dindigul", "Erode", "Kanchipuram", "Kanyakumari", "Karur",
    "Krishnagiri", "Madurai", "Nagapattinam", "Namakkal", "Nilgiris",
    "Perambalur", "Pudukkottai", "Ramanathapuram", "Salem", "Sivagangai",
    "Thanjavur", "Theni", "Thoothukudi", "Tirunelveli", "Tirupattur",
    "Tiruppur", "Tiruvallur", "Tiruvarur", "Trichy", "Tiruvannamalai",
    "Vellore", "Viluppuram", "Virudhunagar", "Chengalpattu", "Ranipet",
    "Kallakurichi", "Tenkasi", "Sivaganga"
]

# Path to your pickle model
MODEL_PATH = "backend/weather/weather_model.pkl"
try:
    with open(MODEL_PATH, "rb") as f:
        weather_model = pickle.load(f)
except Exception:
    weather_model = None  # or raise, customize logic as per your requirement

def get_lat_lon(city):
    try:
        url = f"https://geocoding-api.open-meteo.com/v1/search?name={city}&count=1&language=en&format=json"
        response = requests.get(url, timeout=10)
        data = response.json()
        if "results" in data and len(data["results"]) > 0:
            lat = data["results"][0]["latitude"]
            lon = data["results"][0]["longitude"]
            return lat, lon
    except Exception:
        pass
    return None, None

def fetch_weekly_forecast(lat, lon):
    url = (
        f"https://api.open-meteo.com/v1/forecast?"
        f"latitude={lat}&longitude={lon}"
        f"&hourly=temperature_2m,relative_humidity_2m,precipitation,windspeed_10m"
        f"&daily=temperature_2m_max,temperature_2m_min,precipitation_sum"
        f"&timezone=auto"
    )
    response = requests.get(url)
    data = response.json()
    if "daily" not in data or "hourly" not in data:
        return None, None
    daily_df = pd.DataFrame({
        "date": data["daily"]["time"],
        "max_temp": data["daily"]["temperature_2m_max"],
        "min_temp": data["daily"]["temperature_2m_min"],
        "rain": data["daily"]["precipitation_sum"]
    })
    daily_df["date_parsed"] = pd.to_datetime(daily_df["date"], errors="coerce")
    daily_df["date_str"] = daily_df["date_parsed"].dt.strftime("%a, %b %d")
    daily_df["date_str"].fillna(daily_df["date"], inplace=True)
    daily_df['date_only'] = daily_df['date_parsed'].dt.date
    hourly_df = pd.DataFrame({
        "time": pd.to_datetime(data["hourly"]["time"], errors="coerce"),
        "temp": data["hourly"]["temperature_2m"],
        "humidity": data["hourly"]["relative_humidity_2m"],
        "rain": data["hourly"]["precipitation"],
        "wind_speed": data["hourly"]["windspeed_10m"]
    })
    hourly_df['date'] = hourly_df['time'].dt.date
    wind_daily = hourly_df.groupby('date')['wind_speed'].max().reset_index()
    wind_daily.rename(columns={'wind_speed': 'max_wind'}, inplace=True)
    humidity_daily = hourly_df.groupby('date')['humidity'].mean().reset_index()
    humidity_daily.rename(columns={'humidity': 'avg_humidity'}, inplace=True)
    daily_df = daily_df.merge(wind_daily, left_on='date_only', right_on='date', how='left')
    daily_df = daily_df.merge(humidity_daily, left_on='date_only', right_on='date', how='left')
    daily_df.drop(columns=['date_x', 'date_y'], errors='ignore', inplace=True)
    return daily_df, hourly_df

def generate_detailed_advice(daily_df, hourly_df):
    advice_list = []
    for _, day in daily_df.iterrows():
        day_str = day['date_str']
        day_hours = hourly_df[hourly_df['time'].dt.date == day['date_only']]
        if day_hours.empty:
            continue
        times = ["06:00", "12:00", "18:00", "00:00"]
        labels = ["Morning", "Afternoon", "Evening", "Night"]
        temps, humidities = [], []
        for t in times:
            row = day_hours[day_hours['time'].dt.strftime("%H:%M") == t]
            if not row.empty:
                temps.append(round(float(row['temp'].values[0]), 1))
                humidities.append(int(row['humidity'].values[0]))
            else:
                temps.append(None)
                humidities.append(None)
        temps_str = ", ".join(
            f"{label}: {temp}°C" if temp is not None else f"{label}: -" for label, temp in zip(labels, temps)
        )
        humidity_str = ", ".join(
            f"{label}: {hum}%" if hum is not None else f"{label}: -" for label, hum in zip(labels, humidities)
        )
        advice = f"📅 {day_str} | 🌡 Temps → {temps_str} | 💧 Humidity → {humidity_str}"
        if day['max_temp'] > 35:
            advice += " | 🔥 Hot — irrigate morning/evening."
        elif day['min_temp'] < 20:
            advice += " | ❄ Cool — protect tender crops."
        else:
            advice += " | 🌤 Moderate temperature."
        if day['rain'] > 20:
            advice += " | ☔ Heavy rain — check drainage."
        elif day['rain'] > 5:
            advice += " | 🌧 Moderate rain — good for soil moisture."
        else:
            advice += " | 💧 Low rain — irrigation needed."
        max_wind = day['max_wind'] if pd.notnull(day['max_wind']) else 0
        if max_wind > 25:
            advice += " | 💨 Strong wind — secure tall crops."
        else:
            advice += " | 🍃 Wind normal."
        avg_hum = day['avg_humidity'] if pd.notnull(day['avg_humidity']) else 0
        if avg_hum > 80:
            advice += " | 💧 High humidity — possible fungal risk."
        advice_list.append(advice)
    return advice_list

@router.get("/cities")
async def get_cities():
    return {"cities": TAMILNADU_DISTRICTS}

@router.post("/predict")
async def predict_weather(city_data: dict = Body(...)):
    city = city_data.get("city")
    if not city:
        raise HTTPException(status_code=400, detail="City is required.")
    lat, lon = get_lat_lon(city)
    if not lat or not lon:
        raise HTTPException(status_code=404, detail="Coordinates not found.")
    daily_df, hourly_df = fetch_weekly_forecast(lat, lon)
    if daily_df is None or hourly_df is None:
        raise HTTPException(status_code=503, detail="Weather data unavailable.")
    advice_list = generate_detailed_advice(daily_df, hourly_df)

    # If you have a ML prediction model (weather_model), run prediction based on features as required
    # Example (you can adjust as per your model's input):
    model_prediction = None
    if weather_model:
        try:
            features = [
                float(daily_df['max_temp'].iloc[0]),
                float(daily_df['min_temp'].iloc[0]),
                float(daily_df['rain'].iloc[0]),
                float(daily_df['max_wind'].iloc[0]),
                float(daily_df['avg_humidity'].iloc[0])
            ]
            predicted = weather_model.predict([features])
            model_prediction = predicted[0]
        except Exception:
            model_prediction = None

    return {"city": city, "advice": advice_list, "model_prediction": model_prediction}