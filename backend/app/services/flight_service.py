from sqlalchemy.orm import Session
from sqlalchemy import extract
from typing import Optional, List
from datetime import datetime, timezone
from app.models.flight import Flight
from app.schemas.flight import FlightCreate, FlightUpdate
from app.services.haversine import haversine_km
from app.services.airport_service import get_airport_by_iata

WINDOW_SEATS = {"A", "F"}
AISLE_SEATS = {"C", "D"}
MIDDLE_SEATS = {"B", "E"}


def determine_seat_type(seat: Optional[str]) -> str:
    if not seat:
        return "unknown"
    letter = seat.strip()[-1].upper()
    if letter in WINDOW_SEATS:
        return "window"
    if letter in AISLE_SEATS:
        return "aisle"
    if letter in MIDDLE_SEATS:
        return "middle"
    return "unknown"


def _enrich_from_airports(data: dict, db: Session) -> dict:
    mapping = [
        ("origin_iata", "departure_airport_name", "departure_city", "departure_country", "departure_latitude", "departure_longitude"),
        ("destination_iata", "arrival_airport_name", "arrival_city", "arrival_country", "arrival_latitude", "arrival_longitude"),
    ]
    for iata_key, name_key, city_key, country_key, lat_key, lon_key in mapping:
        iata = data.get(iata_key)
        if not iata:
            continue
        airport = get_airport_by_iata(db, iata)
        if not airport:
            continue
        if not data.get(name_key):
            data[name_key] = airport.name
        if not data.get(city_key):
            data[city_key] = airport.city
        if not data.get(country_key):
            data[country_key] = airport.country
        if not data.get(lat_key):
            data[lat_key] = airport.latitude
        if not data.get(lon_key):
            data[lon_key] = airport.longitude
    return data


def _calc_distance(data: dict) -> Optional[float]:
    lat1 = data.get("departure_latitude")
    lon1 = data.get("departure_longitude")
    lat2 = data.get("arrival_latitude")
    lon2 = data.get("arrival_longitude")
    if lat1 and lon1 and lat2 and lon2:
        return haversine_km(lat1, lon1, lat2, lon2)
    return None


def create_flight(db: Session, flight: FlightCreate, user_id: Optional[int] = None) -> Flight:
    data = flight.model_dump()
    data = _enrich_from_airports(data, db)
    data["seat_type"] = determine_seat_type(data.get("seat"))
    if not data.get("distance_km"):
        data["distance_km"] = _calc_distance(data)
    if user_id is not None:
        data["user_id"] = user_id

    db_flight = Flight(**data)
    db.add(db_flight)
    db.commit()
    db.refresh(db_flight)
    return db_flight


def get_flights(
    db: Session,
    user_id: Optional[int] = None,
    skip: int = 0,
    limit: int = 100,
    year: Optional[int] = None,
    airline: Optional[str] = None,
    country: Optional[str] = None,
    trip_type: Optional[str] = None,
    past_only: Optional[bool] = None,
    future_only: Optional[bool] = None,
    search: Optional[str] = None,
) -> List[Flight]:
    query = db.query(Flight)
    if user_id is not None:
        query = query.filter(Flight.user_id == user_id)

    if year:
        query = query.filter(extract("year", Flight.scheduled_departure) == year)
    if airline:
        query = query.filter(Flight.airline_name.ilike(f"%{airline}%"))
    if country:
        query = query.filter(
            Flight.departure_country.ilike(f"%{country}%")
            | Flight.arrival_country.ilike(f"%{country}%")
        )
    if trip_type:
        query = query.filter(Flight.trip_type == trip_type)
    if search:
        query = query.filter(Flight.flight_number.ilike(f"%{search}%"))

    now = datetime.now(timezone.utc)
    if past_only:
        query = query.filter(Flight.scheduled_departure < now)
    if future_only:
        query = query.filter(Flight.scheduled_departure >= now)

    return (
        query.order_by(Flight.scheduled_departure.desc().nullslast())
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_flight(db: Session, flight_id: int, user_id: Optional[int] = None) -> Optional[Flight]:
    q = db.query(Flight).filter(Flight.id == flight_id)
    if user_id is not None:
        q = q.filter(Flight.user_id == user_id)
    return q.first()


def update_flight(db: Session, flight_id: int, flight_update: FlightUpdate, user_id: Optional[int] = None) -> Optional[Flight]:
    db_flight = get_flight(db, flight_id, user_id=user_id)
    if not db_flight:
        return None
    update_data = flight_update.model_dump(exclude_unset=True)
    if "seat" in update_data:
        update_data["seat_type"] = determine_seat_type(update_data["seat"])
    for key, value in update_data.items():
        setattr(db_flight, key, value)
    db_flight.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(db_flight)
    return db_flight


def delete_flight(db: Session, flight_id: int, user_id: Optional[int] = None) -> bool:
    db_flight = get_flight(db, flight_id, user_id=user_id)
    if not db_flight:
        return False
    db.delete(db_flight)
    db.commit()
    return True
