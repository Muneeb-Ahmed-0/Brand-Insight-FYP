from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from datetime import datetime, timezone
from utils.db_connection import get_connection
from utils.google_trends import get_google_trends
from utils.reddit_api import get_reddit_posts
from utils.sentiment_analysis import analyze_sentiment
from utils.forecasting import forecast_google_trends
from utils.auth_utils import hash_password, verify_password
from pydantic import BaseModel
import mysql.connector
import os


app = FastAPI()

# --- CORS (for Vite dev server or local React dev) ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8000",
        "http://127.0.0.1:5500",   # if your landing page is served via Live Server
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Serve Static Files (Landing + Future Dashboard Builds) ---
app.mount("/static", StaticFiles(directory="static"), name="static")

# --- Serve Landing Page (Default Route) ---


@app.get("/")
def serve_landing_page():
    landing_page_path = os.path.join("static", "landing", "index.html")
    if os.path.exists(landing_page_path):
        return FileResponse(landing_page_path)
    return {"error": "Landing page not found. Make sure static/landing/index.html exists."}


# ----------------------------------------------------------------------------------------------------------------------
# ---------- Schemas ----------

class SignupRequest(BaseModel):
    name: str
    email: str
    password: str
    company: str | None = None


class LoginRequest(BaseModel):
    email: str
    password: str


# ---------- Routes ----------

@app.post("/signup")
def signup(user: SignupRequest):
    conn = get_connection()
    if not conn:
        raise HTTPException(
            status_code=500, detail="Database connection failed")

    cursor = conn.cursor(dictionary=True)

    # Check if email exists
    cursor.execute("SELECT id FROM users WHERE email = %s", (user.email,))
    if cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=400, detail="Email already registered")

    # Insert new user
    hashed_pw = hash_password(user.password)
    cursor.execute(
        "INSERT INTO users (name, email, company, password) VALUES (%s, %s, %s, %s)",
        (user.name, user.email, user.company, hashed_pw),
    )
    conn.commit()
    conn.close()

    return {"message": "Account created successfully!"}


@app.post("/login")
def login(user: LoginRequest):
    conn = get_connection()
    if not conn:
        raise HTTPException(
            status_code=500, detail="Database connection failed")

    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM users WHERE email = %s", (user.email,))
    db_user = cursor.fetchone()
    conn.close()

    if not db_user or not verify_password(user.password, db_user["password"]):
        raise HTTPException(
            status_code=401, detail="Invalid email or password")

    return {"message": "Login successful!"}
# -------------------------------------------------------------------------------------------------------------------------
# --- Database Test ---


@app.get("/test-db")
def test_db():
    conn = get_connection()
    if conn:
        cursor = conn.cursor()
        cursor.execute("SELECT DATABASE();")
        db_name = cursor.fetchone()
        conn.close()
        return {"database": db_name[0]}
    raise HTTPException(status_code=500, detail="Database connection failed")


# --- Google Trends ---
@app.post("/fetch-trends/{keyword}")
def fetch_trends(keyword: str):
    trends_data = get_google_trends(keyword)
    if not trends_data:
        return {"error": "No trend data found"}

    conn = get_connection()
    if conn:
        cursor = conn.cursor()
        for row in trends_data:
            cursor.execute("""
                INSERT INTO google_trends (keyword, date, interest)
                VALUES (%s, %s, %s)
                ON DUPLICATE KEY UPDATE interest = VALUES(interest)
            """, (keyword, row["date"].date(), row["value"]))
        conn.commit()
        conn.close()
        return {"message": f"Google Trends data for '{keyword}' saved successfully!"}
    raise HTTPException(status_code=500, detail="Database connection failed")


@app.get("/trends/{keyword}")
def get_trends(keyword: str):
    conn = get_connection()
    if not conn:
        raise HTTPException(
            status_code=500, detail="Database connection failed")

    cursor = conn.cursor()
    cursor.execute("""
        SELECT date, interest FROM google_trends
        WHERE keyword=%s
        ORDER BY date
    """, (keyword,))
    rows = cursor.fetchall()
    conn.close()

    if not rows:
        raise HTTPException(
            status_code=404, detail="No data found for this keyword")

    result = [{"date": row[0].isoformat(), "interest": row[1]} for row in rows]
    return {"keyword": keyword, "trends": result}


# --- Reddit ---
@app.post("/fetch-reddit/{keyword}")
def fetch_reddit(keyword: str):
    reddit_data = get_reddit_posts(keyword)
    if not reddit_data:
        return {"error": "No Reddit data found"}
    conn = get_connection()
    if conn:
        cursor = conn.cursor()
        for post in reddit_data:
            ts = post["created_utc"]
            if isinstance(ts, datetime):
                created_dt = ts.astimezone(
                    timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
            else:
                created_dt = datetime.fromtimestamp(
                    float(ts), tz=timezone.utc).strftime("%Y-%m-%d %H:%M:%S")

            cursor.execute("""
                INSERT IGNORE INTO reddit_posts 
                (keyword, title, score, url, created_utc, num_comments, sentiment)
                VALUES (%s, %s, %s, %s, %s, %s, NULL)
                """, (
                keyword,
                post["title"],
                post["score"],
                post["url"],
                created_dt,
                post["num_comments"]
            ))
        conn.commit()
        conn.close()
        return {"message": f"Reddit posts for '{keyword}' saved successfully!"}
    raise HTTPException(status_code=500, detail="Database connection failed")


# --- Sentiment Analysis ---
@app.post("/analyze-reddit-sentiment")
def analyze_reddit_sentiment():
    conn = get_connection()
    if conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            "SELECT id, title FROM reddit_posts WHERE sentiment IS NULL")
        posts = cursor.fetchall()

        if not posts:
            conn.close()
            return {"error": "No new Reddit posts to analyze"}

        for post in posts:
            result = analyze_sentiment(post["title"])
            sentiment = result["detailed"][0]["sentiment"]

            cursor.execute("""
                UPDATE reddit_posts SET sentiment=%s WHERE id=%s
            """, (sentiment, post["id"]))

        conn.commit()
        conn.close()
        return {"message": "Sentiment analysis completed for new Reddit posts"}
    return {"error": "Database connection failed"}


# --- Forecast Google Trends ---
@app.get("/forecast-google-trends/{keyword}")
def forecast_trends(keyword: str):
    conn = get_connection()
    if conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute("""
            SELECT date, interest AS value
            FROM google_trends
            WHERE keyword=%s
            ORDER BY date
        """, (keyword,))
        data = cursor.fetchall()
        conn.close()

        if not data:
            raise HTTPException(
                status_code=404, detail="No data found for this keyword")

        forecast, chart_base64 = forecast_google_trends(data)
        return {"forecast": forecast, "chart": chart_base64}
    raise HTTPException(status_code=500, detail="Database connection failed")


# --- Fusion Layer ---
@app.get("/insights/{keyword}")
def get_insights(keyword: str):
    conn = get_connection()
    if not conn:
        return {"error": "Database connection failed"}

    cursor = conn.cursor(dictionary=True)

    # 1. Trends
    cursor.execute("""
        SELECT date, interest AS value
        FROM google_trends
        WHERE keyword=%s
        ORDER BY date
    """, (keyword,))
    trends = cursor.fetchall()

    # 2. Sentiment counts
    cursor.execute("""
        SELECT sentiment, COUNT(*) as count
        FROM reddit_posts
        WHERE keyword=%s
        GROUP BY sentiment
    """, (keyword,))
    sentiment_counts = cursor.fetchall()

    conn.close()

    # 3. Forecast
    forecast, chart_base64 = forecast_google_trends(trends)

    return {
        "keyword": keyword,
        "trends": trends,
        "sentiment": sentiment_counts,
        "forecast": forecast,
        "chart": chart_base64
    }
