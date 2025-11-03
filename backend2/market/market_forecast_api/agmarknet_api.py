import requests
import pandas as pd

API_URL = "https://api.data.gov.in/resource/35985678-0d79-46b4-9ed6-6f13308a1d24"
API_KEY = "579b464db66ec23bdd0000012bce89213c6346c47816bb54d67d973f"

def get_agmarknet_data(state="Tamil Nadu", district=None, commodity=None, limit=1000):
    all_records = []
    offset = 0
    while True:
        params = {
            "api-key": API_KEY,
            "format": "json",
            "limit": 10,
            "offset": offset,
            "filters[State]": state
        }
        if district:
            params["filters[District]"] = district
        if commodity:
            params["filters[Commodity]"] = commodity
        
        r = requests.get(API_URL, params=params)
        if r.status_code != 200:
            break
        records = r.json().get("records", [])
        if not records:
            break
        all_records.extend(records)
        offset += 10
        if offset >= limit:
            break

    if not all_records:
        return pd.DataFrame()

    df = pd.DataFrame(all_records)
    print("Returned columns:", df.columns.tolist())  # Debug print

    # Find date column
    date_col = next((col for col in df.columns if 'date' in col.lower()), None)
    if date_col is None:
        raise KeyError("Date column not found in API response")
    df[date_col] = pd.to_datetime(df[date_col])

    # Find modal price column
    price_col = next((col for col in df.columns if 'modal' in col.lower()), None)
    if price_col is None:
        raise KeyError("Modal price column not found in API response")
    df[price_col] = pd.to_numeric(df[price_col], errors='coerce')
    df.dropna(subset=[date_col, price_col], inplace=True)

    # Find district column (check common variations)
    district_col = None
    for col in df.columns:
        if 'district' == col.lower() or 'market' == col.lower():
            district_col = col
            break
    if district_col is None:
        print("Warning: District/Market column not found")

    # Find commodity column
    commodity_col = None
    for col in df.columns:
        if 'commodity' in col.lower():
            commodity_col = col
            break
    if commodity_col is None:
        print("Warning: Commodity column not found")

    # Rename columns for consistency where possible
    rename_map = {date_col: "arrival_date", price_col: "modal_price"}
    if district_col:
        rename_map[district_col] = "district"
    if commodity_col:
        rename_map[commodity_col] = "commodity"
    
    df.rename(columns=rename_map, inplace=True)

    # Prepare list of columns to return based on available data
    cols_to_return = ["arrival_date", "modal_price"]
    if "district" in df.columns:
        cols_to_return.append("district")
    if "commodity" in df.columns:
        cols_to_return.append("commodity")

    return df[cols_to_return]
