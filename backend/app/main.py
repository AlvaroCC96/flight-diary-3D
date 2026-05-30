from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.config import settings
from app.database import engine, Base, SessionLocal
from app.routers import flights, airports, stats
from app.routers.auth import router as auth_router
from app.models import airport, flight, user  # noqa: F401

app = FastAPI(title="Flight Diary 3D API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    Base.metadata.create_all(bind=engine)
    _migrate_db()
    _seed_airports()
    _seed_default_user()


def _migrate_db():
    """Agrega columnas nuevas a tablas existentes sin romper datos."""
    with engine.connect() as conn:
        try:
            conn.execute(text("ALTER TABLE flights ADD COLUMN user_id INTEGER REFERENCES users(id)"))
            conn.commit()
        except Exception:
            pass  # columna ya existe


def _seed_airports():
    from app.models.airport import Airport
    from app.seed.airports_seed import AIRPORTS_DATA

    db = SessionLocal()
    try:
        existing = {a.iata for a in db.query(Airport).all()}
        new_airports = [apt for apt in AIRPORTS_DATA if apt["iata"] not in existing]
        if new_airports:
            for apt in new_airports:
                db.add(Airport(**apt))
            db.commit()
    finally:
        db.close()


def _seed_default_user():
    """Crea el usuario por defecto si no hay ninguno y asigna sus vuelos."""
    from app.models.user import User
    from app.core.security import hash_password

    db = SessionLocal()
    try:
        if db.query(User).count() > 0:
            return
        default = User(
            name=settings.DEFAULT_USER_NAME,
            email=settings.DEFAULT_USER_EMAIL,
            hashed_password=hash_password(settings.DEFAULT_USER_PASSWORD),
        )
        db.add(default)
        db.flush()
        db.execute(text(f"UPDATE flights SET user_id = {default.id} WHERE user_id IS NULL"))
        db.commit()
        print(f"[OK] Usuario por defecto: {settings.DEFAULT_USER_EMAIL} / {settings.DEFAULT_USER_PASSWORD}")
    finally:
        db.close()


app.include_router(auth_router)
app.include_router(flights.router)
app.include_router(airports.router)
app.include_router(stats.router)


@app.get("/health")
def health():
    return {"status": "ok", "version": "1.0.0"}
