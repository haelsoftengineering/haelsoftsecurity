FROM python:3.13-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
# Settings refuse to load without these. The values exist for this one command and are not kept in the image.
RUN DJANGO_SECRET_KEY=build DB_NAME=build DB_USER=build python manage.py collectstatic --noinput
RUN useradd --system app
USER app
EXPOSE 8080
CMD ["sh", "-c", "python manage.py migrate --noinput && exec gunicorn config.wsgi --bind 0.0.0.0:8080 --workers 1 --threads 8 --access-logfile -"]
