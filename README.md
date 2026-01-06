# Spin the Wheel Application

A web application where users can spin a wheel to win prizes. It enforces a "one spin per email" policy.

## Prerequisites

- Python 3.x
- pip

## How to Run Locally

1. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the Application**
   ```bash
   python app.py
   ```
   The application will be available at `http://localhost:5000`.

## How to Run with Docker

1. **Build the Image**
   ```bash
   docker build -t spin-wheel .
   ```

2. **Run the Container**
   ```bash
   docker run -p 5000:5000 spin-wheel
   ```
   Access at `http://localhost:5000`.

## Hosting on Cloud Platforms

### Render / Heroku / Railway

1. Push this repository to GitHub.
2. Link your repository to the hosting service.
3. The service should automatically detect the `requirements.txt`.
4. Command to run: `gunicorn app:app` (You may need to add `gunicorn` to `requirements.txt` for production environments).

**Note for Production:**
For a production deployment, it is recommended to use a production WSGI server like `gunicorn` instead of the default Flask development server.
Add `gunicorn` to `requirements.txt` and change the start command to:
`gunicorn -w 4 -b 0.0.0.0:5000 app:app`
