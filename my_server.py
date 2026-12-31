"""Backend for Settings (and later Analytics).
Run:  venv\\Scripts\\python.exe -m uvicorn my_server:app --port 8001 --reload
"""
import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from pymongo import MongoClient

load_dotenv(encoding="utf-8-sig")
users = MongoClient(os.environ["MONGODB_URI"])["signwave"]["users"]
USER_ID = "u1"  # dummy user until the login module is ready

app = FastAPI(title="SignWave Settings API")
app.add_middleware(CORSMiddleware, allow_origin_regex=r"http://(localhost|127\.0\.0\.1):\d+",
                   allow_methods=["GET", "PUT"], allow_headers=["*"])


class Settings(BaseModel):
    name: str = Field("Muskan", min_length=1, max_length=80)
    email: str = Field("muskan@example.com", pattern=r"^\S+@\S+\.\S+$")
    memberSince: str = "October 2026"
    photo: str = Field("", max_length=1_500_000)
    notifications: bool = True
    autoPlay: bool = True
    darkMode: bool = False
    language: str = "English"


@app.get("/api/settings")
def get_settings():
    saved = users.find_one({"_id": USER_ID}, {"_id": 0})
    return saved or Settings().model_dump()


@app.put("/api/settings")
def save_settings(settings: Settings):
    users.update_one({"_id": USER_ID}, {"$set": settings.model_dump()}, upsert=True)
    return settings
