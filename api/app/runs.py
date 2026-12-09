"""Playtest runs from the magnet game: the game posts one run per level attempt, and I download them
to balance the levels. Nothing personal is stored: a random id per browser, no IP address, no name."""

import json
import logging
import os
import secrets
import threading
import time
from collections import OrderedDict, deque
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Header, HTTPException, Request
from pydantic import BaseModel, Field, ValidationError
from sqlalchemy import (
    Column, DateTime, Float, Integer, MetaData, String, Table, Text, create_engine, insert, select,
)
from sqlalchemy.engine import Engine
from sqlalchemy.pool import StaticPool

log = logging.getLogger("portfolio-api")
router = APIRouter()

MAX_BODY = 16 * 1024  # bytes: a run with hundreds of deaths still fits
RATE_LIMIT = 120  # runs per visitor...
RATE_WINDOW = 10 * 60  # ...per 10 minutes (a fast player finishes a level every ~10 s)
GLOBAL_LIMIT = 3000  # runs from everyone together per hour (protects the free database)
GLOBAL_WINDOW = 60 * 60
MAX_TRACKED = 10_000
PAGE_SIZE = 5000  # runs per download page


class Death(BaseModel):
    x: float = Field(ge=-1000, le=1000)
    y: float = Field(ge=-1000, le=1000)
    t: float = Field(ge=0, le=7200)  # seconds since the level started
    cause: str = Field(pattern=r"^[a-z]{1,20}$")  # "spikes", "fell"


class Run(BaseModel):
    """One attempt at one level, from loading it until it's finished or left."""

    player: str = Field(pattern=r"^[0-9a-f]{32}$")  # random id kept in the browser
    build: str = Field(pattern=r"^[0-9A-Za-z.\-]{1,20}$")  # game version, to compare before/after a change
    level: int = Field(ge=1, le=50)
    outcome: Literal["complete", "menu", "left"]  # finished / went back to the menu / closed the page
    seconds: float = Field(ge=0, le=7200)
    restarts: int = Field(ge=0, le=10_000)
    deaths: list[Death] = Field(max_length=500)


metadata = MetaData()
runs_table = Table(
    "runs",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("received_at", DateTime(timezone=True), nullable=False),
    Column("player", String(32), nullable=False, index=True),
    Column("build", String(20), nullable=False),
    Column("level", Integer, nullable=False),
    Column("outcome", String(10), nullable=False),
    Column("seconds", Float, nullable=False),
    Column("restarts", Integer, nullable=False),
    Column("deaths", Text, nullable=False),  # JSON list, as text so SQLite (tests) and Postgres both work
)

_engine: Engine | None = None
_engine_lock = threading.Lock()


def database_url() -> str:
    """DATABASE_URL (Neon Postgres in production), else a local SQLite file that Render would wipe."""
    url = os.getenv("DATABASE_URL", "").strip()
    if not url:
        return "sqlite:///runs.db"
    # Neon gives "postgresql://..." or "postgres://..."; SQLAlchemy needs the driver named.
    for prefix in ("postgresql://", "postgres://"):
        if url.startswith(prefix):
            return "postgresql+psycopg://" + url[len(prefix):]
    return url


def use_engine(engine: Engine) -> None:
    """Swap the database (the tests use an in-memory one)."""
    global _engine
    with _engine_lock:
        _engine = engine
        metadata.create_all(engine)


def engine() -> Engine:
    global _engine
    with _engine_lock:
        if _engine is None:
            url = database_url()
            if url.startswith("sqlite"):
                _engine = create_engine(url, connect_args={"check_same_thread": False})
            else:
                # Neon closes idle connections: check each one before use.
                _engine = create_engine(url, pool_pre_ping=True, pool_size=2, max_overflow=2)
            metadata.create_all(_engine)
        return _engine


def memory_engine() -> Engine:
    """A fresh in-memory SQLite database shared by every thread (for tests)."""
    return create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)


def storage() -> str:
    """What /health reports, so I can see the database is the real one."""
    return "postgres" if database_url().startswith("postgresql") else "sqlite (temporary)"


# Rate limiting: the same idea as the contact form's, with its own, larger limits.
_hits: "OrderedDict[str, deque[float]]" = OrderedDict()
_global: deque[float] = deque()
_lock = threading.Lock()


def _expire(times: deque[float], now: float, window: float) -> None:
    while times and now - times[0] > window:
        times.popleft()


def allow(key: str, now: float | None = None) -> bool:
    """Count this run if the visitor and everyone together are under their limits."""
    with _lock:
        now = time.monotonic() if now is None else now
        hits = _hits.get(key)
        if hits is not None:
            _expire(hits, now, RATE_WINDOW)
            if len(hits) >= RATE_LIMIT:
                return False
        _expire(_global, now, GLOBAL_WINDOW)
        if len(_global) >= GLOBAL_LIMIT:
            return False
        if hits is None:
            if len(_hits) >= MAX_TRACKED:
                for k in [k for k, v in _hits.items() if not v or now - v[-1] > RATE_WINDOW]:
                    del _hits[k]
                while len(_hits) >= MAX_TRACKED:
                    _hits.popitem(last=False)
            hits = _hits[key] = deque()
        hits.append(now)
        _hits.move_to_end(key)
        _global.append(now)
        return True


@router.post("/runs", status_code=201)
async def post_run(request: Request) -> dict:
    """The game sends the run as text/plain JSON: a "simple" request, so browsers skip the CORS
    preflight, and navigator.sendBeacon can send it when the page is closed."""
    from app.main import client_ip, visitor_key  # here, not at the top: main imports this module

    # Rate limit first, then read at most MAX_BODY bytes: a huge or endless body is cut off early.
    if not allow(visitor_key(client_ip(request))):
        raise HTTPException(status_code=429, detail="Too many runs.")
    length = request.headers.get("content-length", "")
    if length.isdigit() and int(length) > MAX_BODY:
        raise HTTPException(status_code=413, detail="Run too large.")
    body = bytearray()
    async for chunk in request.stream():
        body.extend(chunk)
        if len(body) > MAX_BODY:
            raise HTTPException(status_code=413, detail="Run too large.")
    try:
        run = Run.model_validate_json(bytes(body))
    except ValidationError as exc:
        raise HTTPException(status_code=422, detail=exc.errors(include_url=False, include_context=False, include_input=False))

    with engine().begin() as conn:
        conn.execute(insert(runs_table).values(
            received_at=datetime.now(timezone.utc),
            player=run.player,
            build=run.build,
            level=run.level,
            outcome=run.outcome,
            seconds=run.seconds,
            restarts=run.restarts,
            deaths=json.dumps([d.model_dump() for d in run.deaths]),
        ))
    return {"status": "saved"}


@router.get("/runs")
def get_runs(after: int = 0, authorization: str = Header(default="")) -> dict:
    """Download the runs (for me only): `Authorization: Bearer <RUNS_TOKEN>`. Pages of PAGE_SIZE runs;
    pass the last id as `after` to get the next page."""
    token = os.getenv("RUNS_TOKEN", "")
    if not token:
        raise HTTPException(status_code=503, detail="Downloads aren't set up.")
    if not secrets.compare_digest(authorization.encode(), f"Bearer {token}".encode()):
        raise HTTPException(status_code=401, detail="Wrong or missing token.")

    query = select(runs_table).where(runs_table.c.id > after).order_by(runs_table.c.id).limit(PAGE_SIZE)
    with engine().connect() as conn:
        rows = conn.execute(query).mappings().all()
    runs = [{**row, "received_at": row["received_at"].isoformat(), "deaths": json.loads(row["deaths"])} for row in rows]
    return {"runs": runs, "next_after": runs[-1]["id"] if len(runs) == PAGE_SIZE else None}
