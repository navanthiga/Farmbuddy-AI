from fastapi import APIRouter, Form, HTTPException
from fastapi.responses import JSONResponse
import pandas as pd

router = APIRouter()

# Load datasets
df2 = pd.read_csv(r"backend2\soil_health\additional_soil.csv")
df1 = pd.read_csv(r"backend2\soil_health\district_minerals.csv")
df = pd.concat([df1, df2], axis=1)
feature_cols = df.select_dtypes(include='number').columns.tolist()

def soil_health_advice(values, feature_cols):
    advice = []
    data = dict(zip(feature_cols, values))
    # [Add your existing logic here, same as before...]

    iron_val = data.get('Iron', 0)
    if iron_val > 5:
        health = "Healthy"
    elif iron_val > 3:
        health = "Moderate"
    else:
        health = "Poor"

    return health, advice

@router.post("/predict")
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
