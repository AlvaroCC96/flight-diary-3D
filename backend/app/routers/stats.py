from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from app.database import get_db
from app.models.flight import Flight
from app.models.user import User
from app.schemas.stats import (
    StatsResponse, AirlineCount, RouteCount, AirportCount, CountryCount, FlightsByYear,
)
from app.dependencies import get_current_user

router = APIRouter(prefix="/stats", tags=["stats"])


def _flight_summary(f) -> dict:
    return {
        "id": f.id,
        "flight_number": f.flight_number,
        "airline_name": f.airline_name,
        "origin_iata": f.origin_iata,
        "destination_iata": f.destination_iata,
        "departure_city": f.departure_city,
        "arrival_city": f.arrival_city,
        "scheduled_departure": f.scheduled_departure.isoformat() if f.scheduled_departure else None,
    }


@router.get("/", response_model=StatsResponse)
def get_stats(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    flights = db.query(Flight).filter(Flight.user_id == current_user.id).all()

    if not flights:
        return StatsResponse(
            total_flights=0, total_km=0, total_countries=0, total_cities=0,
            airlines_used=0, window_pct=0, aisle_pct=0, middle_pct=0, unknown_seat_pct=0,
        )

    total = len(flights)
    total_km = sum(f.distance_km or 0 for f in flights)

    countries = {c for f in flights for c in [f.departure_country, f.arrival_country] if c}
    cities = {c for f in flights for c in [f.departure_city, f.arrival_city] if c}

    airline_counts: dict = {}
    for f in flights:
        if f.airline_name:
            airline_counts[f.airline_name] = airline_counts.get(f.airline_name, 0) + 1

    route_counts: dict = {}
    for f in flights:
        if f.origin_iata and f.destination_iata:
            key = f"{f.origin_iata}-{f.destination_iata}"
            route_counts[key] = route_counts.get(key, 0) + 1

    seat_counts: dict = {}
    for f in flights:
        if f.seat:
            seat_counts[f.seat] = seat_counts.get(f.seat, 0) + 1

    seat_types = [f.seat_type or "unknown" for f in flights]
    window_n = seat_types.count("window")
    aisle_n = seat_types.count("aisle")
    middle_n = seat_types.count("middle")
    unknown_n = seat_types.count("unknown")

    now = datetime.now(timezone.utc)

    def safe_dt(f):
        dt = f.scheduled_departure
        if dt is None:
            return None
        return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt

    past = sorted([f for f in flights if safe_dt(f) and safe_dt(f) < now], key=lambda x: safe_dt(x), reverse=True)
    future = sorted([f for f in flights if safe_dt(f) and safe_dt(f) >= now], key=lambda x: safe_dt(x))

    by_year: dict = {}
    for f in flights:
        if f.scheduled_departure:
            y = f.scheduled_departure.year
            if y not in by_year:
                by_year[y] = {"count": 0, "km": 0.0}
            by_year[y]["count"] += 1
            by_year[y]["km"] += f.distance_km or 0

    airports_visited: dict = {}
    for f in flights:
        for iata, city in [(f.origin_iata, f.departure_city), (f.destination_iata, f.arrival_city)]:
            if iata:
                if iata not in airports_visited:
                    airports_visited[iata] = {"city": city or iata, "count": 0}
                airports_visited[iata]["count"] += 1

    country_counts: dict = {}
    for c in countries:
        n = sum(1 for f in flights if c in [f.departure_country, f.arrival_country])
        country_counts[c] = n

    return StatsResponse(
        total_flights=total,
        total_km=round(total_km),
        total_countries=len(countries),
        total_cities=len(cities),
        airlines_used=len(airline_counts),
        most_used_airline=max(airline_counts, key=airline_counts.get) if airline_counts else None,
        most_repeated_route=max(route_counts, key=route_counts.get) if route_counts else None,
        most_used_seat=max(seat_counts, key=seat_counts.get) if seat_counts else None,
        window_pct=round(window_n / total * 100, 1),
        aisle_pct=round(aisle_n / total * 100, 1),
        middle_pct=round(middle_n / total * 100, 1),
        unknown_seat_pct=round(unknown_n / total * 100, 1),
        last_flight=_flight_summary(past[0]) if past else None,
        next_flight=_flight_summary(future[0]) if future else None,
        flights_by_year=[FlightsByYear(year=k, count=v["count"], km=round(v["km"])) for k, v in sorted(by_year.items())],
        top_airlines=sorted([AirlineCount(airline=k, count=v) for k, v in airline_counts.items()], key=lambda x: x.count, reverse=True)[:5],
        top_airports=sorted([AirportCount(airport=k, city=v["city"], count=v["count"]) for k, v in airports_visited.items()], key=lambda x: x.count, reverse=True)[:5],
        top_routes=sorted([RouteCount(origin=k.split("-")[0], destination=k.split("-")[1], count=v) for k, v in route_counts.items()], key=lambda x: x.count, reverse=True)[:5],
        top_countries=sorted([CountryCount(country=k, count=v) for k, v in country_counts.items()], key=lambda x: x.count, reverse=True)[:10],
    )
