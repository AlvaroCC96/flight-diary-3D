from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey
from sqlalchemy.sql import func
from app.database import Base


class Flight(Base):
    __tablename__ = "flights"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    flight_number = Column(String(20), nullable=False, index=True)
    airline_name = Column(String(200), nullable=True)
    airline_iata = Column(String(3), nullable=True)

    origin_iata = Column(String(3), nullable=True, index=True)
    destination_iata = Column(String(3), nullable=True, index=True)
    departure_airport_name = Column(String(200), nullable=True)
    arrival_airport_name = Column(String(200), nullable=True)
    departure_city = Column(String(100), nullable=True)
    arrival_city = Column(String(100), nullable=True)
    departure_country = Column(String(100), nullable=True)
    arrival_country = Column(String(100), nullable=True)

    departure_latitude = Column(Float, nullable=True)
    departure_longitude = Column(Float, nullable=True)
    arrival_latitude = Column(Float, nullable=True)
    arrival_longitude = Column(Float, nullable=True)

    scheduled_departure = Column(DateTime(timezone=True), nullable=True)
    actual_departure = Column(DateTime(timezone=True), nullable=True)
    scheduled_arrival = Column(DateTime(timezone=True), nullable=True)
    actual_arrival = Column(DateTime(timezone=True), nullable=True)

    status = Column(String(20), default="unknown")
    terminal = Column(String(20), nullable=True)
    gate = Column(String(20), nullable=True)
    aircraft_model = Column(String(100), nullable=True)

    seat = Column(String(10), nullable=True)
    seat_type = Column(String(20), default="unknown")
    trip_type = Column(String(20), default="other")
    distance_km = Column(Float, nullable=True)
    duration_minutes = Column(Integer, nullable=True)
    notes = Column(Text, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
