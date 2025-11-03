from fastapi import APIRouter, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd

# Load Excel file
FILE_PATH = r"C:\Users\Admin\Desktop\void\backend2\biomass\biogas_plants_tamilnadu_major_contacts.xlsx"
df = pd.read_excel(FILE_PATH)

# Clean column names (trim spaces)
df.columns = [col.strip() for col in df.columns]

# Check if District column exists
if "District" not in df.columns:
    raise Exception(f"'District' column not found. Available columns: {df.columns}")

# Clean data inside District and Status columns
df["District"] = df["District"].astype(str).str.strip().str.lower()
if "Status" in df.columns:
    df["Status"] = df["Status"].astype(str).str.strip().str.lower()

# Initialize FastAPI
router = APIRouter()


@router.get("/")
def home():
    return {"message": "API running. Use /plants?district=Chennai or /districts to view all districts."}

# Show all available districts
@router.get("/districts")
def list_districts():
    return sorted(df["District"].unique().tolist())

# Search plants by district and/or status (partial match allowed)
@router.get("/plants")
def get_plants(district: str = None, status: str = None):
    if not district and not status:
        raise HTTPException(status_code=400, detail="Please provide ?district= or ?status=")

    results = df.copy()

    if district:
        district = district.strip().lower()
        results = results[results["District"].str.contains(district, na=False)]

    if status and "Status" in df.columns:
        status = status.strip().lower()
        results = results[results["Status"].str.contains(status, na=False)]

    if results.empty:
        raise HTTPException(status_code=404, detail="No data found for your search.")

    return results.to_dict(orient="records")