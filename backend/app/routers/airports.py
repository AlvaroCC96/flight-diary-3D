from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.schemas.airport import AirportResponse
from app.services.airport_service import get_all_airports, search_airports

router = APIRouter(prefix="/airports", tags=["airports"])


@router.get("/", response_model=List[AirportResponse])
def list_airports(q: Optional[str] = Query(None), db: Session = Depends(get_db)):
    if q:
        return search_airports(db, q)
    return get_all_airports(db)
