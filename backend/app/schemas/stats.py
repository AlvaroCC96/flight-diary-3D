from pydantic import BaseModel
from typing import List, Optional, Any


class AirlineCount(BaseModel):
    airline: str
    count: int


class RouteCount(BaseModel):
    origin: str
    destination: str
    count: int


class AirportCount(BaseModel):
    airport: str
    city: str
    count: int


class CountryCount(BaseModel):
    country: str
    count: int


class FlightsByYear(BaseModel):
    year: int
    count: int
    km: float


class StatsResponse(BaseModel):
    total_flights: int
    total_km: float
    total_countries: int
    total_cities: int
    airlines_used: int
    most_used_airline: Optional[str] = None
    most_repeated_route: Optional[str] = None
    most_used_seat: Optional[str] = None
    window_pct: float
    aisle_pct: float
    middle_pct: float
    unknown_seat_pct: float
    last_flight: Optional[Any] = None
    next_flight: Optional[Any] = None
    flights_by_year: List[FlightsByYear] = []
    top_airlines: List[AirlineCount] = []
    top_airports: List[AirportCount] = []
    top_routes: List[RouteCount] = []
    top_countries: List[CountryCount] = []
