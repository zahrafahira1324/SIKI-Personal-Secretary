from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    siki_db_name: str = "siki_db"
    siki_db_user: str = "siki_user"
    siki_db_password: str = ""
    siki_db_host: str = "localhost"
    siki_db_port: int = 5435
    siki_jwt_secret: str = ""
    siki_jwt_expire_hours: int = 24
    siki_mcp_token: str = ""
    siki_cors_origins: str = "http://localhost:3001,http://127.0.0.1:3001"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def database_url(self) -> str:
        return (
            f"postgresql+psycopg://{self.siki_db_user}:{self.siki_db_password}"
            f"@{self.siki_db_host}:{self.siki_db_port}/{self.siki_db_name}"
        )

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.siki_cors_origins.split(",") if o.strip()]


settings = Settings()
