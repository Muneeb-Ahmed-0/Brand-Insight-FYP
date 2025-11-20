import nltk
from nltk.sentiment.vader import SentimentIntensityAnalyzer
import os

# Ensure vader_lexicon is available
try:
    nltk.data.find("sentiment/vader_lexicon")
except LookupError:
    nltk.download("vader_lexicon")

# Initialize analyzer once
sia = SentimentIntensityAnalyzer()


def analyze_sentiment(texts):
    """
    Takes a string or list of strings and returns sentiment scores for each,
    along with an overall summary.
    """
    if isinstance(texts, str):  # handle single string input
        texts = [texts]

    results = []
    overall = {"positive": 0, "neutral": 0, "negative": 0}

    for text in texts:
        score = sia.polarity_scores(text)
        sentiment = "neutral"
        if score["compound"] >= 0.05:
            sentiment = "positive"
            overall["positive"] += 1
        elif score["compound"] <= -0.05:
            sentiment = "negative"
            overall["negative"] += 1
        else:
            overall["neutral"] += 1

        results.append({
            "text": text,
            "sentiment": sentiment,
            "score": score
        })

    return {
        "detailed": results,
        "summary": overall
    }
