FROM alpine:3.24.2 AS runtime
RUN apk upgrade --no-cache && apk add --no-cache python3
FROM runtime AS build
RUN apk add --no-cache py3-pip python3-dev build-base && python3 -m venv --without-pip /opt/venv
COPY requirements.lock /build/requirements.lock
RUN python3 -m pip --python /opt/venv install --no-cache-dir -r /build/requirements.lock
FROM runtime
WORKDIR /app
ENV PATH="/opt/venv/bin:$PATH" PYTHONUNBUFFERED=1
COPY --from=build /opt/venv /opt/venv
COPY *.py ./
USER 10001
CMD ["python","worker.py"]
