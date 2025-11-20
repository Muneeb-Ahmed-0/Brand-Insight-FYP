from pytrends.request import TrendReq


def get_google_trends(keyword: str):
    pytrends = TrendReq(hl="en-US", tz=360)
    pytrends.build_payload(
        [keyword], cat=0, timeframe="today 12-m", geo="", gprop="")
    data = pytrends.interest_over_time()

    if not data.empty:
        data.reset_index(inplace=True)
        return [
            {"date": row["date"], "value": int(row[keyword])}
            for _, row in data.iterrows()
        ]
    else:
        return []
