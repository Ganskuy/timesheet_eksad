import os
import psycopg2
from pymongo import MongoClient

SLOT = "timesheet_v1"


def postgres(**kwargs):
    return psycopg2.connect(
        host="postgresql",
        dbname="timesheet",
        user="timesheet_cdc",
        password=os.environ["CDC_PASSWORD"],
        connect_timeout=5,
        **kwargs,
    )


def mongo():
    return MongoClient(
        "mongodb",
        username="worker",
        password=os.environ["CDC_PASSWORD"],
        authSource="timesheet",
        replicaSet="rs0",
        serverSelectionTimeoutMS=5000,
        socketTimeoutMS=20000,
        w="majority",
    )
