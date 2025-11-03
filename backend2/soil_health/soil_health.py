from fastapi import FastAPI, Request, Form, HTTPException
from fastapi.responses import JSONResponse
import pandas as pd
import uvicorn

app = FastAPI()

# Load datasets to get feature names
df2 = pd.read_csv(r"backend2\soil_health\additional_soil.csv")
df1 = pd.read_csv(r"backend2\soil_health\district_minerals.csv")
df = pd.concat([df1, df2], axis=1)

# Get all numeric columns
feature_cols = df.select_dtypes(include='number').columns.tolist()

def soil_health_advice(values, feature_cols):
    advice = []
    data = dict(zip(feature_cols, values))

    # Iron
    if data.get('Iron', 0) < 3:
        advice.append("Iron is low → consider iron-rich fertilizers.")
    elif data.get('Iron', 0) > 7:
        advice.append("Iron is high → may affect plant growth.")

    # Nitrogen
    if data.get('N', 0) < 20:
        advice.append("Nitrogen is low → apply N-based fertilizer.")
    elif data.get('N', 0) > 60:
        advice.append("Nitrogen is high → risk of leaching.")

    # Phosphorus
    if data.get('P', 0) < 15:
        advice.append("Phosphorus is low → add P fertilizer.")
    elif data.get('P', 0) > 40:
        advice.append("Phosphorus is high → risk of imbalance.")

    # Potassium
    if data.get('K', 0) < 70:
        advice.append("Potassium is low → apply K fertilizer.")
    elif data.get('K', 0) > 150:
        advice.append("Potassium is high → monitor soil salinity.")

    # pH
    if data.get('pH', 0) < 5.5:
        advice.append("Soil is acidic → consider liming.")
    elif data.get('pH', 0) > 7.5:
        advice.append("Soil is alkaline → may need acidifying amendments.")

    # Organic Carbon
    if data.get('OC', 0) < 0.6:
        advice.append("Organic Carbon is low → add compost/organic matter.")

    # Moisture
    if data.get('moisture', 0) < 20:
        advice.append("Soil moisture is low → irrigation needed.")
    elif data.get('moisture', 0) > 40:
        advice.append("Soil moisture is high → ensure proper drainage.")

    # Overall health based on Iron
    iron_val = data.get('Iron', 0)
    if iron_val > 5:
        health = "Healthy"
    elif iron_val > 3:
        health = "Moderate"
    else:
        health = "Poor"

    return health, advice

@app.post("/predict")
async def predict(manual_input: str = Form(...)):
    try:
        if not manual_input:
            raise HTTPException(status_code=400, detail="No input provided")

        values = [float(x.strip()) for x in manual_input.split(',')]
        if len(values) != len(feature_cols):
            raise HTTPException(status_code=400, detail=f"Expected {len(feature_cols)} values, got {len(values)}")

        health, advice_list = soil_health_advice(values, feature_cols)
        return JSONResponse(content={
            "soil_health": health,
            "suggestions": advice_list
        })

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
