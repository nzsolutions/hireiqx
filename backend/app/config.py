import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    # Database
    DATABASE_URL = os.getenv("DATABASE_URL", "mysql+pymysql://root:Creed%40sk2024@localhost:3306/resume_maker")
    
    # Storage
    STORAGE_PATH = os.getenv("STORAGE_PATH", "./storage")
    
    # App
    APP_NAME = "Resume Maker API"
    DEBUG = os.getenv("DEBUG", "True").lower() == "true"
    
settings = Settings()