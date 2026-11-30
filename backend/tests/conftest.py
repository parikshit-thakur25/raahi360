"""Pytest test configuration and fixtures."""

import pytest
import pytest_asyncio
from collections.abc import AsyncGenerator
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.api.deps import get_db
from app.database import Base
from app.main import app
from app.models.destination import Destination

TEST_DB_URL = "sqlite+aiosqlite:///:memory:"


@pytest_asyncio.fixture
async def test_engine():
    """Create in-memory SQLite engine for isolated test run."""
    engine = create_async_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield engine
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()


@pytest_asyncio.fixture
async def test_session(test_engine) -> AsyncGenerator[AsyncSession, None]:
    """Create isolated AsyncSession."""
    async_session = async_sessionmaker(test_engine, expire_on_commit=False)
    async with async_session() as session:
        # Seed 3 test destinations
        dest1 = Destination(
            id="test-1",
            name="Mussoorie",
            slug="mussoorie",
            state="Uttarakhand",
            region="Garhwal",
            latitude=30.4598,
            longitude=78.0644,
            elevation_meters=2005,
            description="Queen of Hills",
            short_description="Classic hill station",
            tags=["hill_station", "family", "summer"],
            photos=["https://example.com/photo1.jpg"],
            is_active=True,
        )
        dest2 = Destination(
            id="test-2",
            name="Manali",
            slug="manali",
            state="Himachal Pradesh",
            region="Kullu Valley",
            latitude=32.2432,
            longitude=77.1892,
            elevation_meters=2050,
            description="Adventure resort town",
            short_description="Adventure capital of Kullu",
            tags=["hill_station", "adventure", "snow"],
            photos=["https://example.com/photo2.jpg"],
            is_active=True,
        )
        dest3 = Destination(
            id="test-3",
            name="Gulmarg",
            slug="gulmarg",
            state="Jammu & Kashmir",
            region="Baramulla",
            latitude=34.0484,
            longitude=74.3805,
            elevation_meters=2650,
            description="Premier ski destination",
            short_description="Ski resort with Gondola",
            tags=["adventure", "winter", "snow", "skiing"],
            photos=["https://example.com/photo3.jpg"],
            is_active=True,
        )
        session.add_all([dest1, dest2, dest3])
        await session.commit()
        yield session


@pytest_asyncio.fixture
async def client(test_session: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    """Create test client with overridden database dependency."""
    async def override_get_db():
        yield test_session

    app.dependency_overrides[get_db] = override_get_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()
