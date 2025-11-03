import os
import shutil
import logging
import numpy as np
from PIL import Image
from backend2.weather.weather import router as weather_router
from backend2.soil_health.soil_router import router as soil_router
from fastapi import FastAPI, UploadFile, File, Request, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from sqlalchemy.orm import Session
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image
import torch
import torch.nn as nn
from torchvision import transforms, models
import uuid
from fastapi.responses import HTMLResponse
from backend2.biomass.biomass import router as biomass_router

# Local imports (adjust paths as needed)
from .database import Base, engine, get_db
from .models import FarmerOut, Farmer
from .logic import FarmerLogic
from .market.market_forecast_api.agmarknet_api import get_agmarknet_data
from .market.market_forecast_api.lstm_model import train_lstm, forecast_next_30_days

# Create single FastAPI app instance
app = FastAPI(title="Farm Buddy Backend API")

# Include routers (register all here)
app.include_router(soil_router, prefix="/soil")
app.include_router(weather_router, prefix="/weather")
app.include_router(biomass_router, prefix="/biomass")
# Include any other routers similarly

# Database table creation
Base.metadata.create_all(bind=engine)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # React frontend origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static files and uploads
STATIC_FOLDER = "static"
UPLOAD_FOLDER = os.path.join(STATIC_FOLDER, "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.mount("/static", StaticFiles(directory=STATIC_FOLDER), name="static")

templates = Jinja2Templates(directory="templates")

# Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s"
)
# Load AI models once globally
blackgram_model = load_model(
    r"backend2\pest\black_gram\blackgram_leaf_classifier.h5"
)
blackgram_class_labels = ['Anthracnose', 'Leaf_Crinkle', 'Powdery_Mildew', 'Yellow_Mosaic', 'Healthy']

sugarcane_model = load_model(r"backend2\pest\sugarcane\sugarcane_disease_model.h5")
sugarcane_class_labels = ['Healthy', 'Mosaic', 'Redrot', 'Rust', 'Yellow']

cotton_model = load_model(r"backend2\pest\cotton\cotton_disease_model.h5")
cotton_class_labels = ['Aphids', 'Army worm', 'Bacterial blight', 'Healthy']

rice_model = load_model(r"backend2\pest\rice\rice_disease_model.h5")
rice_class_names = ["Bacterialblight", "Blast", "Brownspot", "Tungro"]

turmeric_model = load_model(r"backend2\pest\turmeric\turmeric_disease_model.h5")
turmeric_class_lables = ['Dry Leaf', 'Healthy Leaf', 'Leaf Blotch', 'Rhizome Disease Root', 'Rhizome Healthy Root']

maize_model = load_model(r"backend2\pest\maize_pest_model.h5")
maize_class_lables = ["Fall Armyworm","Grasshoper", "Healthy","Leaf Beetle","Leaf Blight","Leaf Spot","Streak Virus"]

groundnut_model = load_model(r"backend2\pest\groundnut_disease_model.h5")
groundnut_class_names = ["Alternaria leaf spot","Healthy","Leaf spot (early and late)","Rosette","Rust"]

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
transform = transforms.Compose([
    transforms.Resize((224, 224)),  # Match your model's input size
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406],  # Imagenet mean
                        [0.229, 0.224, 0.225])  # Imagenet std
])

banana_class_names = [
    'Banana Black Sigatoka Disease', 
    'Banana Bract Mosaic Virus Disease', 
    'Banana Healthy Leaf', 
    'Banana Insect Pest Disease', 
    'Banana Moko Disease', 
    'Banana Panama Disease', 
    'Banana Yellow Sigatoka Disease'
]

checkpoint = torch.load(r"backend2\pest\banana\pest_model_efficientnet.pth", map_location=device)
banana_model = models.efficientnet_b0(weights=models.EfficientNet_B0_Weights.IMAGENET1K_V1)
for param in banana_model.features.parameters():
    param.requires_grad = False
in_features = banana_model.classifier[1].in_features
banana_model.classifier = nn.Sequential(
    nn.Dropout(0.4),
    nn.Linear(in_features, 512),
    nn.ReLU(),
    nn.Dropout(0.3),
    nn.Linear(512, len(banana_class_names))
)
banana_model.load_state_dict(checkpoint['model_state_dict'], strict=False)
banana_model = banana_model.to(device)
banana_model.eval()

# --- API Endpoints ---

@app.post("/farmer/add", response_model=FarmerOut)
def add_farmer(farmer: Farmer, db: Session = Depends(get_db)):
    try:
        repo = FarmerLogic(db)
        db_farmer = repo.add(farmer)
        logging.info("Farmer info added successfully: %s", db_farmer)
        return db_farmer
    except Exception as e:
        logging.error("Error adding farmer info: %s", e)
        raise HTTPException(status_code=500, detail="Error adding farmer info")

@app.get("/farmer/{id}", response_model=FarmerOut)
def get_farmer(id: str, db: Session = Depends(get_db)):
    try:
        repo = FarmerLogic(db)
        db_farmer = repo.get(id)
        if db_farmer:
            logging.info("Fetching farmer info with ID: %s", id)
            return db_farmer
        raise HTTPException(status_code=404, detail="Farmer info not found")
    except Exception as e:
        logging.error("Error fetching farmer info: %s", e)
        raise HTTPException(status_code=500, detail="Error fetching farmer info")

@app.get("/market/refresh-train")
def refresh_train(district: str, crop: str):
    data = get_agmarknet_data(state="Tamil Nadu", district=district, commodity=crop, limit=100)
    if data.empty:
        return {"error": "No data retrieved from Data.gov.in"}
    train_lstm(data, district, crop)
    return {"message": f"Model trained for {crop} in {district}", "records_used": len(data)}

@app.get("/market/forecast")
def get_forecast(district: str, crop: str):
    data = get_agmarknet_data(state="Tamil Nadu", district=district, commodity=crop, limit=100)
    if data.empty:
        return {"error": "No data from API"}
    df_pred = forecast_next_30_days(data, district, crop)
    return df_pred.to_dict(orient="records")

@app.get("/market/")
def home():
    return {"message": "Live Agmarknet 30-Day Crop Price Forecast API ready."}

def save_upload_file(upload_file: UploadFile) -> str:
    """Save uploaded file with a unique name to avoid overwrites."""
    filename = f"{uuid.uuid4().hex}_{upload_file.filename}"
    file_path = os.path.join(UPLOAD_FOLDER, filename)
    with open(file_path, "wb") as f:
        shutil.copyfileobj(upload_file.file, f)
    return file_path, filename

@app.post("/predict_blackgram")
async def predict_blackgram(file: UploadFile = File(...)):
    if not file:
        raise HTTPException(status_code=400, detail="No file uploaded")
    file_path, filename = save_upload_file(file)
    img = image.load_img(file_path, target_size=(128, 128))
    x = image.img_to_array(img) / 255.0
    x = np.expand_dims(x, axis=0)
    preds = blackgram_model.predict(x)
    pred_class = blackgram_class_labels[np.argmax(preds)]
    confidence = round(float(np.max(preds)) * 100, 2)
    return {
        "pred_class": pred_class,
        "confidence": confidence,
        "image_path": f"/static/uploads/{filename}"
    }

@app.post("/predict_sugarcane")
async def predict_sugarcane(file: UploadFile = File(...)):
    if not file:
        raise HTTPException(status_code=400, detail="No file uploaded")
    file_path, filename = save_upload_file(file)
    img = image.load_img(file_path, target_size=(224, 224))
    x = image.img_to_array(img) / 255.0
    x = np.expand_dims(x, axis=0)
    preds = sugarcane_model.predict(x)
    pred_class = sugarcane_class_labels[np.argmax(preds)]
    confidence = round(float(np.max(preds)) * 100, 2)
    return {
        "pred_class": pred_class,
        "confidence": confidence,
        "image_path": f"/static/uploads/{filename}"
    }

@app.post("/predict_cotton")
async def predict_cotton(file: UploadFile = File(...)):
    if not file:
        raise HTTPException(status_code=400, detail="No file uploaded")
    file_path, filename = save_upload_file(file)
    img = image.load_img(file_path, target_size=(224, 224))
    x = image.img_to_array(img) / 255.0
    x = np.expand_dims(x, axis=0)
    preds = cotton_model.predict(x)
    pred_class = cotton_class_labels[np.argmax(preds)]
    confidence = round(float(np.max(preds)) * 100, 2)
    return {
        "pred_class": pred_class,
        "confidence": confidence,
        "image_path": f"/static/uploads/{filename}"
    }

@app.post("/predict_banana")
async def predict_banana(file: UploadFile = File(...)):
    if not file:
        raise HTTPException(status_code=400, detail="No file uploaded")
    file_path, filename = save_upload_file(file)
    image_pil = Image.open(file_path).convert("RGB")
    img_tensor = transform(image_pil).unsqueeze(0).to(device)
    banana_model.eval()
    with torch.no_grad():
        outputs = banana_model(img_tensor)
        probs = torch.nn.functional.softmax(outputs, dim=1)
        top_prob, top_class = torch.max(probs, 1)
        pred_class = banana_class_names[top_class.item()]
        confidence = round(float(top_prob.item()) * 100, 2)
    return {
        "pred_class": pred_class,
        "confidence": confidence,
        "image_path": f"/static/uploads/{filename}"
    }

@app.post("/predict_rice")
async def predict_rice(file: UploadFile = File(...)):
    if not file:
        raise HTTPException(status_code=400, detail="No file uploaded")
    file_path, filename = save_upload_file(file)
    img = image.load_img(file_path, target_size=(224, 224))
    x = image.img_to_array(img) / 255.0
    x = np.expand_dims(x, axis=0)
    preds = rice_model.predict(x)
    pred_class = rice_class_names[np.argmax(preds)]
    confidence = round(float(np.max(preds)) * 100, 2)
    return {
        "pred_class": pred_class,
        "confidence": confidence,
        "image_path": f"/static/uploads/{filename}"
    }

@app.post("/predict_turmeric")
async def predict_turmeric(file: UploadFile = File(...)):
    if not file:
        raise HTTPException(status_code=400, detail="No file uploaded")
    file_path, filename = save_upload_file(file)
    img = image.load_img(file_path, target_size=(224, 224))
    x = image.img_to_array(img) / 255.0
    x = np.expand_dims(x, axis=0)
    preds = turmeric_model.predict(x)
    pred_class = turmeric_class_lables[np.argmax(preds)]
    confidence = round(float(np.max(preds)) * 100, 2)
    return {
        "pred_class": pred_class,
        "confidence": confidence,
        "image_path": f"/static/uploads/{filename}"
    }


@app.post("/predict_maize")
async def predict_maize(file: UploadFile = File(...)):
    if not file:
        raise HTTPException(status_code=400, detail="No file uploaded")
    file_path, filename = save_upload_file(file)
    img = image.load_img(file_path, target_size=(224, 224))
    x = image.img_to_array(img) / 255.0
    x = np.expand_dims(x, axis=0)
    preds = maize_model.predict(x)
    pred_class = maize_class_lables[np.argmax(preds)]
    confidence = round(float(np.max(preds)) * 100, 2)
    return {
        "pred_class": pred_class,
        "confidence": confidence,
        "image_path": f"/static/uploads/{filename}"
    }

@app.post("/predict_groundnut")
async def predict_groundnut(file: UploadFile = File(...)):
    if not file:
        raise HTTPException(status_code=400, detail="No file uploaded")
    file_path, filename = save_upload_file(file)
    img = image.load_img(file_path, target_size=(224, 224))
    x = image.img_to_array(img) / 255.0
    x = np.expand_dims(x, axis=0)
    preds = groundnut_model.predict(x)
    pred_class = groundnut_class_names[np.argmax(preds)]
    confidence = round(float(np.max(preds)) * 100, 2)
    return {
        "pred_class": pred_class,
        "confidence": confidence,
        "image_path": f"/static/uploads/{filename}"
    }