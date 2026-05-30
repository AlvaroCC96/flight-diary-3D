from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    DATABASE_URL: str = "sqlite:///./flight_diary.db"
    AERODATABOX_API_KEY: str = ""
    AVIATIONSTACK_API_KEY: str = ""
    CORS_ORIGINS: List[str] = ["http://localhost:5173", "http://localhost:3000"]

    SECRET_KEY: str = "cambia-esto-en-produccion-usa-openssl-rand-hex-32"
    ACCESS_TOKEN_EXPIRE_DAYS: int = 30

    # Usuario por defecto creado al iniciar si la BD está vacía
    DEFAULT_USER_NAME: str = "Álvaro Lucas"
    DEFAULT_USER_EMAIL: str = "alvarolucascc96@gmail.com"
    DEFAULT_USER_PASSWORD: str = "changeme123"


settings = Settings()
