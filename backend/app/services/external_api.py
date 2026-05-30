import httpx
from typing import Optional, Dict, Any
from app.config import settings


async def search_flight_aerodatabox(flight_number: str, date: str) -> Optional[Dict[str, Any]]:
    if not settings.AERODATABOX_API_KEY:
        return None

    url = f"https://aerodatabox.p.rapidapi.com/flights/number/{flight_number}/{date}"
    headers = {
        "X-RapidAPI-Key": settings.AERODATABOX_API_KEY,
        "X-RapidAPI-Host": "aerodatabox.p.rapidapi.com",
    }

    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(url, headers=headers)
            if response.status_code == 200:
                data = response.json()
                if data and len(data) > 0:
                    return _parse_aerodatabox(data[0])
    except Exception:
        pass
    return None


def _parse_aerodatabox(data: Dict) -> Dict[str, Any]:
    departure = data.get("departure", {})
    arrival = data.get("arrival", {})
    airline = data.get("airline", {})
    aircraft = data.get("aircraft", {})
    dep_airport = departure.get("airport", {})
    arr_airport = arrival.get("airport", {})

    return {
        "airline_name": airline.get("name"),
        "airline_iata": airline.get("iata"),
        "origin_iata": dep_airport.get("iata"),
        "destination_iata": arr_airport.get("iata"),
        "departure_airport_name": dep_airport.get("name"),
        "arrival_airport_name": arr_airport.get("name"),
        "departure_city": dep_airport.get("municipalityName"),
        "arrival_city": arr_airport.get("municipalityName"),
        "departure_country": dep_airport.get("countryCode"),
        "arrival_country": arr_airport.get("countryCode"),
        "departure_latitude": (dep_airport.get("location") or {}).get("lat"),
        "departure_longitude": (dep_airport.get("location") or {}).get("lon"),
        "arrival_latitude": (arr_airport.get("location") or {}).get("lat"),
        "arrival_longitude": (arr_airport.get("location") or {}).get("lon"),
        "scheduled_departure": (departure.get("scheduledTime") or {}).get("utc"),
        "actual_departure": (departure.get("actualTime") or {}).get("utc"),
        "scheduled_arrival": (arrival.get("scheduledTime") or {}).get("utc"),
        "actual_arrival": (arrival.get("actualTime") or {}).get("utc"),
        "status": (data.get("status") or "unknown").lower(),
        "terminal": departure.get("terminal"),
        "gate": departure.get("gate"),
        "aircraft_model": aircraft.get("model"),
    }


async def search_flight_aviationstack(flight_number: str, date: str) -> Optional[Dict[str, Any]]:
    if not settings.AVIATIONSTACK_API_KEY:
        return None

    url = "http://api.aviationstack.com/v1/flights"
    params = {
        "access_key": settings.AVIATIONSTACK_API_KEY,
        "flight_iata": flight_number,
        "flight_date": date,
    }

    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(url, params=params)
            if response.status_code == 200:
                data = response.json()
                flights = data.get("data", [])
                if flights:
                    return _parse_aviationstack(flights[0])
    except Exception:
        pass
    return None


def _parse_aviationstack(data: Dict) -> Dict[str, Any]:
    dep = data.get("departure", {})
    arr = data.get("arrival", {})
    airline = data.get("airline", {})
    aircraft = data.get("aircraft", {})

    return {
        "airline_name": airline.get("name"),
        "airline_iata": airline.get("iata"),
        "origin_iata": dep.get("iata"),
        "destination_iata": arr.get("iata"),
        "departure_airport_name": dep.get("airport"),
        "arrival_airport_name": arr.get("airport"),
        "departure_city": None,
        "arrival_city": None,
        "departure_country": None,
        "arrival_country": None,
        "departure_latitude": None,
        "departure_longitude": None,
        "arrival_latitude": None,
        "arrival_longitude": None,
        "scheduled_departure": dep.get("scheduled"),
        "actual_departure": dep.get("actual"),
        "scheduled_arrival": arr.get("scheduled"),
        "actual_arrival": arr.get("actual"),
        "status": (data.get("flight_status") or "unknown").lower(),
        "terminal": dep.get("terminal"),
        "gate": dep.get("gate"),
        "aircraft_model": aircraft.get("iata"),
    }


async def search_flight(flight_number: str, date: str) -> Optional[Dict[str, Any]]:
    result = await search_flight_aerodatabox(flight_number, date)
    if result:
        return result
    result = await search_flight_aviationstack(flight_number, date)
    return result
