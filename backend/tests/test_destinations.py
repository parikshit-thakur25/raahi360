"""Unit and integration tests for Destinations API endpoints."""

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_health_check(client: AsyncClient):
    """Test health check route."""
    response = await client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["app"] == "Raahi360"


@pytest.mark.asyncio
async def test_list_destinations(client: AsyncClient):
    """Test retrieving destinations list."""
    response = await client.get("/api/v1/destinations/")
    assert response.status_code == 200
    data = response.json()
    assert "destinations" in data
    assert data["count"] == 3
    names = [d["name"] for d in data["destinations"]]
    assert "Mussoorie" in names
    assert "Manali" in names
    assert "Gulmarg" in names


@pytest.mark.asyncio
async def test_get_destination_by_slug(client: AsyncClient):
    """Test retrieving destination by slug."""
    response = await client.get("/api/v1/destinations/manali")
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Manali"
    assert data["state"] == "Himachal Pradesh"
    assert data["elevation_meters"] == 2050


@pytest.mark.asyncio
async def test_get_destination_by_slug_not_found(client: AsyncClient):
    """Test retrieving non-existent slug returns 404."""
    response = await client.get("/api/v1/destinations/non-existent-place")
    assert response.status_code == 404
    assert "not found" in response.json()["detail"].lower()


@pytest.mark.asyncio
async def test_filter_destinations_by_state(client: AsyncClient):
    """Test filtering destinations by state."""
    response = await client.get("/api/v1/destinations/?state=Uttarakhand")
    assert response.status_code == 200
    data = response.json()
    assert data["count"] == 1
    assert data["destinations"][0]["name"] == "Mussoorie"


@pytest.mark.asyncio
async def test_search_destinations(client: AsyncClient):
    """Test searching destinations by keyword."""
    response = await client.get("/api/v1/destinations/?search=Gondola")
    assert response.status_code == 200
    data = response.json()
    assert data["count"] == 1
    assert data["destinations"][0]["name"] == "Gulmarg"


@pytest.mark.asyncio
async def test_get_states(client: AsyncClient):
    """Test distinct states endpoint."""
    response = await client.get("/api/v1/destinations/states")
    assert response.status_code == 200
    states = response.json()
    assert "Uttarakhand" in states
    assert "Himachal Pradesh" in states
    assert "Jammu & Kashmir" in states


@pytest.mark.asyncio
async def test_get_tags(client: AsyncClient):
    """Test distinct tags endpoint."""
    response = await client.get("/api/v1/destinations/tags")
    assert response.status_code == 200
    tags = response.json()
    assert "hill_station" in tags
    assert "adventure" in tags
    assert "skiing" in tags
