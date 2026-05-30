from sqlalchemy.orm import Session
from typing import Optional, List
from app.models.airport import Airport
from app.schemas.airport import AirportCreate


def get_airport_by_iata(db: Session, iata: str) -> Optional[Airport]:
    return db.query(Airport).filter(Airport.iata == iata.upper()).first()


def get_all_airports(db: Session, limit: int = 2000) -> List[Airport]:
    return db.query(Airport).limit(limit).all()


def create_airport(db: Session, airport: AirportCreate) -> Airport:
    db_airport = Airport(**airport.model_dump())
    db.add(db_airport)
    db.commit()
    db.refresh(db_airport)
    return db_airport


def search_airports(db: Session, query: str) -> List[Airport]:
    q_upper = f"%{query.upper()}%"
    q_any = f"%{query}%"
    return (
        db.query(Airport)
        .filter(
            Airport.iata.ilike(q_upper)
            | Airport.name.ilike(q_any)
            | Airport.city.ilike(q_any)
            | Airport.country.ilike(q_any)
        )
        .limit(20)
        .all()
    )
