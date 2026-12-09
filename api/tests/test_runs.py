import json

import pytest
from fastapi.testclient import TestClient

from app import main, runs

client = TestClient(main.app)
TOKEN = "test-token-123"
GOOD = {
    "player": "0123456789abcdef0123456789abcdef",
    "build": "0.3.0",
    "level": 2,
    "outcome": "complete",
    "seconds": 21.5,
    "restarts": 1,
    "deaths": [{"x": 3.2, "y": -2.1, "t": 7.5, "cause": "spikes"}],
}


@pytest.fixture(autouse=True)
def fresh(monkeypatch):
    runs.use_engine(runs.memory_engine())
    runs._hits.clear()
    runs._global.clear()
    monkeypatch.setenv("RUNS_TOKEN", TOKEN)


def post(run: dict, content_type: str = "text/plain"):
    """Like the game: the JSON is sent as text/plain, so browsers skip the CORS preflight."""
    return client.post("/runs", content=json.dumps(run), headers={"Content-Type": content_type})


def download(after: int = 0, token: str = TOKEN):
    return client.get("/runs", params={"after": after}, headers={"Authorization": f"Bearer {token}"})


def test_valid_run_is_saved_and_downloaded():
    assert post(GOOD).status_code == 201
    r = download()
    assert r.status_code == 200
    [saved] = r.json()["runs"]
    assert {k: saved[k] for k in GOOD} == GOOD
    assert saved["id"] == 1 and "received_at" in saved
    assert r.json()["next_after"] is None


def test_json_content_type_works_too():
    assert post(GOOD, "application/json").status_code == 201


def test_nothing_personal_is_stored():
    post(GOOD)
    [saved] = download().json()["runs"]
    assert set(saved) == {"id", "received_at", *GOOD}  # no IP address, no user agent


@pytest.mark.parametrize(
    "change",
    [
        {"player": "not-a-random-id"},
        {"player": "0123456789ABCDEF0123456789ABCDEF"},  # the game sends lowercase hex
        {"level": 0},
        {"level": 51},
        {"outcome": "won"},
        {"seconds": -1},
        {"restarts": -1},
        {"build": "<script>"},
        {"deaths": [{"x": 0, "y": 0, "t": 0, "cause": "Spikes!"}]},
        {"deaths": [{"x": 5000, "y": 0, "t": 0, "cause": "fell"}]},
    ],
)
def test_invalid_runs_are_rejected(change):
    assert post({**GOOD, **change}).status_code == 422
    assert download().json()["runs"] == []


def test_missing_field_and_bad_json_are_rejected():
    run = dict(GOOD)
    del run["level"]
    assert post(run).status_code == 422
    assert client.post("/runs", content="{not json", headers={"Content-Type": "text/plain"}).status_code == 422


def test_too_many_deaths_or_too_large_body_is_rejected():
    many = [{"x": 0, "y": 0, "t": 0, "cause": "fell"}] * 501
    assert post({**GOOD, "deaths": many}).status_code in (413, 422)
    padded = client.post("/runs", content="x" * (runs.MAX_BODY + 1), headers={"Content-Type": "text/plain"})
    assert padded.status_code == 413


def test_rate_limit_per_visitor():
    for _ in range(runs.RATE_LIMIT):
        assert post(GOOD).status_code == 201
    assert post(GOOD).status_code == 429


def test_rate_limit_is_per_network():
    for _ in range(runs.RATE_LIMIT):
        runs.allow("10.0.0.0/24", now=0.0)
    assert runs.allow("10.0.0.0/24", now=1.0) is False
    assert runs.allow("10.0.1.0/24", now=1.0) is True
    assert runs.allow("10.0.0.0/24", now=runs.RATE_WINDOW + 1.0) is True  # window passed


def test_global_limit():
    for i in range(runs.GLOBAL_LIMIT):
        assert runs.allow(f"visitor-{i}", now=0.0)
    assert runs.allow("someone-new", now=1.0) is False


def test_download_needs_the_token():
    post(GOOD)
    assert download(token="wrong").status_code == 401
    assert client.get("/runs").status_code == 401


def test_download_is_off_without_a_token(monkeypatch):
    monkeypatch.delenv("RUNS_TOKEN")
    assert download().status_code == 503


def test_download_pages(monkeypatch):
    monkeypatch.setattr(runs, "PAGE_SIZE", 2)
    for level in (1, 2, 3):
        post({**GOOD, "level": level})
    first = download().json()
    assert [r["level"] for r in first["runs"]] == [1, 2]
    second = download(after=first["next_after"]).json()
    assert [r["level"] for r in second["runs"]] == [3] and second["next_after"] is None


def test_runs_from_itch_io_are_saved_without_cors_permission():
    """The game never reads the reply, so the itch.io origin gets no CORS header, and the run still counts."""
    r = client.post("/runs", content=json.dumps(GOOD),
                    headers={"Content-Type": "text/plain", "Origin": "https://html-classic.itch.zone"})
    assert r.status_code == 201
    assert "access-control-allow-origin" not in r.headers
    assert len(download().json()["runs"]) == 1


def test_contact_form_cors_stays_limited_to_the_site():
    r = client.options("/contact", headers={"Origin": "https://html-classic.itch.zone",
                                            "Access-Control-Request-Method": "POST"})
    assert "access-control-allow-origin" not in r.headers


def test_rate_limit_is_checked_before_reading_the_body():
    for _ in range(runs.RATE_LIMIT):
        runs.allow("testclient", now=None)
    padded = client.post("/runs", content="x" * (runs.MAX_BODY + 1), headers={"Content-Type": "text/plain"})
    assert padded.status_code == 429


@pytest.mark.parametrize(
    ("given", "expected"),
    [
        ("", "sqlite:///runs.db"),
        ("postgresql://u:p@host/db?sslmode=require", "postgresql+psycopg://u:p@host/db?sslmode=require"),
        ("postgres://u:p@host/db", "postgresql+psycopg://u:p@host/db"),
    ],
)
def test_database_url(monkeypatch, given, expected):
    monkeypatch.setenv("DATABASE_URL", given)
    assert runs.database_url() == expected


def test_health_reports_storage():
    assert client.get("/health").json()["runs"] in ("postgres", "sqlite (temporary)")
