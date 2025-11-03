from sqlalchemy.orm import Session
import logging
from .models import Farmer, Farm
from fastapi import HTTPException

class FarmerLogic:
    
    def __init__(self, db: Session):
        self.db = db
    
    def add(self, farmer: Farmer) -> Farm:
        try:
            db_farmer = Farm(**farmer.model_dump())
            self.db.add(db_farmer)
            self.db.commit()
            self.db.refresh(db_farmer)
            logging.info("Adding farmer info:")
            return db_farmer
        except Exception as e:
            logging.error("Error adding farmer info: %s", e)
            raise HTTPException(status_code=500, detail="Error adding farmer info")
    
    def get(self, id: str) -> Farm:
        try:
            return self.db.query(Farm).filter(Farm.id == id).first()
        except Exception as e:
            logging.error("Error fetching farmer info: %s", e)
            raise HTTPException(status_code=500, detail="Error fetching farmer info")
