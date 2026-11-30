"""Database seed script for Raahi360 — populates 29 Himalayan destinations."""

import asyncio
import uuid
from sqlalchemy import select
from app.database import async_session, engine, Base
from app.models.destination import Destination

DESTINATIONS_DATA = [
    # --- Uttarakhand (10 destinations) ---
    {
        "name": "Mussoorie",
        "slug": "mussoorie",
        "state": "Uttarakhand",
        "region": "Garhwal",
        "latitude": 30.4598,
        "longitude": 78.0644,
        "elevation_meters": 2005,
        "description": "The Queen of Hills, perched in the Garhwal Himalayas with panoramic views of Doon Valley and snow-clad Himalayan ranges. Known for its Mall Road, Gun Hill, and Kempty Falls.",
        "short_description": "Classic hill station with colonial charm and panoramic valley views.",
        "photos": [
            "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=800&q=80",
            "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&q=80"
        ],
        "tags": ["hill_station", "family", "summer", "winter", "scenic"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "June", "September", "October"],
            "peak_season": ["May", "June", "December"],
            "avoid_months": ["July", "August"],
            "summer": "Pleasant days (15°C to 25°C), ideal for sightseeing",
            "monsoon": "Heavy rainfall, frequent mist, occasional roadblocks",
            "winter": "Cold (1°C to 10°C), occasional snowfall in late December and January"
        }
    },
    {
        "name": "Nainital",
        "slug": "nainital",
        "state": "Uttarakhand",
        "region": "Kumaon",
        "latitude": 29.3919,
        "longitude": 79.4542,
        "elevation_meters": 1938,
        "description": "A charming lake town nestled in the Kumaon Hills, centered around the eye-shaped Naini Lake and flanked by seven verdant peaks including Naina Peak.",
        "short_description": "Picturesque lake town surrounded by seven hills in Kumaon.",
        "photos": [
            "https://images.unsplash.com/photo-1610715936287-6c2ad208cdbf?w=800&q=80",
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80"
        ],
        "tags": ["hill_station", "family", "summer", "lake", "scenic"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "June", "October", "November"],
            "peak_season": ["May", "June"],
            "avoid_months": ["July", "August"],
            "summer": "Warm and pleasant (14°C to 24°C), perfect for boating",
            "monsoon": "Lush greenery but heavy rains and risk of landslides",
            "winter": "Crisp and chilly (0°C to 12°C), occasional light snowfall"
        }
    },
    {
        "name": "Auli",
        "slug": "auli",
        "state": "Uttarakhand",
        "region": "Garhwal",
        "latitude": 30.5283,
        "longitude": 79.5668,
        "elevation_meters": 2915,
        "description": "India's premier skiing destination with spectacular 360-degree views of Nanda Devi, Kamet, and Mana Parvat. Features artificial snow cannons and one of Asia's longest ropeways.",
        "short_description": "Premier ski resort with panoramic views of Nanda Devi.",
        "photos": [
            "https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80",
            "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=800&q=80"
        ],
        "tags": ["adventure", "winter", "snow", "skiing", "scenic"],
        "seasonal_info": {
            "best_months": ["December", "January", "February", "March"],
            "peak_season": ["January", "February"],
            "avoid_months": ["July", "August"],
            "summer": "Lush green meadows (Bugyal) with mild climate (10°C to 20°C)",
            "monsoon": "Rainy and wet, alpine flora blooms in full glory",
            "winter": "Heavy snowfall (-4°C to 7°C), prime ski season"
        }
    },
    {
        "name": "Rishikesh",
        "slug": "rishikesh",
        "state": "Uttarakhand",
        "region": "Garhwal",
        "latitude": 30.0869,
        "longitude": 78.2676,
        "elevation_meters": 372,
        "description": "The Yoga Capital of the World, situated along the sacred Ganges at the Himalayan foothills. Renowned for spiritual ashrams, yoga retreats, white-water rafting, and cliff jumping.",
        "short_description": "Global yoga hub and adventure center on the sacred Ganges.",
        "photos": [
            "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=800&q=80",
            "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80"
        ],
        "tags": ["adventure", "spiritual", "summer", "rafting", "family"],
        "seasonal_info": {
            "best_months": ["September", "October", "November", "February", "March", "April"],
            "peak_season": ["March", "April", "October"],
            "avoid_months": ["July", "August"],
            "summer": "Hot (25°C to 38°C), good for water rafting before monsoon",
            "monsoon": "Rafting suspended due to swollen river levels",
            "winter": "Pleasant days and cool nights (8°C to 20°C)"
        }
    },
    {
        "name": "Kedarnath",
        "slug": "kedarnath",
        "state": "Uttarakhand",
        "region": "Garhwal",
        "latitude": 30.7352,
        "longitude": 79.0669,
        "elevation_meters": 3583,
        "description": "One of the most sacred Jyotirlingas of Lord Shiva, nestled at high altitude near the Mandakini river source, encircled by snow-clad peaks.",
        "short_description": "Sacred Shiva shrine at 3,583m in the high Garhwal Himalayas.",
        "photos": [
            "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80",
            "https://images.unsplash.com/photo-1609137144820-761d4924c53c?w=800&q=80"
        ],
        "tags": ["spiritual", "pilgrimage", "summer", "trek"],
        "seasonal_info": {
            "best_months": ["May", "June", "September", "October"],
            "peak_season": ["May", "June"],
            "avoid_months": ["November", "December", "January", "February", "March", "April", "July", "August"],
            "summer": "Temple opens in May; brisk daytime weather (5°C to 15°C)",
            "monsoon": "High risk of flash floods and landslides",
            "winter": "Temple closed; sub-zero temperatures with deep snow"
        }
    },
    {
        "name": "Badrinath",
        "slug": "badrinath",
        "state": "Uttarakhand",
        "region": "Garhwal",
        "latitude": 30.7433,
        "longitude": 79.4938,
        "elevation_meters": 3133,
        "description": "A revered Char Dham pilgrimage site dedicated to Lord Vishnu, set against the striking Nilkantha peak between Nar and Narayana mountain ranges.",
        "short_description": "Sacred Vishnu temple in the high Himalayas.",
        "photos": [
            "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80",
            "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&q=80"
        ],
        "tags": ["spiritual", "pilgrimage", "summer"],
        "seasonal_info": {
            "best_months": ["May", "June", "September", "October"],
            "peak_season": ["May", "June"],
            "avoid_months": ["November", "December", "January", "February", "March", "April"],
            "summer": "Accessible May-October with cool mountain weather (7°C to 18°C)",
            "monsoon": "Landslides along NH58 common during peak rains",
            "winter": "Covered in heavy snow; deity moves to Joshimath"
        }
    },
    {
        "name": "Chopta",
        "slug": "chopta",
        "state": "Uttarakhand",
        "region": "Garhwal",
        "latitude": 30.4411,
        "longitude": 79.2111,
        "elevation_meters": 2680,
        "description": "Known as the Mini Switzerland of India, Chopta is an evergreen meadow offering breathtaking treks to Tungnath (world's highest Shiva temple) and Chandrashila summit.",
        "short_description": "Pristine alpine meadows and base for Tungnath-Chandrashila trek.",
        "photos": [
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
            "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=800&q=80"
        ],
        "tags": ["adventure", "trek", "winter", "snow", "scenic"],
        "seasonal_info": {
            "best_months": ["April", "May", "June", "October", "November", "December"],
            "peak_season": ["May", "October", "December"],
            "avoid_months": ["July", "August"],
            "summer": "Green bugyals with blooming rhododendrons (10°C to 22°C)",
            "monsoon": "Foggy and wet, lush vegetation",
            "winter": "Snow-covered wonderland (-3°C to 8°C), winter snow trekking"
        }
    },
    {
        "name": "Jim Corbett",
        "slug": "jim-corbett",
        "state": "Uttarakhand",
        "region": "Kumaon",
        "latitude": 29.5300,
        "longitude": 78.7747,
        "elevation_meters": 520,
        "description": "India's oldest national park, famous for royal Bengal tigers, diverse flora and fauna, and Ramganga river reservoir set among Sal forests.",
        "short_description": "India's premier tiger reserve and wilderness haven in the Himalayan foothills.",
        "photos": [
            "https://images.unsplash.com/photo-1534177616072-ef7dc120449d?w=800&q=80",
            "https://images.unsplash.com/photo-1561731216-c3a4d99437d5?w=800&q=80"
        ],
        "tags": ["wildlife", "family", "nature", "safari"],
        "seasonal_info": {
            "best_months": ["November", "December", "January", "February", "March", "April"],
            "peak_season": ["December", "January", "April"],
            "avoid_months": ["July", "August", "September"],
            "summer": "Hot (25°C to 40°C), highest tiger sighting probability around water holes",
            "monsoon": "Core zones (Dhikala) remain closed for breeding and safety",
            "winter": "Crisp, cold mornings (5°C to 20°C) with rich birdlife"
        }
    },
    {
        "name": "Dehradun",
        "slug": "dehradun",
        "state": "Uttarakhand",
        "region": "Garhwal",
        "latitude": 30.3165,
        "longitude": 78.0322,
        "elevation_meters": 640,
        "description": "The capital of Uttarakhand, nestled in the picturesque Doon Valley between the Ganges and Yamuna rivers. Renowned for premier academic academies and basmati rice.",
        "short_description": "Scenic valley capital with pleasant year-round climate.",
        "photos": [
            "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=800&q=80",
            "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&q=80"
        ],
        "tags": ["hill_station", "family", "summer", "urban"],
        "seasonal_info": {
            "best_months": ["March", "April", "October", "November"],
            "peak_season": ["April", "October"],
            "avoid_months": ["July", "August"],
            "summer": "Warm yet manageable (20°C to 34°C)",
            "monsoon": "Lush valley with frequent monsoon downpours",
            "winter": "Chilly and clear (5°C to 18°C)"
        }
    },
    {
        "name": "Lansdowne",
        "slug": "lansdowne",
        "state": "Uttarakhand",
        "region": "Garhwal",
        "latitude": 29.8377,
        "longitude": 78.6871,
        "elevation_meters": 1706,
        "description": "A tranquil, unspoiled cantonment town established during the British era, home to the Garhwal Rifles Regimental Centre and surrounded by dense blue pine forests.",
        "short_description": "Tranquil cantonment hill station enveloped in pine and oak groves.",
        "photos": [
            "https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80",
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80"
        ],
        "tags": ["hill_station", "family", "offbeat", "peaceful"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "September", "October", "November"],
            "peak_season": ["May", "June"],
            "avoid_months": ["July", "August"],
            "summer": "Comfortable and breezy (15°C to 26°C)",
            "monsoon": "Atmospheric mist and rain, very quiet",
            "winter": "Crisp cold (2°C to 14°C) with occasional frost"
        }
    },

    # --- Himachal Pradesh (10 destinations) ---
    {
        "name": "Manali",
        "slug": "manali",
        "state": "Himachal Pradesh",
        "region": "Kullu Valley",
        "latitude": 32.2432,
        "longitude": 77.1892,
        "elevation_meters": 2050,
        "description": "A high-altitude resort town at the northern end of Kullu Valley, renowned for adventure sports, Solang Valley, Rohtang Pass, and cafe culture.",
        "short_description": "Adventure capital of Kullu Valley framed by snow-clad peaks.",
        "photos": [
            "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80",
            "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=800&q=80"
        ],
        "tags": ["hill_station", "adventure", "winter", "snow", "summer", "scenic"],
        "seasonal_info": {
            "best_months": ["October", "November", "December", "January", "February", "March", "April", "May", "June"],
            "peak_season": ["May", "June", "December", "January"],
            "avoid_months": ["July", "August"],
            "summer": "Pleasant and breezy (10°C to 25°C), great for paragliding & trekking",
            "monsoon": "Heavy rainfall in Beas river catchment, landslide alerts",
            "winter": "Heavy snowfall (-3°C to 8°C), Solang winter sports active"
        }
    },
    {
        "name": "Shimla",
        "slug": "shimla",
        "state": "Himachal Pradesh",
        "region": "Southern HP",
        "latitude": 31.1048,
        "longitude": 77.1734,
        "elevation_meters": 2276,
        "description": "The historic summer capital of British India, celebrated for Mall Road, The Ridge, Christ Church, and the UNESCO heritage Kalka-Shimla toy train.",
        "short_description": "Colonial hill capital with vibrant heritage and alpine ridges.",
        "photos": [
            "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&q=80",
            "https://images.unsplash.com/photo-1610715936287-6c2ad208cdbf?w=800&q=80"
        ],
        "tags": ["hill_station", "family", "summer", "winter", "scenic", "urban"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "June", "October", "November", "December"],
            "peak_season": ["May", "June", "December"],
            "avoid_months": ["July", "August"],
            "summer": "Mild and enjoyable (15°C to 28°C)",
            "monsoon": "Dense fog, rain, occasional rockfalls",
            "winter": "Chilly (-1°C to 11°C), occasional snowfall in Jan-Feb"
        }
    },
    {
        "name": "Spiti Valley",
        "slug": "spiti-valley",
        "state": "Himachal Pradesh",
        "region": "Lahaul-Spiti",
        "latitude": 32.2460,
        "longitude": 78.0190,
        "elevation_meters": 3810,
        "description": "A remote, high-altitude cold desert valley renowned for ancient Buddhist monasteries like Key and Dhankar, starry skies, Chandratal lake, and rugged gorges.",
        "short_description": "Remote cold desert valley with ancient monasteries and surreal terrain.",
        "photos": [
            "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=800&q=80",
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80"
        ],
        "tags": ["adventure", "offbeat", "summer", "scenic", "photography"],
        "seasonal_info": {
            "best_months": ["June", "July", "August", "September", "October"],
            "peak_season": ["July", "August"],
            "avoid_months": ["December", "January", "February"],
            "summer": "Dry and clear (8°C to 20°C), passes open (Kunzum & Rohtang)",
            "monsoon": "Spiti lies in rain shadow area; routes via Kinnaur may have slides",
            "winter": "Extreme arctic winter (-20°C to -5°C); snow leopard expeditions"
        }
    },
    {
        "name": "Kasol",
        "slug": "kasol",
        "state": "Himachal Pradesh",
        "region": "Parvati Valley",
        "latitude": 32.0101,
        "longitude": 77.3150,
        "elevation_meters": 1640,
        "description": "A scenic hamlet along the gushing Parvati River, globally popular among backpackers as a base for Kheerganga, Tosh, and Malana treks.",
        "short_description": "Bohemian backpacker hub along the scenic Parvati River.",
        "photos": [
            "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=800&q=80",
            "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80"
        ],
        "tags": ["adventure", "trek", "summer", "backpacker", "scenic"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "June", "September", "October"],
            "peak_season": ["May", "June"],
            "avoid_months": ["July", "August"],
            "summer": "Pleasant and breezy (13°C to 26°C)",
            "monsoon": "River overflows, trek trails become slippery",
            "winter": "Cold (0°C to 12°C), crisp mountain air"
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
        "description": "The spiritual residence of the Dalai Lama and Tibetan government-in-exile, dramatically framed by the sheer snow-covered Dhauladhar ranges.",
        "short_description": "Seat of Tibetan culture set against dramatic Dhauladhar peaks.",
        "photos": [
            "https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80",
            "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=800&q=80"
        ],
        "tags": ["hill_station", "spiritual", "summer", "scenic", "cultural"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "June", "September", "October", "November"],
            "peak_season": ["April", "May"],
            "avoid_months": ["July", "August"],
            "summer": "Pleasant and sunny (18°C to 30°C)",
            "monsoon": "One of the wettest spots in HP with intense rainfalls",
            "winter": "Cold and clear (4°C to 15°C)"
        }
    },
    {
        "name": "Dalhousie",
        "slug": "dalhousie",
        "state": "Himachal Pradesh",
        "region": "Chamba",
        "latitude": 32.5368,
        "longitude": 75.9785,
        "elevation_meters": 1970,
        "description": "A tranquil colonial hill retreat spread across five hills, offering panoramic vistas of the Pir Panjal range and proximity to Khajjiar.",
        "short_description": "Pine-fringed colonial retreat with views of the Pir Panjal.",
        "photos": [
            "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&q=80",
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80"
        ],
        "tags": ["hill_station", "family", "summer", "peaceful", "scenic"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "June", "October", "November"],
            "peak_season": ["May", "June"],
            "avoid_months": ["July", "August"],
            "summer": "Cool and refreshing (15°C to 25°C)",
            "monsoon": "Moody mist, rain, lush valleys",
            "winter": "Chilly (1°C to 11°C), frequent snowfall in January"
        }
    },
    {
        "name": "McLeod Ganj",
        "slug": "mcleod-ganj",
        "state": "Himachal Pradesh",
        "region": "Kangra Valley",
        "latitude": 32.2426,
        "longitude": 76.3213,
        "elevation_meters": 1770,
        "description": "Known as Little Lhasa, upper Dharamshala is a vibrant multicultural center of Tibetan Buddhism, famous cafes, prayer wheels, and the Triund ridge trek.",
        "short_description": "Little Lhasa: vibrant Tibetan hub and starting point for Triund trek.",
        "photos": [
            "https://images.unsplash.com/photo-1610715936287-6c2ad208cdbf?w=800&q=80",
            "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=800&q=80"
        ],
        "tags": ["hill_station", "spiritual", "summer", "trek", "cultural", "backpacker"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "June", "September", "October", "November"],
            "peak_season": ["April", "May", "October"],
            "avoid_months": ["July", "August"],
            "summer": "Pleasant (16°C to 26°C), ideal for Triund trekking",
            "monsoon": "Heavy downpours, Triund trek may close temporarily",
            "winter": "Cold (2°C to 12°C), occasional snowfall on upper ridges"
        }
    },
    {
        "name": "Kullu",
        "slug": "kullu",
        "state": "Himachal Pradesh",
        "region": "Kullu Valley",
        "latitude": 31.9592,
        "longitude": 77.1089,
        "elevation_meters": 1279,
        "description": "The Valley of the Gods, celebrated for its grand week-long International Dussehra festival, sprawling apple orchards, and river rafting along the Beas.",
        "short_description": "Scenic valley gateway known for Dussehra, apple orchards, and rafting.",
        "photos": [
            "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=800&q=80",
            "https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80"
        ],
        "tags": ["adventure", "family", "summer", "scenic", "cultural"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "September", "October", "November"],
            "peak_season": ["May", "October"],
            "avoid_months": ["July", "August"],
            "summer": "Warm and pleasant (18°C to 30°C)",
            "monsoon": "Flash flood advisories along river banks",
            "winter": "Cold and dry (4°C to 16°C)"
        }
    },
    {
        "name": "Bir Billing",
        "slug": "bir-billing",
        "state": "Himachal Pradesh",
        "region": "Kangra Valley",
        "latitude": 32.0423,
        "longitude": 76.7220,
        "elevation_meters": 1525,
        "description": "The paragliding capital of India, host to the Paragliding World Cup. Offers tandem flights from Billing take-off (2400m) landing in Bir's peaceful Tibetan colony.",
        "short_description": "India's paragliding capital amidst tea gardens and monasteries.",
        "photos": [
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
            "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80"
        ],
        "tags": ["adventure", "paragliding", "summer", "offbeat"],
        "seasonal_info": {
            "best_months": ["October", "November", "March", "April", "May"],
            "peak_season": ["October", "November"],
            "avoid_months": ["July", "August"],
            "summer": "Good thermals for flying (16°C to 28°C)",
            "monsoon": "Paragliding completely suspended due to turbulence",
            "winter": "Crisp skies, cold evenings (5°C to 17°C)"
        }
    },
    {
        "name": "Kasauli",
        "slug": "kasauli",
        "state": "Himachal Pradesh",
        "region": "Solan",
        "latitude": 30.8980,
        "longitude": 76.9644,
        "elevation_meters": 1927,
        "description": "A cozy, quiet cantonment town established in 1842, famous for Gilbert Trail, Christ Church, Monkey Point, and serene pine forest walks.",
        "short_description": "Quiet colonial cantonment town amidst cedar and pine woodlands.",
        "photos": [
            "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=800&q=80",
            "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&q=80"
        ],
        "tags": ["hill_station", "family", "peaceful", "weekend"],
        "seasonal_info": {
            "best_months": ["March", "April", "May", "June", "September", "October", "November"],
            "peak_season": ["May", "June"],
            "avoid_months": ["July", "August"],
            "summer": "Comfortable climate (17°C to 28°C)",
            "monsoon": "Verdant green, romantic mist",
            "winter": "Cold (3°C to 14°C) with occasional winter frost"
        }
    },

    # --- Jammu & Kashmir (9 destinations) ---
    {
        "name": "Srinagar",
        "slug": "srinagar",
        "state": "Jammu & Kashmir",
        "region": "Kashmir Valley",
        "latitude": 34.0837,
        "longitude": 74.7973,
        "elevation_meters": 1585,
        "description": "The summer capital of Jammu & Kashmir, situated on the banks of Jhelum River. Famous for iconic Dal Lake houseboats, Mughal gardens, Shikara rides, and Pashmina handicrafts.",
        "short_description": "The Jewel of Kashmir: tranquil houseboats and Mughal gardens.",
        "photos": [
            "https://images.unsplash.com/photo-1566837945700-30057527ade0?w=800&q=80",
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80"
        ],
        "tags": ["hill_station", "family", "summer", "scenic", "cultural", "lake"],
        "seasonal_info": {
            "best_months": ["April", "May", "June", "July", "August", "September", "October"],
            "peak_season": ["May", "June", "September"],
            "avoid_months": [],
            "summer": "Pleasant days (15°C to 30°C) with lotus blooms in lakes",
            "autumn": "Golden Chinar leaves transform the valley in October-November",
            "winter": "Cold (-2°C to 8°C); Chilla-i-Kalan period brings snow and frozen lake edges"
        }
    },
    {
        "name": "Gulmarg",
        "slug": "gulmarg",
        "state": "Jammu & Kashmir",
        "region": "Baramulla",
        "latitude": 34.0484,
        "longitude": 74.3805,
        "elevation_meters": 2650,
        "description": "The Meadow of Flowers and world-class winter ski resort, featuring the Gulmarg Gondola (one of the world's highest cable cars reaching 3,980m at Apharwat Peak).",
        "short_description": "World-class ski wonderland with the famous Apharwat Gondola.",
        "photos": [
            "https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80",
            "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=800&q=80"
        ],
        "tags": ["adventure", "winter", "snow", "skiing", "scenic", "summer"],
        "seasonal_info": {
            "best_months": ["December", "January", "February", "March", "April", "May", "June"],
            "peak_season": ["January", "February", "May"],
            "avoid_months": ["July", "August"],
            "summer": "Lush wildflower meadows and golf course (13°C to 24°C)",
            "monsoon": "Occasional rain, vibrant green carpets",
            "winter": "Deep powder snow (-6°C to 6°C), premier international skiing"
        }
    },
    {
        "name": "Pahalgam",
        "slug": "pahalgam",
        "state": "Jammu & Kashmir",
        "region": "Anantnag",
        "latitude": 34.0161,
        "longitude": 75.3150,
        "elevation_meters": 2130,
        "description": "The Valley of Shepherds at the confluence of the Lidder River and Sheshnag streams. Known for Betaab Valley, Aru Valley, Baisaran meadow, and base for Amarnath Yatra.",
        "short_description": "Valley of Shepherds surrounded by pine forests and trout streams.",
        "photos": [
            "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80",
            "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&q=80"
        ],
        "tags": ["adventure", "scenic", "summer", "family", "pilgrimage"],
        "seasonal_info": {
            "best_months": ["April", "May", "June", "September", "October"],
            "peak_season": ["May", "June"],
            "avoid_months": ["July", "August"],
            "summer": "Delightful (11°C to 25°C), Lidder river rafting & pony rides",
            "monsoon": "Light mountain showers, coincides with Amarnath Yatra",
            "winter": "Sub-zero (-4°C to 6°C), deep snow cover in Aru valley"
        }
    },
    {
        "name": "Sonamarg",
        "slug": "sonamarg",
        "state": "Jammu & Kashmir",
        "region": "Ganderbal",
        "latitude": 34.3028,
        "longitude": 75.2962,
        "elevation_meters": 2800,
        "description": "The Meadow of Gold, perched along the Sindh River. Famous for the Thajiwas Glacier, alpine trekking to Great Lakes, and the gateway to Ladakh over Zojila Pass.",
        "short_description": "Golden meadow gateway to Ladakh and Thajiwas Glacier.",
        "photos": [
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
            "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=800&q=80"
        ],
        "tags": ["adventure", "scenic", "summer", "trek"],
        "seasonal_info": {
            "best_months": ["May", "June", "July", "August", "September", "October"],
            "peak_season": ["June", "July"],
            "avoid_months": ["November", "December", "January", "February", "March"],
            "summer": "Green alpine pastures (10°C to 22°C), glacier visits",
            "monsoon": "Mild rainfall compared to plains",
            "winter": "Heavy snowfall closes highway; sub-zero (-10°C to 2°C)"
        }
    },
    {
        "name": "Jammu",
        "slug": "jammu",
        "state": "Jammu & Kashmir",
        "region": "Jammu",
        "latitude": 32.7266,
        "longitude": 74.8570,
        "elevation_meters": 327,
        "description": "The City of Temples and winter capital of J&K, situated on the Tawi River. Gateway for pilgrims heading to Mata Vaishno Devi shrine in Katra.",
        "short_description": "City of Temples and strategic gateway to Vaishno Devi and Kashmir.",
        "photos": [
            "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=800&q=80",
            "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=800&q=80"
        ],
        "tags": ["spiritual", "pilgrimage", "family", "cultural", "urban"],
        "seasonal_info": {
            "best_months": ["September", "October", "November", "February", "March", "April"],
            "peak_season": ["October", "March"],
            "avoid_months": ["May", "June"],
            "summer": "Very hot in plains (28°C to 42°C)",
            "monsoon": "Moderate to heavy rainfall",
            "winter": "Pleasant and cool (7°C to 20°C), ideal for pilgrimage"
        }
    },
    {
        "name": "Patnitop",
        "slug": "patnitop",
        "state": "Jammu & Kashmir",
        "region": "Udhampur",
        "latitude": 33.0933,
        "longitude": 75.3236,
        "elevation_meters": 2024,
        "description": "A hilltop resort situated on a plateau along the Jammu-Srinagar highway. Renowned for pine forests, paragliding at Sanasar, and snow sledding in winter.",
        "short_description": "Scenic plateau resort with cedar forests and winter snow play.",
        "photos": [
            "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&q=80",
            "https://images.unsplash.com/photo-1610715936287-6c2ad208cdbf?w=800&q=80"
        ],
        "tags": ["hill_station", "adventure", "winter", "snow", "family"],
        "seasonal_info": {
            "best_months": ["May", "June", "December", "January", "February"],
            "peak_season": ["June", "December"],
            "avoid_months": ["July", "August"],
            "summer": "Refreshing (14°C to 24°C)",
            "monsoon": "Lush mist and showers",
            "winter": "Snow-covered plateau (-2°C to 9°C), snow sports"
        }
    },
    {
        "name": "Doodhpathri",
        "slug": "doodhpathri",
        "state": "Jammu & Kashmir",
        "region": "Budgam",
        "latitude": 33.8445,
        "longitude": 74.5571,
        "elevation_meters": 2730,
        "description": "The Valley of Milk, a pristine bowl of rolling green pastures through which the Shaliganga stream cascades in foamy white rapids. An untouched paradise.",
        "short_description": "Pristine meadow valley with gushing mountain streams.",
        "photos": [
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
            "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=800&q=80"
        ],
        "tags": ["offbeat", "scenic", "summer", "peaceful", "nature"],
        "seasonal_info": {
            "best_months": ["May", "June", "July", "August", "September"],
            "peak_season": ["June", "July"],
            "avoid_months": ["December", "January", "February"],
            "summer": "Lush meadows with grazing flocks (12°C to 22°C)",
            "monsoon": "Rich green landscapes with occasional rain",
            "winter": "Heavy snow, road access restricted"
        }
    },
    {
        "name": "Gurez Valley",
        "slug": "gurez-valley",
        "state": "Jammu & Kashmir",
        "region": "Bandipora",
        "latitude": 34.6303,
        "longitude": 74.8263,
        "elevation_meters": 2400,
        "description": "An exquisite frontier valley along the Kishanganga river, guarded by the iconic pyramid-shaped Habba Khatoon peak. Home to the unique Dard-Shin ethnic culture.",
        "short_description": "Remote frontier valley with Habba Khatoon peak and ancient Dard heritage.",
        "photos": [
            "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80",
            "https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80"
        ],
        "tags": ["offbeat", "adventure", "scenic", "summer", "photography"],
        "seasonal_info": {
            "best_months": ["June", "July", "August", "September"],
            "peak_season": ["July", "August"],
            "avoid_months": ["November", "December", "January", "February", "March", "April"],
            "summer": "Pleasant and scenic (11°C to 23°C); Razdan Pass is open",
            "monsoon": "Mild rainfall in mountain shadow",
            "winter": "Cut off by heavy snow on Razdan Pass for up to 6 months"
        }
    },
    {
        "name": "Yusmarg",
        "slug": "yusmarg",
        "state": "Jammu & Kashmir",
        "region": "Budgam",
        "latitude": 33.8300,
        "longitude": 74.6600,
        "elevation_meters": 2396,
        "description": "The Meadow of Jesus, a quiet plateau surrounded by dense pine groves and towering Pir Panjal peaks. Starting point for treks to Nilnag Lake and Doodhganga river.",
        "short_description": "Serene meadow plateau beneath the snow-crowned Pir Panjal.",
        "photos": [
            "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&q=80",
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80"
        ],
        "tags": ["offbeat", "scenic", "peaceful", "summer", "nature"],
        "seasonal_info": {
            "best_months": ["April", "May", "June", "September", "October"],
            "peak_season": ["May", "June"],
            "avoid_months": ["January", "February"],
            "summer": "Green expansive meadows and cool breezes (13°C to 24°C)",
            "monsoon": "Crisp air with occasional light rains",
            "winter": "Blanketed in snow, quiet and serene"
        }
    }
]


async def seed():
    """Seed the database with all 29 initial destinations."""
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
        print(f"✅ Seeding finished: {inserted_count} inserted, {updated_count} updated (Total 29 destinations).")


if __name__ == "__main__":
    asyncio.run(seed())
