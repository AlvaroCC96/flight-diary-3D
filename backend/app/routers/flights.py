from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.schemas.flight import FlightCreate, FlightUpdate, FlightResponse, FlightSearchRequest
from app.services.flight_service import (
    create_flight, get_flights, get_flight, update_flight, delete_flight,
)
from app.services.external_api import search_flight
from app.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/flights", tags=["flights"])


@router.post("/search")
async def search_flight_info(
    request: FlightSearchRequest,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    result = await search_flight(request.flight_number, request.date)
    if result:
        return {"found": True, "data": result}
    return {"found": False, "data": None, "message": "Vuelo no encontrado en la API externa."}


@router.post("/", response_model=FlightResponse, status_code=201)
def add_flight(
    flight: FlightCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return create_flight(db, flight, user_id=current_user.id)


@router.get("/", response_model=List[FlightResponse])
def list_flights(
    skip: int = 0,
    limit: int = 100,
    year: Optional[int] = Query(None),
    airline: Optional[str] = Query(None),
    country: Optional[str] = Query(None),
    trip_type: Optional[str] = Query(None),
    past_only: Optional[bool] = Query(None),
    future_only: Optional[bool] = Query(None),
    search: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_flights(
        db,
        user_id=current_user.id,
        skip=skip, limit=limit, year=year, airline=airline,
        country=country, trip_type=trip_type,
        past_only=past_only, future_only=future_only, search=search,
    )


@router.get("/{flight_id}", response_model=FlightResponse)
def get_flight_detail(
    flight_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    flight = get_flight(db, flight_id, user_id=current_user.id)
    if not flight:
        raise HTTPException(status_code=404, detail="Vuelo no encontrado")
    return flight


@router.put("/{flight_id}", response_model=FlightResponse)
def update_flight_details(
    flight_id: int,
    update: FlightUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    flight = update_flight(db, flight_id, update, user_id=current_user.id)
    if not flight:
        raise HTTPException(status_code=404, detail="Vuelo no encontrado")
    return flight


@router.delete("/{flight_id}")
def remove_flight(
    flight_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not delete_flight(db, flight_id, user_id=current_user.id):
        raise HTTPException(status_code=404, detail="Vuelo no encontrado")
    return {"message": "Vuelo eliminado correctamente"}
