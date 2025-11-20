import os
import datetime as dt
import praw


def get_reddit_posts(keyword: str, limit=100):
    reddit = praw.Reddit(
        client_id=os.getenv("CLIENT_ID"),
        client_secret=os.getenv("CLIENT_SECRET"),
        user_agent=os.getenv("USER_AGENT"),
        check_for_async=False
    )

    posts = []
    for sub in reddit.subreddit("all").search(keyword, sort="new", limit=limit):
        posts.append({
            "title": sub.title,
            "score": int(sub.score or 0),
            "url": f"https://www.reddit.com{sub.permalink}",
            "created_utc": dt.datetime.fromtimestamp(sub.created_utc, tz=dt.timezone.utc),
            "num_comments": int(sub.num_comments or 0)
        })
    return posts
