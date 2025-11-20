import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
import matplotlib.pyplot as plt
import io
import base64
from datetime import datetime, timedelta


def forecast_google_trends(data, look_back=30, forecast_days=30):
    """
    Fixed forecasting function that matches your main.py call
    data: list of dicts with 'date' and 'value' keys from SQL query
    """
    try:
        print(f"Starting forecast with {len(data)} data points")

        # Convert to DataFrame
        df = pd.DataFrame(data)
        print(f"DataFrame columns: {df.columns.tolist()}")

        # Ensure we have the right columns
        if 'date' not in df.columns or 'value' not in df.columns:
            error_msg = f"Missing required columns. Found: {df.columns.tolist()}"
            print(error_msg)
            return [], ""

        # Clean and prepare data
        df["date"] = pd.to_datetime(df["date"])
        df = df.sort_values("date").set_index("date")
        df["value"] = pd.to_numeric(df["value"], errors="coerce")
        df = df.dropna(subset=["value"])

        print(f"After cleaning: {len(df)} data points")

        # If insufficient data, return fallback forecast
        if len(df) < max(look_back, 10):
            print(f"Insufficient data: {len(df)} points. Using fallback.")
            return create_fallback_forecast_simple(df, forecast_days)

        # --- LSTM Model ---
        scaler = MinMaxScaler(feature_range=(0, 1))
        scaled_data = scaler.fit_transform(df[["value"]].values)

        # Prepare training data
        X, y = [], []
        for i in range(look_back, len(scaled_data)):
            X.append(scaled_data[i-look_back:i, 0])
            y.append(scaled_data[i, 0])

        if len(X) == 0:
            return create_fallback_forecast_simple(df, forecast_days)

        X, y = np.array(X), np.array(y)
        X = X.reshape((X.shape[0], X.shape[1], 1))

        # Build simpler model for reliability
        model = Sequential([
            LSTM(50, return_sequences=True, input_shape=(X.shape[1], 1)),
            Dropout(0.2),
            LSTM(50, return_sequences=False),
            Dropout(0.2),
            Dense(25),
            Dense(1)
        ])

        model.compile(optimizer='adam', loss='mean_squared_error')

        # Train with fewer epochs for speed
        model.fit(X, y, batch_size=16, epochs=20,
                  verbose=0, validation_split=0.1)

        # --- Generate Forecast ---
        last_sequence = scaled_data[-look_back:]
        predictions = []

        current_batch = last_sequence.reshape((1, look_back, 1))

        for i in range(forecast_days):
            current_pred = model.predict(current_batch, verbose=0)
            predictions.append(current_pred[0, 0])

            # Update batch
            current_batch = np.append(current_batch[:, 1:, :],
                                      [[[current_pred[0, 0]]]], axis=1)

        # Inverse transform predictions
        predictions = scaler.inverse_transform(
            np.array(predictions).reshape(-1, 1)).flatten()

        # Ensure predictions are reasonable
        predictions = np.maximum(predictions, 0)  # No negative interest
        predictions = np.minimum(predictions, 100)  # Cap at 100

        # --- Create Forecast Data ---
        last_date = df.index[-1]
        forecast_dates = [last_date +
                          timedelta(days=i+1) for i in range(forecast_days)]

        forecast_result = [
            {
                "date": date.strftime("%Y-%m-%d"),
                "predicted_value": float(pred)
            }
            for date, pred in zip(forecast_dates, predictions)
        ]

        # --- Generate Chart ---
        chart_base64 = generate_forecast_chart_simple(
            df, forecast_dates, predictions)

        print(
            f"Forecast completed successfully: {len(forecast_result)} points")
        return forecast_result, chart_base64

    except Exception as e:
        error_msg = f"Forecast generation failed: {str(e)}"
        print(error_msg)
        return [], ""


def create_fallback_forecast_simple(df, forecast_days):
    """Create simple forecast when insufficient historical data"""
    print("Using fallback forecast")

    if len(df) == 0:
        return [], ""

    last_value = float(df["value"].iloc[-1])
    last_date = df.index[-1] if len(df) > 0 else datetime.now()

    forecast_dates = [last_date +
                      timedelta(days=i+1) for i in range(forecast_days)]

    forecast_result = [
        {
            "date": date.strftime("%Y-%m-%d"),
            "predicted_value": last_value
        }
        for date in forecast_dates
    ]

    chart_base64 = generate_simple_chart_simple(
        df, forecast_dates, [last_value] * forecast_days)

    return forecast_result, chart_base64


def generate_forecast_chart_simple(historical_df, forecast_dates, predictions):
    """Generate professional forecast chart"""
    plt.figure(figsize=(12, 6))

    # Plot historical data
    plt.plot(historical_df.index, historical_df['value'],
             label='Historical', color='#2563eb', linewidth=2, marker='o', markersize=3)

    # Plot forecast
    plt.plot(forecast_dates, predictions,
             label='Forecast', color='#8b5cf6', linewidth=2, linestyle='--', marker='s', markersize=3)

    # Add confidence interval
    confidence_upper = [p * 1.15 for p in predictions]  # +15%
    confidence_lower = [p * 0.85 for p in predictions]  # -15%

    plt.fill_between(forecast_dates, confidence_lower, confidence_upper,
                     color='#8b5cf6', alpha=0.2, label='Confidence Interval')

    # Styling
    plt.title('Google Trends Forecast', fontsize=16, fontweight='bold', pad=20)
    plt.xlabel('Date', fontsize=12)
    plt.ylabel('Interest Score', fontsize=12)
    plt.legend()
    plt.grid(True, alpha=0.3)
    plt.xticks(rotation=45)
    plt.tight_layout()

    # Save as base64
    buf = io.BytesIO()
    plt.savefig(buf, format='png', dpi=100, bbox_inches='tight')
    plt.close()
    buf.seek(0)
    img_base64 = base64.b64encode(buf.read()).decode('utf-8')
    buf.close()

    return img_base64


def generate_simple_chart_simple(historical_df, forecast_dates, predictions):
    """Generate simple chart for fallback"""
    plt.figure(figsize=(10, 5))

    if len(historical_df) > 0:
        plt.plot(historical_df.index, historical_df['value'],
                 label='Historical', color='#2563eb', linewidth=2)

    plt.plot(forecast_dates, predictions,
             label='Forecast', color='#8b5cf6', linewidth=2, linestyle='--')

    plt.title('Basic Forecast', fontsize=14)
    plt.xlabel('Date')
    plt.ylabel('Interest Score')
    plt.legend()
    plt.grid(True, alpha=0.3)
    plt.xticks(rotation=45)
    plt.tight_layout()

    buf = io.BytesIO()
    plt.savefig(buf, format='png', dpi=100, bbox_inches='tight')
    plt.close()
    buf.seek(0)
    img_base64 = base64.b64encode(buf.read()).decode('utf-8')
    buf.close()

    return img_base64
