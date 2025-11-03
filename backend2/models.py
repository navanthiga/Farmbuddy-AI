from sqlalchemy import Column, Integer, String
from .database import Base
from pydantic import BaseModel

class Farm(Base):
    __tablename__ = "farms"
    id = Column(String, primary_key=True, index=True)
    name = Column(String,nullable=False, index=True)
    phone = Column(Integer, unique=True,nullable=False, index=True)
    location = Column(String, nullable=False)

class Farmer(BaseModel):
    id: str 
    name: str
    phone: int
    location: str

class FarmerOut(Farmer):
    id: str
    class Config:
        from_attributes = True

