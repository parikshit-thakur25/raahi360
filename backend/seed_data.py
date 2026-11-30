"""Comprehensive Pan-India destination seed script for Raahi360.

Includes verified tourist destinations across all regions of India:
- Northern Himalayas: Uttarakhand, Himachal Pradesh, Jammu & Kashmir, Ladakh
- Western India: Rajasthan, Goa, Maharashtra
- Southern India: Kerala, Tamil Nadu, Karnataka
- Eastern & North-Eastern India: West Bengal, Sikkim, Meghalaya
- Central & North Plains: Uttar Pradesh, Punjab
- Islands: Andaman & Nicobar Islands
"""

import asyncio
import uuid
from sqlalchemy import select
from app.database import async_session, engine, Base
from app.models.destination import Destination

DESTINATIONS_DATA = [
    # ==========================================
    # 1. UTTARAKHAND
    # ==========================================
    {
        "name": "Mussoorie",
        "slug": "mussoorie",
        "state": "Uttarakhand",
        "region": "Garhwal Himalayas",
        "latitude": 30.4598,
        "longitude": 78.0644,
        "elevation_meters": 2005,
        "description": "Known as the Queen of the Hills, Mussoorie perches on a horseshoe ridge overlooking the scenic Doon Valley and snow-dusted Himalayan peaks. Iconic attractions include Mall Road, Gun Hill, Camel's Back Road, and colonial Landour.",
        "short_description": "Colonial hill station perched on a ridge with panoramic Doon Valley vistas.",
        "photos": [
            "https://images.unsplash.com/photo-1660791601877-684c9508d3f9?w=1200&q=80",
            "https://images.unsplash.com/photo-1651307092029-5a48009b2df4?w=1200&q=80"
        ],
        "tags": ["hill_station", "family", "summer", "scenic"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "June", "September", "October"],
            "peak_season": ["May", "June", "December"],
            "avoid_months": ["July", "August"],
            "summer": "Pleasant days (15°C to 25°C), ideal for sightseeing",
            "monsoon": "Heavy rainfall, mist, occasional landslides",
            "winter": "Cold (1°C to 10°C), winter-line sunsets, light snowfall"
        }
    },
    {
        "name": "Nainital",
        "slug": "nainital",
        "state": "Uttarakhand",
        "region": "Kumaon Himalayas",
        "latitude": 29.3919,
        "longitude": 79.4542,
        "elevation_meters": 1938,
        "description": "A picturesque lake district in Kumaon centered around the emerald eye-shaped Naini Lake and encircled by seven wooded peaks including Naina Peak. Boating, Mall Road, and Naina Devi Temple are central highlights.",
        "short_description": "Emerald lake town ringed by seven wooded hills in Kumaon.",
        "photos": [
            "https://images.unsplash.com/photo-1732632216997-9f494143c08f?w=1200&q=80",
            "https://images.unsplash.com/photo-1664908561329-cb86f1d63b1b?w=1200&q=80"
        ],
        "tags": ["hill_station", "family", "lake", "summer", "scenic"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "June", "October", "November"],
            "peak_season": ["May", "June"],
            "avoid_months": ["July", "August"],
            "summer": "Pleasant and cool (14°C to 24°C)",
            "monsoon": "Rain, dense fog over lake, road cautions",
            "winter": "Crisp and cold (0°C to 12°C), occasional snowfall"
        }
    },
    {
        "name": "Auli",
        "slug": "auli",
        "state": "Uttarakhand",
        "region": "Garhwal Himalayas",
        "latitude": 30.5286,
        "longitude": 79.5694,
        "elevation_meters": 2800,
        "description": "India's premier high-altitude ski resort surrounded by towering Himalayan giants including Nanda Devi, Kamet, and Mana Parvat. Features world-class snow slopes and Asia's longest ropeway cable car.",
        "short_description": "India's premier ski resort with 360-degree views of Nanda Devi peak.",
        "photos": [
            "https://images.unsplash.com/photo-1620293967466-36d1a62e353d?w=1200&q=80",
            "https://images.unsplash.com/photo-1705908059970-c4ff5b356315?w=1200&q=80"
        ],
        "tags": ["snow", "adventure", "winter", "scenic", "hill_station"],
        "seasonal_info": {
            "best_months": ["December", "January", "February", "March", "April"],
            "peak_season": ["January", "February"],
            "avoid_months": ["July", "August"],
            "summer": "Lush green alpine meadows (12°C to 20°C)",
            "monsoon": "Heavy rainfall, risky mountain highways",
            "winter": "Heavy snowfall (-4°C to 7°C), prime skiing season"
        }
    },
    {
        "name": "Rishikesh",
        "slug": "rishikesh",
        "state": "Uttarakhand",
        "region": "Garhwal Foothills",
        "latitude": 30.0869,
        "longitude": 78.2676,
        "elevation_meters": 372,
        "description": "The Yoga Capital of the World where the emerald Ganga emerges from Himalayan gorges. Famous for white-water river rafting, Parmarth Niketan Ganga Aarti, Lakshman Jhula, and meditation ashrams.",
        "short_description": "World yoga capital where the Ganga river emerges into the Himalayan foothills.",
        "photos": [
            "https://images.unsplash.com/photo-1678788166239-b28733f56956?w=1200&q=80",
            "https://images.unsplash.com/photo-1775667591888-b74d482b77fe?w=1200&q=80"
        ],
        "tags": ["spiritual", "adventure", "river", "family", "clear_skies"],
        "seasonal_info": {
            "best_months": ["September", "October", "November", "February", "March", "April"],
            "peak_season": ["October", "March"],
            "avoid_months": ["July", "August"],
            "summer": "Warm (20°C to 35°C), good for rafting",
            "monsoon": "Rafting closed, river levels high, humid",
            "winter": "Pleasant days, crisp nights (8°C to 22°C)"
        }
    },
    {
        "name": "Kedarnath",
        "slug": "kedarnath",
        "state": "Uttarakhand",
        "region": "Garhwal High Himalayas",
        "latitude": 30.7346,
        "longitude": 79.0669,
        "elevation_meters": 3583,
        "description": "One of Hinduism's holiest pilgrimage shrines, set in a glacial amphitheater near the Mandakini River source against the towering snow-capped Kedarnath Peak. Open seasonally from May to November.",
        "short_description": "Sacred high-altitude Himalayan shrine nestled beneath towering glaciated peaks.",
        "photos": [
            "https://images.unsplash.com/photo-1612438214708-f428a707dd4e?w=1200&q=80",
            "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1200&q=80"
        ],
        "tags": ["spiritual", "trekking", "snow", "adventure"],
        "seasonal_info": {
            "best_months": ["May", "June", "September", "October"],
            "peak_season": ["May", "June"],
            "avoid_months": ["July", "August", "December", "January", "February"],
            "summer": "Cold mornings, pleasant midday (5°C to 15°C)",
            "monsoon": "Intense rain, landslide risks on trek route",
            "winter": "Sub-zero, temple closed under deep snow (-10°C to 0°C)"
        }
    },
    {
        "name": "Badrinath",
        "slug": "badrinath",
        "state": "Uttarakhand",
        "region": "Garhwal High Himalayas",
        "latitude": 30.7433,
        "longitude": 79.4938,
        "elevation_meters": 3300,
        "description": "A revered Char Dham holy town dedicated to Lord Vishnu, situated along the rushing Alaknanda River between Nar and Narayana mountain ranges, directly beneath the majestic pyramid of Neelkanth peak.",
        "short_description": "Sacred Char Dham shrine on the Alaknanda river beneath Neelkanth peak.",
        "photos": [
            "https://images.unsplash.com/photo-1609137144820-761d4924c53c?w=1200&q=80",
            "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1200&q=80"
        ],
        "tags": ["spiritual", "scenic", "snow"],
        "seasonal_info": {
            "best_months": ["May", "June", "September", "October"],
            "peak_season": ["May", "June"],
            "avoid_months": ["July", "August", "December", "January", "February"],
            "summer": "Cool and crisp (7°C to 18°C)",
            "monsoon": "Heavy rainfall, mountain road closures possible",
            "winter": "Covered in snow, shrine closed for winter"
        }
    },
    {
        "name": "Chopta",
        "slug": "chopta",
        "state": "Uttarakhand",
        "region": "Garhwal Himalayas",
        "latitude": 30.4879,
        "longitude": 79.1764,
        "elevation_meters": 2680,
        "description": "Affectionately called the Mini Switzerland of India, Chopta is an unspoilt alpine meadow surrounded by dense deodar and rhododendron forests, serving as the base for the Tungnath temple and Chandrashila peak trek.",
        "short_description": "Pristine alpine meadow and base for the Tungnath-Chandrashila summit trek.",
        "photos": [
            "https://images.unsplash.com/photo-1597167231350-d057a45dc868?w=1200&q=80",
            "https://images.unsplash.com/photo-1712388430474-ace0c16051e2?w=1200&q=80"
        ],
        "tags": ["trekking", "adventure", "snow", "scenic"],
        "seasonal_info": {
            "best_months": ["April", "May", "June", "October", "November", "December"],
            "peak_season": ["May", "December"],
            "avoid_months": ["July", "August"],
            "summer": "Lush green bugyals, rhododendron blooms (10°C to 20°C)",
            "monsoon": "Lush mist and heavy showers",
            "winter": "Thick snow cover (-5°C to 8°C), winter wonderland"
        }
    },
    {
        "name": "Jim Corbett",
        "slug": "jim-corbett",
        "state": "Uttarakhand",
        "region": "Kumaon Terai",
        "latitude": 29.5300,
        "longitude": 78.7747,
        "elevation_meters": 385,
        "description": "India's oldest national park and premier Project Tiger sanctuary, spanning dense sal forests, riverine grasslands, and the Ramganga River. Home to the Royal Bengal tiger, Asiatic elephants, and 600 bird species.",
        "short_description": "India's premier tiger reserve with raw sal jungle and riverine safaris.",
        "photos": [
            "https://images.unsplash.com/photo-1573663209453-93f1875e5a7b?w=1200&q=80",
            "https://images.unsplash.com/photo-1771922365996-c8e17b8eae1c?w=1200&q=80"
        ],
        "tags": ["wildlife", "safari", "family", "adventure"],
        "seasonal_info": {
            "best_months": ["November", "December", "January", "February", "March", "April", "May"],
            "peak_season": ["December", "March"],
            "avoid_months": ["July", "August", "September"],
            "summer": "Warm (25°C to 40°C), prime tiger sightings at waterholes",
            "monsoon": "Park core zones closed for breeding season",
            "winter": "Crisp morning safaris, excellent birding (5°C to 22°C)"
        }
    },
    {
        "name": "Dehradun",
        "slug": "dehradun",
        "state": "Uttarakhand",
        "region": "Doon Valley",
        "latitude": 30.3165,
        "longitude": 78.0322,
        "elevation_meters": 640,
        "description": "The capital of Uttarakhand nestled in the wide Doon Valley between the Ganga and Yamuna rivers. Renowned for colonial architecture, Forest Research Institute (FRI), Robber's Cave, and gateway access to the hills.",
        "short_description": "Valley capital featuring colonial academies, caves, and scenic hill gateways.",
        "photos": [
            "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=1200&q=80",
            "https://images.unsplash.com/photo-1660791601877-684c9508d3f9?w=1200&q=80"
        ],
        "tags": ["valley", "family", "culture", "clear_skies"],
        "seasonal_info": {
            "best_months": ["October", "November", "December", "January", "February", "March", "April"],
            "peak_season": ["December", "April"],
            "avoid_months": ["July", "August"],
            "summer": "Warm (20°C to 34°C)",
            "monsoon": "Substantial rainfall and lush greenery",
            "winter": "Mild and pleasant days (6°C to 20°C)"
        }
    },
    {
        "name": "Lansdowne",
        "slug": "lansdowne",
        "state": "Uttarakhand",
        "region": "Garhwal Hills",
        "latitude": 29.8377,
        "longitude": 78.6871,
        "elevation_meters": 1706,
        "description": "A tranquil, unspoiled cantonment hill station established during the British Raj and headquarters of the Garhwal Rifles. Surrounded by thick blue pine and oak forests, offering unhurried nature walks and Bhulla Lake.",
        "short_description": "Pristine pine-clad cantonment hill station for serene escapes.",
        "photos": [
            "https://images.unsplash.com/photo-1651307092029-5a48009b2df4?w=1200&q=80",
            "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=1200&q=80"
        ],
        "tags": ["hill_station", "peaceful", "family", "scenic"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "September", "October", "November"],
            "peak_season": ["May", "October"],
            "avoid_months": ["July", "August"],
            "summer": "Cool breeze (15°C to 25°C)",
            "monsoon": "Misty, romantic pine fragrance",
            "winter": "Crisp mountain chill, rare snowfall (2°C to 14°C)"
        }
    },

    # ==========================================
    # 2. HIMACHAL PRADESH
    # ==========================================
    {
        "name": "Manali",
        "slug": "manali",
        "state": "Himachal Pradesh",
        "region": "Kullu Valley",
        "latitude": 32.2432,
        "longitude": 77.1892,
        "elevation_meters": 2050,
        "description": "A world-famous Himalayan resort nestled on the Beas River, flanked by snow-capped Pir Panjal peaks. Famed for Solang Valley adventure sports, Rohtang Pass, Old Manali bohemian culture, and Atal Tunnel access.",
        "short_description": "High-altitude adventure capital framed by towering snow-covered Pir Panjal peaks.",
        "photos": [
            "https://images.unsplash.com/photo-1597167231350-d057a45dc868?w=1200&q=80",
            "https://images.unsplash.com/photo-1712388430474-ace0c16051e2?w=1200&q=80"
        ],
        "tags": ["snow", "adventure", "hill_station", "family", "winter"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "June", "October", "November", "December", "January"],
            "peak_season": ["May", "June", "December", "January"],
            "avoid_months": ["July", "August"],
            "summer": "Crisp pleasant weather (10°C to 25°C), great for paragliding",
            "monsoon": "High rainfall, risk of landslides on NH-3",
            "winter": "Substantial snowfall (-2°C to 8°C), winter sports active"
        }
    },
    {
        "name": "Shimla",
        "slug": "shimla",
        "state": "Himachal Pradesh",
        "region": "Shimla Hills",
        "latitude": 31.1048,
        "longitude": 77.1734,
        "elevation_meters": 2276,
        "description": "The historic summer capital of British India, perched on seven scenic ridges. Renowned for the pedestrian-only Mall Road, neo-Gothic Christ Church on The Ridge, Viceregal Lodge, and the UNESCO Kalka-Shimla toy train.",
        "short_description": "Historic colonial summer capital with ridge promenades and toy train heritage.",
        "photos": [
            "https://images.unsplash.com/photo-1648830802584-ec070946e591?w=1200&q=80",
            "https://images.unsplash.com/photo-1597074866923-dc0589150358?w=1200&q=80"
        ],
        "tags": ["hill_station", "heritage", "family", "summer", "winter"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "June", "September", "October", "November"],
            "peak_season": ["May", "June", "December"],
            "avoid_months": ["July", "August"],
            "summer": "Pleasant and cool (15°C to 26°C)",
            "monsoon": "Mist, fog, and regular monsoon showers",
            "winter": "Cold (0°C to 10°C), winter carnival, seasonal snowfall"
        }
    },
    {
        "name": "Spiti Valley",
        "slug": "spiti-valley",
        "state": "Himachal Pradesh",
        "region": "Trans-Himalaya",
        "latitude": 32.2461,
        "longitude": 78.0349,
        "elevation_meters": 3800,
        "description": "A dramatic high-altitude cold desert valley wedged between Tibet and India. Famous for the 1000-year-old Key Monastery perched atop a cone hill, high motorable villages like Kibber and Komic, and crystal clear starry night skies.",
        "short_description": "High-altitude Tibetan cold desert famed for Key Monastery and starlit skies.",
        "photos": [
            "https://images.unsplash.com/photo-1653844573020-71f77a0ccb8c?w=1200&q=80",
            "https://images.unsplash.com/photo-1579531403068-8d6fd2b3f45d?w=1200&q=80"
        ],
        "tags": ["adventure", "snow", "scenic", "trekking"],
        "seasonal_info": {
            "best_months": ["June", "July", "August", "September", "October"],
            "peak_season": ["July", "August"],
            "avoid_months": ["November", "December", "January", "February", "March"],
            "summer": "Sunny, crisp, barren majesty (8°C to 20°C)",
            "monsoon": "Rain-shadow area with minimal rain, but approach roads face landslides",
            "winter": "Severe cold (-20°C to -5°C), frozen rivers and winter whiteouts"
        }
    },
    {
        "name": "Kasol",
        "slug": "kasol",
        "state": "Himachal Pradesh",
        "region": "Parvati Valley",
        "latitude": 32.0100,
        "longitude": 77.3150,
        "elevation_meters": 1580,
        "description": "A scenic hamlet on the banks of the rushing Parvati River surrounded by dense coniferous pine forests. Known for its backpacker culture, Israeli cafes, and treks to Kheerganga, Tosh, and ancient Malana.",
        "short_description": "Backpacker haven by the turquoise Parvati River flanked by pine forests.",
        "photos": [
            "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=1200&q=80",
            "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80"
        ],
        "tags": ["trekking", "adventure", "river", "scenic"],
        "seasonal_info": {
            "best_months": ["April", "May", "June", "September", "October", "November"],
            "peak_season": ["May", "June"],
            "avoid_months": ["July", "August"],
            "summer": "Pleasant and breezy (13°C to 24°C)",
            "monsoon": "Parvati river swells; landslide hazards",
            "winter": "Cold and quiet (2°C to 12°C)"
        }
    },
    {
        "name": "Dharamshala",
        "slug": "dharamshala",
        "state": "Himachal Pradesh",
        "region": "Kangra Valley",
        "latitude": 32.2190,
        "longitude": 76.3234,
        "elevation_meters": 1457,
        "description": "Set against the dramatic wall of the snow-clad Dhauladhar range in Kangra Valley. Renowned for the picturesque HPCA International Cricket Stadium, lush tea gardens, and rich Tibetan cultural heritage.",
        "short_description": "Scenic hill retreat beneath the Dhauladhar wall with world-famous cricket stadium.",
        "photos": [
            "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1200&q=80",
            "https://images.unsplash.com/photo-1597074866923-dc0589150358?w=1200&q=80"
        ],
        "tags": ["hill_station", "culture", "scenic", "family"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "June", "September", "October", "November"],
            "peak_season": ["April", "May"],
            "avoid_months": ["July", "August"],
            "summer": "Pleasant days (18°C to 28°C)",
            "monsoon": "Second highest rainfall in India after Mawsynram",
            "winter": "Crisp mountain air (3°C to 15°C)"
        }
    },
    {
        "name": "McLeod Ganj",
        "slug": "mcleod-ganj",
        "state": "Himachal Pradesh",
        "region": "Kangra Valley",
        "latitude": 32.2426,
        "longitude": 76.3213,
        "elevation_meters": 2082,
        "description": "Known as Little Lhasa, McLeod Ganj is the seat of the Dalai Lama and the Tibetan Government-in-Exile. Famous for the Tsuglagkhang Temple Complex, Tibetan momos, and the starting trail for the popular Triund trek.",
        "short_description": "Vibrant Tibetan cultural hub and residence of His Holiness the Dalai Lama.",
        "photos": [
            "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1200&q=80",
            "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=1200&q=80"
        ],
        "tags": ["culture", "spiritual", "trekking", "hill_station"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "June", "October", "November"],
            "peak_season": ["May", "October"],
            "avoid_months": ["July", "August"],
            "summer": "Pleasant daytime (14°C to 24°C)",
            "monsoon": "Intense rain, mist, misty monastic courtyards",
            "winter": "Cold (1°C to 11°C), occasional snowfall"
        }
    },
    {
        "name": "Dalhousie",
        "slug": "dalhousie",
        "state": "Himachal Pradesh",
        "region": "Chamba Hills",
        "latitude": 32.5387,
        "longitude": 75.9710,
        "elevation_meters": 1970,
        "description": "A tranquil hill station spread across five forested hills featuring Scottish and Victorian colonial churches, oak and pine avenues, and proximity to the saucer-shaped meadow of Khajjiar with its cedar-ringed lake.",
        "short_description": "Colonial hill town with Scottish churches and proximity to Khajjiar meadow.",
        "photos": [
            "https://images.unsplash.com/photo-1597074866923-dc0589150358?w=1200&q=80",
            "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=1200&q=80"
        ],
        "tags": ["hill_station", "family", "scenic", "summer"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "June", "October", "November"],
            "peak_season": ["May", "June"],
            "avoid_months": ["July", "August"],
            "summer": "Cool and comfortable (15°C to 25°C)",
            "monsoon": "Mists and rain showers across the pines",
            "winter": "Quiet and snow-covered (0°C to 10°C)"
        }
    },
    {
        "name": "Bir Billing",
        "slug": "bir-billing",
        "state": "Himachal Pradesh",
        "region": "Kangra Hills",
        "latitude": 32.0427,
        "longitude": 76.7196,
        "elevation_meters": 2400,
        "description": "The Paragliding Capital of India and host of the Paragliding World Cup. Billing serves as the takeoff cliff at 2,400m, while Bir is the tranquil Tibetan settlement landing zone dotted with monasteries and cafes.",
        "short_description": "World-renowned paragliding destination offering tandem flights over Kangra valley.",
        "photos": [
            "https://images.unsplash.com/photo-1712388430474-ace0c16051e2?w=1200&q=80",
            "https://images.unsplash.com/photo-1597167231350-d057a45dc868?w=1200&q=80"
        ],
        "tags": ["adventure", "paragliding", "scenic", "culture"],
        "seasonal_info": {
            "best_months": ["October", "November", "March", "April", "May"],
            "peak_season": ["October", "November"],
            "avoid_months": ["July", "August"],
            "summer": "Good thermals for flying (14°C to 26°C)",
            "monsoon": "Paragliding suspended due to heavy rain",
            "winter": "Clear skies and brisk mountain winds (2°C to 14°C)"
        }
    },

    # ==========================================
    # 3. JAMMU & KASHMIR & LADAKH
    # ==========================================
    {
        "name": "Vaishno Devi",
        "slug": "vaishno-devi",
        "state": "Jammu & Kashmir",
        "region": "Trikuta Hills, Jammu",
        "latitude": 33.0308,
        "longitude": 74.9490,
        "elevation_meters": 1585,
        "description": "One of the most revered and spiritually celebrated pilgrimage shrines in India, located at the sacred Trikuta Mountains in Katra, Jammu & Kashmir. Millions of devotees undertake the holy 13 km yatra trek from Katra basecamp to the illuminated Bhawan to seek the divine blessings of Mata Vaishno Devi.",
        "short_description": "Revered holy shrine situated atop the sacred Trikuta Mountains in Katra, Jammu.",
        "photos": [
            "/images/destinations/vaishno-devi.jpg",
            "https://images.unsplash.com/photo-1597074866923-dc0589150358?w=1200&q=80"
        ],
        "tags": ["pilgrimage", "spiritual", "hills", "heritage", "family"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "September", "October", "November"],
            "peak_season": ["March", "April", "October", "November"],
            "avoid_months": ["July", "August"],
            "summer": "Pleasant mountain weather with clear trekking conditions (18°C to 30°C)",
            "monsoon": "Humid with intermittent mountain rains along the Katra-Bhawan trail",
            "winter": "Cold crisp evenings with occasional snowfall at Bhawan and Bhairon Ghati (2°C to 14°C)"
        }
    },
    {
        "name": "Srinagar",
        "slug": "srinagar",
        "state": "Jammu & Kashmir",
        "region": "Kashmir Valley",
        "latitude": 34.0837,
        "longitude": 74.7973,
        "elevation_meters": 1585,
        "description": "The jewel of Kashmir Valley set around the reflective waters of Dal Lake and Nigeen Lake. Celebrated for ornate wooden houseboats, vibrant Shikara boat rides, floating vegetable markets, and terraced Mughal Gardens.",
        "short_description": "Historic lake paradise of Dal Lake, ornate houseboats, and Mughal gardens.",
        "photos": [
            "https://images.unsplash.com/photo-1566837945700-30057527ade0?w=1200&q=80",
            "https://images.unsplash.com/photo-1597074866923-dc0589150358?w=1200&q=80"
        ],
        "tags": ["lake", "romantic", "family", "scenic", "heritage"],
        "seasonal_info": {
            "best_months": ["April", "May", "June", "September", "October", "November"],
            "peak_season": ["May", "October"],
            "avoid_months": ["January"],
            "summer": "Pleasant and blooming (14°C to 28°C)",
            "monsoon": "Moderate rain, beautiful chinars",
            "winter": "Chillai Kalan deep freeze, Dal Lake edges freeze (-2°C to 7°C)"
        }
    },
    {
        "name": "Gulmarg",
        "slug": "gulmarg",
        "state": "Jammu & Kashmir",
        "region": "Pir Panjal Range",
        "latitude": 34.0484,
        "longitude": 74.3805,
        "elevation_meters": 2650,
        "description": "The Meadow of Flowers transformed into Asia's premier winter wonderland. Features the Gulmarg Gondola (one of the world's highest operating cable cars reaching 3,980m at Apharwat Peak) and world-class powder skiing.",
        "short_description": "Asia's premier winter wonderland and powder ski slopes atop Apharwat Peak.",
        "photos": [
            "https://images.unsplash.com/photo-1620293967466-36d1a62e353d?w=1200&q=80",
            "https://images.unsplash.com/photo-1705908059970-c4ff5b356315?w=1200&q=80"
        ],
        "tags": ["snow", "adventure", "winter", "scenic", "hill_station"],
        "seasonal_info": {
            "best_months": ["December", "January", "February", "March", "April", "May", "June"],
            "peak_season": ["January", "February", "May"],
            "avoid_months": ["July", "August"],
            "summer": "Emerald meadows covered in wildflowers (10°C to 20°C)",
            "monsoon": "Misty mountain breezes and scattered showers",
            "winter": "Heavy powder snowfall (-6°C to 4°C), world ski hub"
        }
    },
    {
        "name": "Pahalgam",
        "slug": "pahalgam",
        "state": "Jammu & Kashmir",
        "region": "Anantnag Hills",
        "latitude": 34.0160,
        "longitude": 75.3150,
        "elevation_meters": 2130,
        "description": "The Valley of Shepherds where the azure Lidder River cascades through pine-forested alpine valleys. Gateway to the pristine Betaab Valley, Aru Valley meadow, Chandanwari, and the sacred Amarnath Cave pilgrimage.",
        "short_description": "Valley of Shepherds with rushing Lidder river and cinematic Betaab valley.",
        "photos": [
            "https://images.unsplash.com/photo-1597167231350-d057a45dc868?w=1200&q=80",
            "https://images.unsplash.com/photo-1566837945700-30057527ade0?w=1200&q=80"
        ],
        "tags": ["river", "scenic", "family", "summer", "trekking"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "June", "September", "October"],
            "peak_season": ["May", "June"],
            "avoid_months": ["January"],
            "summer": "Crisp mountain air (12°C to 22°C)",
            "monsoon": "Green slopes and pleasant Lidder river flows",
            "winter": "Snow-covered pine valleys (-4°C to 6°C)"
        }
    },
    {
        "name": "Sonamarg",
        "slug": "sonamarg",
        "state": "Jammu & Kashmir",
        "region": "Ganderbal Himalayas",
        "latitude": 34.3100,
        "longitude": 75.2900,
        "elevation_meters": 2730,
        "description": "The Meadow of Gold nestled along the Sindh River against a dramatic backdrop of glaciated Himalayan peaks. Famous for the Thajiwas Glacier trek, alpine trout fishing, and gateway to Ladakh via Zojila Pass.",
        "short_description": "Meadow of Gold featuring Thajiwas Glacier and rugged Himalayan panoramas.",
        "photos": [
            "https://images.unsplash.com/photo-1705908059970-c4ff5b356315?w=1200&q=80",
            "https://images.unsplash.com/photo-1620293967466-36d1a62e353d?w=1200&q=80"
        ],
        "tags": ["snow", "scenic", "glacier", "adventure"],
        "seasonal_info": {
            "best_months": ["April", "May", "June", "July", "September", "October"],
            "peak_season": ["May", "June"],
            "avoid_months": ["December", "January", "February"],
            "summer": "Flower-carpeted meadows (10°C to 20°C)",
            "monsoon": "Green mountain valleys, clear glacier views",
            "winter": "Deep snow, winter wonderland access via Z-Morh tunnel"
        }
    },
    {
        "name": "Leh Ladakh",
        "slug": "leh-ladakh",
        "state": "Ladakh",
        "region": "Ladakh High Desert",
        "latitude": 34.1526,
        "longitude": 77.5771,
        "elevation_meters": 3524,
        "description": "The Land of High Passes situated in the rain shadow of the Great Himalayas. Iconic for Pangong Tso's changing azure waters, Nubra Valley's double-humped camel dunes, Thiksey Monastery, and Khardung La pass at 17,582 ft.",
        "short_description": "High-altitude desert wonderland of Pangong lake, Khardung La, and ancient gompas.",
        "photos": [
            "https://images.unsplash.com/photo-1606857090627-27ca46667290?w=1200&q=80",
            "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?w=1200&q=80"
        ],
        "tags": ["adventure", "lake", "culture", "scenic", "roadtrip"],
        "seasonal_info": {
            "best_months": ["May", "June", "July", "August", "September"],
            "peak_season": ["June", "July"],
            "avoid_months": ["November", "December", "January", "February"],
            "summer": "Clear blue skies, warm days, cool nights (10°C to 25°C)",
            "monsoon": "Minimal rain (rain-shadow zone), ideal season",
            "winter": "Extreme sub-zero cold (-15°C to 2°C), Chadar trek active"
        }
    },

    # ==========================================
    # 4. RAJASTHAN
    # ==========================================
    {
        "name": "Jaipur",
        "slug": "jaipur",
        "state": "Rajasthan",
        "region": "Dhundhar",
        "latitude": 26.9124,
        "longitude": 75.7873,
        "elevation_meters": 431,
        "description": "The UNESCO World Heritage Pink City of India. Renowned for the ornate honeycomb windows of Hawa Mahal, majestic hilltop Amber Palace, City Palace royal museum, and the astronomical giant instruments of Jantar Mantar.",
        "short_description": "The legendary Pink City of royal palaces, Amber Fort, and vibrant bazaars.",
        "photos": [
            "https://images.unsplash.com/photo-1705861145715-3c6faa47d1be?w=1200&q=80",
            "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=1200&q=80"
        ],
        "tags": ["heritage", "culture", "fort", "family", "clear_skies"],
        "seasonal_info": {
            "best_months": ["October", "November", "December", "January", "February", "March"],
            "peak_season": ["November", "December", "January"],
            "avoid_months": ["May", "June"],
            "summer": "Hot desert climate (30°C to 42°C)",
            "monsoon": "Pleasant showers, rejuvenated Aravalli hills",
            "winter": "Delightful sunny days and cool nights (8°C to 24°C)"
        }
    },
    {
        "name": "Udaipur",
        "slug": "udaipur",
        "state": "Rajasthan",
        "region": "Mewar",
        "latitude": 24.5854,
        "longitude": 73.7125,
        "elevation_meters": 598,
        "description": "The City of Lakes and Venice of the East, centered on the shimmering waters of Lake Pichola. Famed for the sprawling City Palace complex, floating Lake Palace (Taj Lake Palace), Jag Mandir, and sunset boat cruises.",
        "short_description": "The romantic City of Lakes with grand lakeside palaces and island pavilions.",
        "photos": [
            "https://images.unsplash.com/photo-1589901164570-f9de6556e1c1?w=1200&q=80",
            "https://images.unsplash.com/photo-1695956353120-54ce5e91632b?w=1200&q=80"
        ],
        "tags": ["lake", "romantic", "heritage", "family", "scenic"],
        "seasonal_info": {
            "best_months": ["October", "November", "December", "January", "February", "March"],
            "peak_season": ["November", "December"],
            "avoid_months": ["May", "June"],
            "summer": "Warm (26°C to 38°C)",
            "monsoon": "Romantic rains fill the lakes to the brim",
            "winter": "Pleasant, mild days (10°C to 26°C), ideal for palace tours"
        }
    },
    {
        "name": "Jaisalmer",
        "slug": "jaisalmer",
        "state": "Rajasthan",
        "region": "Thar Desert",
        "latitude": 26.9157,
        "longitude": 70.9083,
        "elevation_meters": 225,
        "description": "The Golden City rising from the heart of the Thar Desert. Home to the living golden sandstone Jaisalmer Fort (Sonar Qila), intricately carved Patwon Ki Haveli, Sam Sand Dunes camel safaris, and starlit desert camps.",
        "short_description": "The Golden City of Thar Desert with living sandstone fort and camel dunes.",
        "photos": [
            "https://images.unsplash.com/photo-1697464025977-cde058cfce42?w=1200&q=80",
            "https://images.unsplash.com/photo-1698759087628-22a6460560df?w=1200&q=80"
        ],
        "tags": ["desert", "heritage", "adventure", "fort", "clear_skies"],
        "seasonal_info": {
            "best_months": ["October", "November", "December", "January", "February", "March"],
            "peak_season": ["December", "January"],
            "avoid_months": ["April", "May", "June", "July"],
            "summer": "Intense desert heat (32°C to 45°C)",
            "monsoon": "Very sparse rainfall, humid evenings",
            "winter": "Crisp desert nights and warm sunny days (7°C to 24°C)"
        }
    },
    {
        "name": "Jodhpur",
        "slug": "jodhpur",
        "state": "Rajasthan",
        "region": "Marwar",
        "latitude": 26.2389,
        "longitude": 73.0243,
        "elevation_meters": 231,
        "description": "The Blue City and Sun City of Rajasthan, dominated by the colossal Mehrangarh Fort rising 400 feet above the city on a rocky cliff. Famous for its sea of indigo-painted houses, Jaswant Thada, and Umaid Bhawan Palace.",
        "short_description": "The Blue City watched over by the towering ramparts of Mehrangarh Fort.",
        "photos": [
            "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=1200&q=80",
            "https://images.unsplash.com/photo-1568454537842-d933259bb258?w=1200&q=80"
        ],
        "tags": ["fort", "heritage", "culture", "clear_skies"],
        "seasonal_info": {
            "best_months": ["October", "November", "December", "January", "February", "March"],
            "peak_season": ["November", "December"],
            "avoid_months": ["May", "June"],
            "summer": "High daytime temperatures (30°C to 42°C)",
            "monsoon": "Short pleasant spells",
            "winter": "Comfortable sunny days (9°C to 25°C)"
        }
    },

    # ==========================================
    # 5. KERALA
    # ==========================================
    {
        "name": "Munnar",
        "slug": "munnar",
        "state": "Kerala",
        "region": "Western Ghats",
        "latitude": 10.0889,
        "longitude": 77.0595,
        "elevation_meters": 1532,
        "description": "South India's most celebrated hill station situated at the confluence of three mountain streams in the Western Ghats. Known for manicured emerald tea plantations, misty rolling hills, Eravikulam National Park, and Anamudi peak.",
        "short_description": "South India's emerald tea estate paradise in the misty Western Ghats.",
        "photos": [
            "https://images.unsplash.com/photo-1506461883276-594a12b11cf3?w=1200&q=80",
            "https://images.unsplash.com/photo-1491557345352-5929e343eb89?w=1200&q=80"
        ],
        "tags": ["hill_station", "tea_estate", "scenic", "romantic", "family"],
        "seasonal_info": {
            "best_months": ["September", "October", "November", "December", "January", "February", "March"],
            "peak_season": ["December", "January"],
            "avoid_months": ["June", "July"],
            "summer": "Comfortable and pleasant (15°C to 25°C)",
            "monsoon": "Heavy rainfall transforms hills into vibrant green waterfalls",
            "winter": "Chilly mornings and clear mountain views (10°C to 20°C)"
        }
    },
    {
        "name": "Alleppey",
        "slug": "alleppey",
        "state": "Kerala",
        "region": "Vembanad Coast",
        "latitude": 9.4981,
        "longitude": 76.3388,
        "elevation_meters": 1,
        "description": "Alappuzha, the Venice of the East, famous for its maze of tranquil backwaters, palm-fringed lagoons, and overnight cruises on traditional thatched Kettuvallam houseboats across Vembanad Lake.",
        "short_description": "The Venice of the East famed for serene backwaters and traditional houseboats.",
        "photos": [
            "https://images.unsplash.com/photo-1707893013488-51672ef83425?w=1200&q=80",
            "https://images.unsplash.com/photo-1772729315540-415f2db20d98?w=1200&q=80"
        ],
        "tags": ["backwaters", "houseboat", "romantic", "relaxing", "scenic"],
        "seasonal_info": {
            "best_months": ["November", "December", "January", "February"],
            "peak_season": ["December", "January"],
            "avoid_months": ["June", "July"],
            "summer": "Warm and tropical (24°C to 34°C)",
            "monsoon": "Heavy tropical monsoon, Nehru Trophy boat race season",
            "winter": "Pleasant breezy weather, peak backwater cruise conditions (20°C to 30°C)"
        }
    },
    {
        "name": "Wayanad",
        "slug": "wayanad",
        "state": "Kerala",
        "region": "Nilgiri Biosphere",
        "latitude": 11.6854,
        "longitude": 76.1320,
        "elevation_meters": 700,
        "description": "A forested hill retreat in the Western Ghats known for spice plantations, prehistoric Edakkal rock engravings, Chembra Peak's heart-shaped lake, Banasura Sagar dam, and wild elephant corridors.",
        "short_description": "Lush spice-scented hill haven with waterfalls, caves, and wildlife reserves.",
        "photos": [
            "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&q=80",
            "https://images.unsplash.com/photo-1506461883276-594a12b11cf3?w=1200&q=80"
        ],
        "tags": ["nature", "wildlife", "trekking", "plantation", "scenic"],
        "seasonal_info": {
            "best_months": ["October", "November", "December", "January", "February", "March", "April"],
            "peak_season": ["December", "January"],
            "avoid_months": ["July", "August"],
            "summer": "Pleasant tropical hill climate (18°C to 28°C)",
            "monsoon": "Heavy monsoon rainfall, misty forests and swollen waterfalls",
            "winter": "Cool, misty mornings and pleasant afternoons (14°C to 24°C)"
        }
    },

    # ==========================================
    # 6. GOA & MAHARASHTRA
    # ==========================================
    {
        "name": "Goa",
        "slug": "goa",
        "state": "Goa",
        "region": "Konkan Coast",
        "latitude": 15.2993,
        "longitude": 74.1240,
        "elevation_meters": 10,
        "description": "India's premier coastal vacation destination blending golden Arabian Sea beaches, Portuguese baroque churches (Basilica of Bom Jesus), vibrant beach shacks, spice farms, and tranquil South Goa coves like Palolem.",
        "short_description": "Sun, sand, Portuguese heritage, and vibrant coastal beach life on the Arabian Sea.",
        "photos": [
            "https://images.unsplash.com/photo-1695453463057-aa5d48d9e3d4?w=1200&q=80",
            "https://images.unsplash.com/photo-1695411560235-595738c0dbda?w=1200&q=80"
        ],
        "tags": ["beach", "nightlife", "relaxing", "heritage", "seafood"],
        "seasonal_info": {
            "best_months": ["November", "December", "January", "February", "March"],
            "peak_season": ["December", "January"],
            "avoid_months": ["June", "July", "August"],
            "summer": "Hot and humid (26°C to 35°C)",
            "monsoon": "Heavy tropical downpours; lush greenery, beach activities closed",
            "winter": "Warm sunny days and cool sea breezes (20°C to 31°C)"
        }
    },
    {
        "name": "Mahabaleshwar",
        "slug": "mahabaleshwar",
        "state": "Maharashtra",
        "region": "Western Ghats Sahyadri",
        "latitude": 17.9237,
        "longitude": 73.6586,
        "elevation_meters": 1353,
        "description": "The strawberry capital of India perched atop the Sahyadri mountains. Renowned for Arthur's Seat cliff edge, Elephant's Head Point, Venna Lake boating, and producing 85% of India's strawberries.",
        "short_description": "Strawberry hill station atop the Sahyadri ranges with dramatic canyon viewpoints.",
        "photos": [
            "https://images.unsplash.com/photo-1506461883276-594a12b11cf3?w=1200&q=80",
            "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=1200&q=80"
        ],
        "tags": ["hill_station", "family", "strawberry", "scenic"],
        "seasonal_info": {
            "best_months": ["October", "November", "December", "January", "February", "March", "April"],
            "peak_season": ["December", "May"],
            "avoid_months": ["July", "August"],
            "summer": "Pleasant escape from Mumbai heat (16°C to 28°C)",
            "monsoon": "Torrential rain, dense fog, waterfalls bursting with water",
            "winter": "Crisp and cool (10°C to 24°C), peak strawberry harvest"
        }
    },

    # ==========================================
    # 7. KARNATAKA & TAMIL NADU
    # ==========================================
    {
        "name": "Coorg",
        "slug": "coorg",
        "state": "Karnataka",
        "region": "Western Ghats Kodagu",
        "latitude": 12.3375,
        "longitude": 75.8069,
        "elevation_meters": 1150,
        "description": "Known as the Scotland of India, Kodagu is a verdant mountainous district famed for aromatic Arabica coffee plantations, cardamom hills, cascading Abbey Falls, and the Tibetan Golden Temple in Bylakuppe.",
        "short_description": "Coffee-clad hills, waterfalls, and Kodava culture in the Western Ghats.",
        "photos": [
            "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=1200&q=80",
            "https://images.unsplash.com/photo-1506461883276-594a12b11cf3?w=1200&q=80"
        ],
        "tags": ["hill_station", "coffee_plantation", "scenic", "peaceful", "family"],
        "seasonal_info": {
            "best_months": ["October", "November", "December", "January", "February", "March"],
            "peak_season": ["December", "January"],
            "avoid_months": ["June", "July", "August"],
            "summer": "Pleasant and breezy (18°C to 28°C)",
            "monsoon": "Heavy rain, lush mist, coffee beans swelling",
            "winter": "Misty mornings and crisp evenings (12°C to 23°C)"
        }
    },
    {
        "name": "Hampi",
        "slug": "hampi",
        "state": "Karnataka",
        "region": "Tungabhadra Basin",
        "latitude": 15.3350,
        "longitude": 76.4600,
        "elevation_meters": 467,
        "description": "A breathtaking UNESCO World Heritage site amidst a surreal boulder-strewn landscape on the Tungabhadra River. The former capital of the Vijayanagara Empire, featuring the iconic Stone Chariot, Virupaksha Temple, and royal enclosures.",
        "short_description": "UNESCO-listed monumental ruins of the Vijayanagara Empire among surreal boulders.",
        "photos": [
            "https://images.unsplash.com/photo-1670165184224-85d9145f614f?w=1200&q=80",
            "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=1200&q=80"
        ],
        "tags": ["heritage", "unesco", "boulders", "history", "clear_skies"],
        "seasonal_info": {
            "best_months": ["October", "November", "December", "January", "February"],
            "peak_season": ["December", "January"],
            "avoid_months": ["April", "May"],
            "summer": "Very hot amongst rock surfaces (28°C to 40°C)",
            "monsoon": "Lush green patches amidst brown boulders",
            "winter": "Pleasant sunny weather ideal for walking among ruins (15°C to 30°C)"
        }
    },
    {
        "name": "Ooty",
        "slug": "ooty",
        "state": "Tamil Nadu",
        "region": "Nilgiri Mountains",
        "latitude": 11.4102,
        "longitude": 76.6950,
        "elevation_meters": 2240,
        "description": "Udhagamandalam, the Queen of Hill Stations in the Blue Mountains (Nilgiris). Famed for the UNESCO Nilgiri Mountain Railway toy train, sprawling tea estates, Botanical Gardens, Doddabetta Peak, and Ooty Lake.",
        "short_description": "Queen of Nilgiri Hill Stations with historic toy train and tea estates.",
        "photos": [
            "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?w=1200&q=80",
            "https://images.unsplash.com/photo-1506461883276-594a12b11cf3?w=1200&q=80"
        ],
        "tags": ["hill_station", "tea_estate", "toy_train", "family", "summer"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "June", "September", "October", "November"],
            "peak_season": ["May", "June"],
            "avoid_months": ["July"],
            "summer": "Pleasant retreat from southern heat (12°C to 22°C)",
            "monsoon": "Heavy mountain mist and downpours",
            "winter": "Cold and frosty nights (5°C to 18°C)"
        }
    },

    # ==========================================
    # 8. UTTAR PRADESH & PUNJAB
    # ==========================================
    {
        "name": "Agra",
        "slug": "agra",
        "state": "Uttar Pradesh",
        "region": "Yamuna Plains",
        "latitude": 27.1767,
        "longitude": 78.0081,
        "elevation_meters": 171,
        "description": "Home to the world's greatest monument of love, the white marble Taj Mahal. A UNESCO World Heritage centerpiece alongside the imposing red sandstone Agra Fort, Fatehpur Sikri, and Mehtab Bagh sunset vistas across the Yamuna.",
        "short_description": "City of the immortal Taj Mahal, Agra Fort, and Mughal architectural grandeur.",
        "photos": [
            "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=1200&q=80",
            "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200&q=80"
        ],
        "tags": ["heritage", "unesco", "monument", "family", "culture"],
        "seasonal_info": {
            "best_months": ["October", "November", "December", "January", "February", "March"],
            "peak_season": ["November", "December", "February"],
            "avoid_months": ["May", "June"],
            "summer": "Very hot northern plains summer (28°C to 44°C)",
            "monsoon": "Humid with moderate rainfall",
            "winter": "Pleasant sunny days, morning fog (7°C to 22°C)"
        }
    },
    {
        "name": "Varanasi",
        "slug": "varanasi",
        "state": "Uttar Pradesh",
        "region": "Middle Ganga Plain",
        "latitude": 25.3176,
        "longitude": 82.9739,
        "elevation_meters": 80,
        "description": "One of the world's oldest continuously inhabited cities and India's spiritual capital. Famed for its 84 riverfront stone ghats along the sacred Ganges, mesmerizing evening Dashashwamedh Ganga Aarti, and Kashi Vishwanath temple.",
        "short_description": "Spiritual heart of India along the sacred Ganges river with timeless ghats and aartis.",
        "photos": [
            "https://images.unsplash.com/photo-1561359313-0639aad49ca6?w=1200&q=80",
            "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=1200&q=80"
        ],
        "tags": ["spiritual", "culture", "ghats", "river", "history"],
        "seasonal_info": {
            "best_months": ["October", "November", "December", "January", "February", "March"],
            "peak_season": ["November", "December", "January"],
            "avoid_months": ["May", "June"],
            "summer": "Hot and dry (28°C to 42°C)",
            "monsoon": "River Ganga swells to top ghat steps; boat rides restricted",
            "winter": "Pleasant morning boat rides, misty river ghats (8°C to 23°C)"
        }
    },
    {
        "name": "Amritsar",
        "slug": "amritsar",
        "state": "Punjab",
        "region": "Majha",
        "latitude": 31.6340,
        "longitude": 74.8723,
        "elevation_meters": 234,
        "description": "The spiritual and cultural center of the Sikh faith. Home to the gilded Sri Harmandir Sahib (Golden Temple) surrounded by the sacred Amrit Sarovar pool, the historic Jallianwala Bagh memorial, and Wagah Border ceremony.",
        "short_description": "Spiritual home of the Golden Temple, community langar, and patriotic Wagah Border.",
        "photos": [
            "https://images.unsplash.com/photo-1757552528834-09a6e8c7c9ed?w=1200&q=80",
            "https://images.unsplash.com/photo-1760943055882-1dc68e4f7440?w=1200&q=80"
        ],
        "tags": ["spiritual", "heritage", "culture", "food", "family"],
        "seasonal_info": {
            "best_months": ["October", "November", "December", "January", "February", "March"],
            "peak_season": ["November", "December", "March"],
            "avoid_months": ["May", "June"],
            "summer": "Hot northern summer (26°C to 42°C)",
            "monsoon": "Humid monsoon downpours",
            "winter": "Chilly, crisp mornings and sunny afternoons (4°C to 20°C)"
        }
    },

    # ==========================================
    # 9. EAST & NORTH-EAST INDIA
    # ==========================================
    {
        "name": "Darjeeling",
        "slug": "darjeeling",
        "state": "West Bengal",
        "region": "Eastern Himalayas",
        "latitude": 27.0410,
        "longitude": 88.2663,
        "elevation_meters": 2042,
        "description": "The Queen of the Hills in the Eastern Himalayas. Celebrated for world-renowned champagne Darjeeling tea estates, sunrise over Mt. Kanchenjunga from Tiger Hill, the UNESCO Himalayan Toy Train, and Tibetan monasteries.",
        "short_description": "Eastern Himalayan tea capital with panoramic Mt. Kanchenjunga sunrise views.",
        "photos": [
            "https://images.unsplash.com/photo-1709116468266-031ce068e468?w=1200&q=80",
            "https://images.unsplash.com/photo-1682259160904-a644eb2eb866?w=1200&q=80"
        ],
        "tags": ["hill_station", "tea_estate", "toy_train", "scenic", "family"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "October", "November", "December"],
            "peak_season": ["April", "May", "October"],
            "avoid_months": ["July", "August"],
            "summer": "Pleasant and cool (11°C to 19°C)",
            "monsoon": "Heavy rainfall, thick mist enveloping tea gardens",
            "winter": "Cold and clear (2°C to 10°C), best Kanchenjunga visibility"
        }
    },
    {
        "name": "Gangtok",
        "slug": "gangtok",
        "state": "Sikkim",
        "region": "Eastern Himalayas",
        "latitude": 27.3389,
        "longitude": 88.6065,
        "elevation_meters": 1650,
        "description": "The clean, scenic mountain capital of Sikkim perched on a ridge. Gateway to the sacred glacial Tsomgo (Changu) Lake, Nathula Pass on the Indo-China border, Rumtek Monastery, and pristine mountain landscapes.",
        "short_description": "Clean Himalayan mountain capital with views of Kanchenjunga and Buddhist gompas.",
        "photos": [
            "https://images.unsplash.com/photo-1682259160904-a644eb2eb866?w=1200&q=80",
            "https://images.unsplash.com/photo-1709116468266-031ce068e468?w=1200&q=80"
        ],
        "tags": ["hill_station", "culture", "lake", "scenic", "monastery"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "October", "November", "December"],
            "peak_season": ["May", "October"],
            "avoid_months": ["July", "August"],
            "summer": "Pleasant mountain days (14°C to 22°C)",
            "monsoon": "Heavy rains and cloud cover",
            "winter": "Cold and sunny (4°C to 12°C)"
        }
    },
    {
        "name": "Shillong",
        "slug": "shillong",
        "state": "Meghalaya",
        "region": "Khasi Hills",
        "latitude": 25.5788,
        "longitude": 91.8933,
        "elevation_meters": 1525,
        "description": "The Scotland of the East and capital of Meghalaya. Famed for rolling pine hills, Elephant Falls, serene Umiam Lake (Barapani), vibrant rock music culture, and pristine indigenous Khasi traditions.",
        "short_description": "The Scotland of the East featuring pine-clad hills, waterfalls, and rock culture.",
        "photos": [
            "https://images.unsplash.com/photo-1712087595185-f210e21d4d76?w=1200&q=80",
            "https://images.unsplash.com/photo-1654788111018-9096236d54ac?w=1200&q=80"
        ],
        "tags": ["waterfall", "nature", "scenic", "music", "hill_station"],
        "seasonal_info": {
            "best_months": ["September", "October", "November", "December", "January", "February", "March", "April", "May"],
            "peak_season": ["October", "November"],
            "avoid_months": ["June", "July"],
            "summer": "Mild and pleasant (15°C to 24°C)",
            "monsoon": "High monsoon showers feed roaring waterfalls",
            "winter": "Crisp and chilly (4°C to 16°C)"
        }
    },
    {
        "name": "Cherrapunji",
        "slug": "cherrapunji",
        "state": "Meghalaya",
        "region": "Sohra Plateau",
        "latitude": 25.2700,
        "longitude": 91.7300,
        "elevation_meters": 1430,
        "description": "Sohra, historically one of the wettest places on Earth. Perched on a cliff edge overlooking Bangladesh plains, famous for the iconic double-decker living root bridges of Nongriat, Nohkalikai Falls, and limestone Mawsmai caves.",
        "short_description": "Land of living root bridges, plunging waterfalls, and dramatic canyon cliffs.",
        "photos": [
            "https://images.unsplash.com/photo-1654788111018-9096236d54ac?w=1200&q=80",
            "https://images.unsplash.com/photo-1712087595185-f210e21d4d76?w=1200&q=80"
        ],
        "tags": ["waterfall", "nature", "trekking", "adventure", "rain"],
        "seasonal_info": {
            "best_months": ["October", "November", "December", "January", "February", "March", "April"],
            "peak_season": ["November", "December"],
            "avoid_months": ["June", "July", "August"],
            "summer": "Pleasant and breezy (14°C to 23°C)",
            "monsoon": "Torrential monsoon spectacle; record rainfall",
            "winter": "Clear skies, azure natural swimming pools, root bridge treks (5°C to 16°C)"
        }
    },

    # ==========================================
    # 10. ISLANDS
    # ==========================================
    {
        "name": "Andaman",
        "slug": "andaman",
        "state": "Andaman & Nicobar",
        "region": "Bay of Bengal",
        "latitude": 11.9761,
        "longitude": 92.9876,
        "elevation_meters": 15,
        "description": "A pristine tropical archipelago in the Bay of Bengal, world-famous for Havelock Island (Swaraj Dweep), Radhanagar Beach (one of Asia's finest beaches), Neil Island natural bridge, and world-class scuba diving over coral reefs.",
        "short_description": "Pristine turquoise waters, coral reefs, and Asia's best beaches in the Bay of Bengal.",
        "photos": [
            "https://images.unsplash.com/photo-1650451985907-d922213a17c3?w=1200&q=80",
            "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?w=1200&q=80"
        ],
        "tags": ["beach", "scuba", "adventure", "romantic", "relaxing"],
        "seasonal_info": {
            "best_months": ["October", "November", "December", "January", "February", "March", "April"],
            "peak_season": ["December", "January"],
            "avoid_months": ["June", "July", "August"],
            "summer": "Warm and tropical (24°C to 33°C)",
            "monsoon": "High monsoon winds, choppy seas, ferry delays",
            "winter": "Crystal clear calm seas, prime visibility for scuba diving and snorkeling (22°C to 30°C)"
        }
    }
]


async def seed():
    """Seed the database with verified Pan-India tourist destinations."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with async_session() as session:
        inserted_count = 0
        updated_count = 0

        for data in DESTINATIONS_DATA:
            stmt = select(Destination).where(Destination.slug == data["slug"])
            result = await session.execute(stmt)
            existing = result.scalar_one_or_none()

            if existing:
                for key, val in data.items():
                    setattr(existing, key, val)
                updated_count += 1
            else:
                dest = Destination(
                    id=str(uuid.uuid4()),
                    name=data["name"],
                    slug=data["slug"],
                    state=data["state"],
                    region=data["region"],
                    latitude=data["latitude"],
                    longitude=data["longitude"],
                    elevation_meters=data["elevation_meters"],
                    description=data["description"],
                    short_description=data["short_description"],
                    photos=data["photos"],
                    tags=data["tags"],
                    seasonal_info=data["seasonal_info"],
                    is_active=True,
                )
                session.add(dest)
                inserted_count += 1

        await session.commit()
        print(f"✅ Seeding finished: {inserted_count} inserted, {updated_count} updated ({len(DESTINATIONS_DATA)} destinations total).")


if __name__ == "__main__":
    asyncio.run(seed())
