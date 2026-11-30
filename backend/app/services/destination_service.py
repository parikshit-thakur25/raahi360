"""Business logic service for destination queries and filters."""

from sqlalchemy import distinct, func, select, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.destination import Destination
from app.utils.cache import memory_cache


class DestinationService:
    """Service providing query execution, state grouping, and tagging for destinations."""

    @staticmethod
    async def get_destinations(
        db: AsyncSession,
        state: str | None = None,
        tags: list[str] | None = None,
        search: str | None = None,
        limit: int = 50,
        offset: int = 0,
    ) -> tuple[list[Destination], int]:
        """Fetch destinations with filtering and pagination."""
        query = select(Destination).where(Destination.is_active.is_(True))

        if state:
            query = query.where(func.lower(Destination.state) == state.lower())

        if search:
            search_term = f"%{search.lower()}%"
            query = query.where(
                or_(
                    func.lower(Destination.name).like(search_term),
                    func.lower(Destination.state).like(search_term),
                    func.lower(Destination.region).like(search_term),
                    func.lower(Destination.description).like(search_term),
                    func.lower(Destination.short_description).like(search_term),
                )
            )

        # Execute total count
        count_stmt = select(func.count()).select_from(query.subquery())
        count_result = await db.execute(count_stmt)
        total = count_result.scalar_one()

        # Add ordering and pagination
        query = query.order_by(Destination.name.asc()).limit(limit).offset(offset)
        result = await db.execute(query)
        destinations = list(result.scalars().all())

        # If tag filters are supplied, filter in Python (ensures cross-DB SQLite/Postgres compatibility for JSON)
        if tags and len(tags) > 0:
            normalized_tags = [t.lower().strip() for t in tags if t.strip()]
            filtered = []
            for dest in destinations:
                if dest.tags and isinstance(dest.tags, list):
                    dest_tags = [str(t).lower() for t in dest.tags]
                    if any(req in dest_tags for req in normalized_tags):
                        filtered.append(dest)
            return filtered, len(filtered)

        return destinations, total

    @staticmethod
    async def get_destination_by_slug(db: AsyncSession, slug: str) -> Destination | None:
        """Fetch destination by its URL-friendly slug."""
        stmt = select(Destination).where(Destination.slug == slug.lower())
        result = await db.execute(stmt)
        return result.scalar_one_or_none()

    @staticmethod
    async def get_states(db: AsyncSession) -> list[str]:
        """Get distinct active destination states."""
        cached = memory_cache.get("distinct_states")
        if cached:
            return cached

        stmt = (
            select(Destination.state)
            .distinct()
            .where(Destination.is_active.is_(True))
            .order_by(Destination.state.asc())
        )
        result = await db.execute(stmt)
        states = [row[0] for row in result.all() if row[0]]
        memory_cache.set("distinct_states", states, ttl=3600)
        return states

    @staticmethod
    async def get_all_tags(db: AsyncSession) -> list[str]:
        """Collect all unique tags across all destinations."""
        cached = memory_cache.get("distinct_tags")
        if cached:
            return cached

        stmt = select(Destination.tags).where(Destination.is_active.is_(True))
        result = await db.execute(stmt)
        all_tags = set()
        for row in result.all():
            tags_list = row[0]
            if tags_list and isinstance(tags_list, list):
                for t in tags_list:
                    all_tags.add(str(t).strip())

        sorted_tags = sorted(list(all_tags))
        memory_cache.set("distinct_tags", sorted_tags, ttl=3600)
        return sorted_tags
