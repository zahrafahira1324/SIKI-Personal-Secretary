from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    siki_db_name: str = "siki_db"
    siki_db_user: str = "siki_user"
    siki_db_password: str = ""
    siki_db_host: str = "localhost"
    siki_db_port: int = 5435

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def database_url(self) -> str:
        return (
            f"postgresql+psycopg://{self.siki_db_user}:{self.siki_db_password}"
            f"@{self.siki_db_host}:{self.siki_db_port}/{self.siki_db_name}"
        )


settings = Settings()
