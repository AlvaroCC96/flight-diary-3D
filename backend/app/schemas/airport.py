from pydantic import BaseModel
from typing import Optional


class AirportBase(BaseModel):
    iata: str
    icao: Optional[str] = None
    name: str
    city: str
    country: str
    latitude: float
    longitude: float
    timezone: Optional[str] = None


class AirportCreate(AirportBase):
    pass


class AirportResponse(AirportBase):
    id: int

    model_config = {"from_attributes": True}
