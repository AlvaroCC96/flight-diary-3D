from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class FlightSearchRequest(BaseModel):
    flight_number: str
    date: str  # YYYY-MM-DD format


class FlightCreate(BaseModel):
    flight_number: str
    airline_name: Optional[str] = None
    airline_iata: Optional[str] = None
    origin_iata: Optional[str] = None
    destination_iata: Optional[str] = None
    departure_airport_name: Optional[str] = None
    arrival_airport_name: Optional[str] = None
    departure_city: Optional[str] = None
    arrival_city: Optional[str] = None
    departure_country: Optional[str] = None
    arrival_country: Optional[str] = None
    departure_latitude: Optional[float] = None
    departure_longitude: Optional[float] = None
    arrival_latitude: Optional[float] = None
    arrival_longitude: Optional[float] = None
    scheduled_departure: Optional[datetime] = None
    actual_departure: Optional[datetime] = None
    scheduled_arrival: Optional[datetime] = None
    actual_arrival: Optional[datetime] = None
    status: str = "unknown"
    terminal: Optional[str] = None
    gate: Optional[str] = None
    aircraft_model: Optional[str] = None
    seat: Optional[str] = None
    trip_type: str = "other"
    distance_km: Optional[float] = None
    duration_minutes: Optional[int] = None
    notes: Optional[str] = None


class FlightUpdate(BaseModel):
    seat: Optional[str] = None
    trip_type: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None
    terminal: Optional[str] = None
    gate: Optional[str] = None
    actual_departure: Optional[datetime] = None
    actual_arrival: Optional[datetime] = None


class FlightResponse(FlightCreate):
    id: int
    seat_type: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}
