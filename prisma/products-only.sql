BEGIN;

INSERT INTO "Category" ("id", "name", "slug", "description", "image", "sortOrder", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Plants', 'plants', 'Living and preserved greenery chosen for shape, texture and presence.', '/brand/plant-fiddle-leaf.jpg', 0, '2026-11-17T13:15:51.600Z', '2026-11-17T13:15:51.600Z')
ON CONFLICT ("slug") DO UPDATE SET "name" = EXCLUDED."name", "description" = EXCLUDED."description", "image" = EXCLUDED."image", "sortOrder" = EXCLUDED."sortOrder", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Category" ("id", "name", "slug", "description", "image", "sortOrder", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Planters', 'planters', 'Hand-finished vessels in stone, fibreglass, plastic, wood and metal.', '/brand/planters-charcoal.jpg', 1, '2026-11-17T13:15:51.654Z', '2026-11-17T13:15:51.654Z')
ON CONFLICT ("slug") DO UPDATE SET "name" = EXCLUDED."name", "description" = EXCLUDED."description", "image" = EXCLUDED."image", "sortOrder" = EXCLUDED."sortOrder", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Category" ("id", "name", "slug", "description", "image", "sortOrder", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Vases', 'vases', 'Sculptural forms in ceramic, glass and plastic for stems and shelves.', '/brand/vases-glass.jpg', 2, '2026-11-17T13:15:51.741Z', '2026-11-17T13:15:51.741Z')
ON CONFLICT ("slug") DO UPDATE SET "name" = EXCLUDED."name", "description" = EXCLUDED."description", "image" = EXCLUDED."image", "sortOrder" = EXCLUDED."sortOrder", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Category" ("id", "name", "slug", "description", "image", "sortOrder", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Flowers', 'flowers', 'Lifelike and live arrangements with an easy, natural hand.', '/brand/flowers-pink.jpg', 3, '2026-11-17T13:15:51.797Z', '2026-11-17T13:15:51.797Z')
ON CONFLICT ("slug") DO UPDATE SET "name" = EXCLUDED."name", "description" = EXCLUDED."description", "image" = EXCLUDED."image", "sortOrder" = EXCLUDED."sortOrder", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Category" ("id", "name", "slug", "description", "image", "sortOrder", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Stones', 'stones', 'Pebbles, crystal stones and objects that bring quiet texture.', '/brand/decor-crystal-bowl.jpg', 4, '2026-11-17T13:15:51.853Z', '2026-11-17T13:15:51.853Z')
ON CONFLICT ("slug") DO UPDATE SET "name" = EXCLUDED."name", "description" = EXCLUDED."description", "image" = EXCLUDED."image", "sortOrder" = EXCLUDED."sortOrder", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Category" ("id", "name", "slug", "description", "image", "sortOrder", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Decor', 'decor', 'Clocks, candlelight, wall art and small artifacts with a story.', '/brand/decor-gold-leaves.jpg', 5, '2026-11-17T13:15:51.919Z', '2026-11-17T13:15:51.919Z')
ON CONFLICT ("slug") DO UPDATE SET "name" = EXCLUDED."name", "description" = EXCLUDED."description", "image" = EXCLUDED."image", "sortOrder" = EXCLUDED."sortOrder", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Category" ("id", "name", "slug", "description", "image", "sortOrder", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Rugs', 'rugs', 'Persian, Turkish and modern floor coverings to ground the room.', '/brand/hero-living.avif', 6, '2026-11-17T13:15:51.987Z', '2026-11-17T13:15:51.987Z')
ON CONFLICT ("slug") DO UPDATE SET "name" = EXCLUDED."name", "description" = EXCLUDED."description", "image" = EXCLUDED."image", "sortOrder" = EXCLUDED."sortOrder", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Category" ("id", "name", "slug", "description", "image", "sortOrder", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Furniture', 'furniture', 'Statement seating, tables, mirrors and storage for considered homes.', '/brand/furniture-sofa.jpg', 7, '2026-11-17T13:15:52.040Z', '2026-11-17T13:15:52.040Z')
ON CONFLICT ("slug") DO UPDATE SET "name" = EXCLUDED."name", "description" = EXCLUDED."description", "image" = EXCLUDED."image", "sortOrder" = EXCLUDED."sortOrder", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Faux Fiddle Leaf Fig Tree', 'faux-fiddle-leaf-fig-tree', 'MR-FAUX-FIDDLE-LE-001', 'Our best-selling faux fiddle leaf brings height and softness without the watering can. The broad, lightly glossed leaves are set on a natural-look trunk and arranged to catch light from every angle.

Recommended for living rooms, entryways and corners that need a little life. Comes in a weighted nursery pot; decorative planter sold separately.', 'A sculptural faux fig with broad leaves and a natural trunk.', 6850000, 8200000, 21, 5, 'M&R Botanicals', ARRAY['Artificial', 'Plants', 'Fiddle Leaf']::text[], TRUE, TRUE, (SELECT "id" FROM "Category" WHERE "slug" = 'plants'), '2026-11-17T13:15:52.089Z', '2026-11-17T15:49:05.337Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Areca Palm in Stone Pot', 'areca-palm-in-stone-pot', 'MR-ARECA-PALM-IN--002', 'An easy-going areca palm with fine, arching fronds, potted in a textured stone planter. It tolerates bright indirect light and brings instant softness to a bare corner.

Delivered potted and ready to place. Water when the top two inches of soil feel dry.', 'A soft, feathery palm ready to style straight out of the box.', 5400000, NULL, 18, 5, 'M&R Botanicals', ARRAY['Live', 'Plants', 'Palm']::text[], TRUE, TRUE, (SELECT "id" FROM "Category" WHERE "slug" = 'plants'), '2026-11-17T13:15:52.131Z', '2026-11-17T13:15:52.131Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Snake Plant', 'snake-plant', 'MR-SNAKE-PLANT-004', 'A clean, architectural snake plant with tall, variegated leaves. It is tolerant of low light and irregular watering, making it a generous gift for a first home.

Pot size may vary slightly. Plant arrives in a nursery pot ready for repotting.', 'Upright, sculptural leaves that suit almost any room.', 3850000, NULL, 26, 5, 'M&R Botanicals', ARRAY['Live', 'Plants']::text[], TRUE, FALSE, (SELECT "id" FROM "Category" WHERE "slug" = 'plants'), '2026-11-17T13:15:52.252Z', '2026-11-17T13:15:52.252Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Preserved Olive Tree', 'preserved-olive-tree', 'MR-PRESERVED-OLIV-005', 'A carefully shaped preserved olive tree with delicate silver-green leaves and a natural branching trunk. It brings Mediterranean calm to a bright corner without any of the upkeep.

Recommended indoors, away from direct heat. Decorative pot shown is not included.', 'A soft, silver-green tree with the quiet presence of the real thing.', 12800000, 14500000, 8, 5, 'M&R Botanicals', ARRAY['Artificial', 'Plants', 'Olive']::text[], TRUE, TRUE, (SELECT "id" FROM "Category" WHERE "slug" = 'plants'), '2026-11-17T13:15:52.308Z', '2026-11-17T13:15:52.308Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Mini Potted Fern', 'mini-potted-fern', 'MR-MINI-POTTED-FE-006', 'A compact preserved fern with finely cut fronds and a natural droop. It is just the thing for a bedside table, a kitchen shelf or a window that needs a little softness.

Wipe gently with a dry cloth to keep the leaves dust-free.', 'A small, textural fern for desks, shelves and bathrooms.', 2250000, NULL, 40, 5, 'M&R Botanicals', ARRAY['Artificial', 'Plants']::text[], TRUE, FALSE, (SELECT "id" FROM "Category" WHERE "slug" = 'plants'), '2026-11-17T13:15:52.364Z', '2026-11-17T13:15:52.364Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Ribbed Charcoal Planter', 'ribbed-charcoal-planter', 'MR-RIBBED-CHARCOA-007', 'A substantial planter with a fine vertical rib and a matte charcoal finish. The composite stone is lighter than it looks, making it easy to move when you feel like a change.

Fits a 20cm nursery pot. Suitable for indoor and covered outdoor use.', 'A generous, ribbed planter with a soft matte graphite finish.', 4650000, NULL, 20, 5, 'M&R Stoneworks', ARRAY['Fibre Stone', 'Planters', 'Ribbed']::text[], TRUE, TRUE, (SELECT "id" FROM "Category" WHERE "slug" = 'planters'), '2026-11-17T13:15:52.441Z', '2026-11-17T13:15:52.441Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Gold Fibreglass Planter', 'gold-fibreglass-planter', 'MR-GOLD-FIBREGLAS-008', 'A rounded fibreglass planter with a brushed gold finish, made for ferns, palms and leafy statement plants. The warm metallic surface pairs particularly well with deep greens and dark timber.

Fits a 22cm nursery pot. Lightweight and wipe-clean.', 'A warm metallic planter that lifts a quiet corner.', 5850000, NULL, 16, 5, 'M&R Stoneworks', ARRAY['Fibre Glass', 'Planters', 'Gold']::text[], TRUE, FALSE, (SELECT "id" FROM "Category" WHERE "slug" = 'planters'), '2026-11-17T13:15:52.497Z', '2026-11-17T13:15:52.497Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Concrete Pedestal Planter', 'concrete-pedestal-planter', 'MR-CONCRETE-PEDES-009', 'Raise a favourite plant to eye level with this pedestal planter in a soft concrete finish. The clean cylinder and subtle texture make it work equally well in a modern or more layered room.

Fits a 24cm nursery pot. Indoor use recommended.', 'A tall, architectural pedestal with a raw stone texture.', 7200000, NULL, 10, 5, 'M&R Stoneworks', ARRAY['Fibre Stone', 'Planters', 'Concrete']::text[], TRUE, FALSE, (SELECT "id" FROM "Category" WHERE "slug" = 'planters'), '2026-11-17T13:15:52.596Z', '2026-11-17T13:15:52.596Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Tall White Planter', 'tall-white-planter', 'MR-TALL-WHITE-PLA-010', 'A simple tall planter with a soft chalk-white finish and a gently tapered profile. The lightweight plastic construction makes it easy to move, while the matte surface keeps it looking considered.

Fits a 26cm nursery pot. Indoor use.', 'A quiet, floor-standing planter in a chalky white finish.', 4950000, NULL, 14, 5, 'M&R Stoneworks', ARRAY['Plastic', 'Planters', 'White']::text[], TRUE, FALSE, (SELECT "id" FROM "Category" WHERE "slug" = 'planters'), '2026-11-17T13:15:52.629Z', '2026-11-17T13:15:52.629Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Round White Planter', 'round-white-planter', 'MR-ROUND-WHITE-PL-011', 'A versatile round planter with a clean silhouette and a soft white finish. It suits herbs in the kitchen, a fern in the bathroom or a small olive on a console.

Fits a 16cm nursery pot. Wipe clean with a damp cloth.', 'A clean, rounded planter for smaller plants and herbs.', 3450000, NULL, 32, 5, 'M&R Stoneworks', ARRAY['Plastic', 'Planters', 'White']::text[], TRUE, FALSE, (SELECT "id" FROM "Category" WHERE "slug" = 'planters'), '2026-11-17T13:15:52.719Z', '2026-11-17T13:15:52.719Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Amber Glass Vase Trio', 'amber-glass-vase-trio', 'MR-AMBER-GLASS-VA-012', 'A trio of glass vases in graduated heights and warm amber tones. Use them as a single arrangement, or split them across shelves for a quieter, collected effect.

Set of three. Hand wash with care. Flowers not included.', 'Three warm amber vases designed to be styled together.', 3650000, NULL, 24, 5, 'M&R Glasshouse', ARRAY['Glass', 'Vases', 'Amber']::text[], TRUE, TRUE, (SELECT "id" FROM "Category" WHERE "slug" = 'vases'), '2026-11-17T13:15:52.796Z', '2026-11-17T13:15:52.796Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Blush Ceramic Vase', 'blush-ceramic-vase', 'MR-BLUSH-CERAMIC--013', 'A small but generous ceramic vase with a rounded body and a narrow neck. The chalky blush glaze works beautifully with dried stems, single branches or no flowers at all.

Hand-finished, so subtle variation in glaze is expected. Wipe clean only.', 'A softly rounded ceramic vase with a chalky blush glaze.', 2850000, NULL, 28, 5, 'M&R Ceramics', ARRAY['Ceramic', 'Vases', 'Blush']::text[], TRUE, FALSE, (SELECT "id" FROM "Category" WHERE "slug" = 'vases'), '2026-11-17T13:15:52.875Z', '2026-11-17T13:15:52.875Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Sculptural Vase Set', 'sculptural-vase-set', 'MR-SCULPTURAL-VAS-014', 'A pair of sculptural vases with irregular silhouettes and a soft, stone-like finish. They look as good empty on a shelf as they do holding a few considered stems.

Set of two. Each piece is hand-finished and therefore unique.', 'Two irregular ceramic forms with a soft stone finish.', 5200000, NULL, 12, 5, 'M&R Ceramics', ARRAY['Ceramic', 'Vases', 'Sculptural']::text[], TRUE, FALSE, (SELECT "id" FROM "Category" WHERE "slug" = 'vases'), '2026-11-17T13:15:52.930Z', '2026-11-17T13:15:52.930Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Blush Peony Arrangement', 'blush-peony-arrangement', 'MR-BLUSH-PEONY-AR-015', 'A generous arrangement of faux peonies with layered, softly ruffled blooms. The stems are wired for shaping, so you can open the arrangement up or keep it compact.

No watering required. Trim stems with wire cutters if needed. Vase not included.', 'Full, soft peonies in a palette of warm blush and cream.', 4450000, NULL, 24, 5, 'M&R Botanicals', ARRAY['Artificial', 'Flowers', 'Peony']::text[], TRUE, TRUE, (SELECT "id" FROM "Category" WHERE "slug" = 'flowers'), '2026-11-17T13:15:53.020Z', '2026-11-17T15:49:05.337Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'White Orchid Centerpiece', 'white-orchid-centerpiece', 'MR-WHITE-ORCHID-C-016', 'A lifelike white orchid with delicate petals and gently arching stems. It brings a formal but easy elegance to a dining table, entry console or bedside.

Indoor use. Keep away from direct sunlight and wipe leaves with a soft dry cloth.', 'A refined white orchid for dining tables and consoles.', 5750000, NULL, 15, 5, 'M&R Botanicals', ARRAY['Artificial', 'Flowers', 'Orchid']::text[], TRUE, FALSE, (SELECT "id" FROM "Category" WHERE "slug" = 'flowers'), '2026-11-17T13:15:53.063Z', '2026-11-17T13:15:53.063Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Crystal Decorative Bowl', 'crystal-decorative-bowl', 'MR-CRYSTAL-DECORA-017', 'A decorative crystal bowl with a faceted edge and a warm, honeyed sparkle. Fill it with small treasures, use it as a centrepiece, or simply let it catch the afternoon light.

Hand wash only. Each bowl has its own natural variation.', 'A faceted crystal bowl that catches and scatters light.', 4150000, NULL, 18, 5, 'M&R Objects', ARRAY['Crystal Stones', 'Stones', 'Crystal']::text[], TRUE, FALSE, (SELECT "id" FROM "Category" WHERE "slug" = 'stones'), '2026-11-17T13:15:53.132Z', '2026-11-17T13:15:53.132Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Sculptural Stone Object', 'sculptural-stone-object', 'MR-SCULPTURAL-STO-018', 'A quiet little object in a warm grey stone finish, with a soft cone silhouette that invites touch. It is the kind of piece that finishes a shelf without demanding attention.

Indoor use. Wipe clean with a dry cloth.', 'A small, tactile stone form for shelves and tables.', 2450000, NULL, 20, 5, 'M&R Objects', ARRAY['Regular Stones', 'Stones', 'Sculptural']::text[], TRUE, FALSE, (SELECT "id" FROM "Category" WHERE "slug" = 'stones'), '2026-11-17T13:15:53.207Z', '2026-11-17T13:15:53.207Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Gold Leaf Artifact', 'gold-leaf-artifact', 'MR-GOLD-LEAF-ARTI-019', 'A sculptural gold leaf, hand-finished and mounted on a slim stand. It brings a little warmth and movement to a console, bookshelf or desk.

Indoor use. Dust gently with a soft brush or dry cloth.', 'A burnished gold leaf sculpture on a simple stand.', 3250000, NULL, 17, 5, 'M&R Objects', ARRAY['Artifacts', 'Decor', 'Gold']::text[], TRUE, TRUE, (SELECT "id" FROM "Category" WHERE "slug" = 'decor'), '2026-11-17T13:15:53.273Z', '2026-11-17T13:15:53.273Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Vintage Car Sculpture', 'vintage-car-sculpture', 'MR-VINTAGE-CAR-SC-020', 'A decorative vintage car with a lightly aged gold finish. It makes a characterful gift and a nice small-scale contrast on a shelf of books and ceramics.

Indoor use. Wipe clean with a dry cloth.', 'A small, nostalgic car sculpture in an aged gold finish.', 2750000, NULL, 21, 5, 'M&R Objects', ARRAY['Artifacts', 'Decor', 'Vintage']::text[], TRUE, FALSE, (SELECT "id" FROM "Category" WHERE "slug" = 'decor'), '2026-11-17T13:15:53.373Z', '2026-11-17T13:15:53.373Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Brass Candlestick Pair', 'brass-candlestick-pair', 'MR-BRASS-CANDLEST-021', 'A pair of slim brass candlesticks with a softly aged finish. Use them together on a dining table or split them between a mantel and a bedside.

Fits standard taper candles. Brass will develop a natural patina over time.', 'Two slim brass candlesticks with a warm, lived-in finish.', 3850000, NULL, 19, 5, 'M&R Objects', ARRAY['Candle', 'Decor', 'Brass']::text[], TRUE, FALSE, (SELECT "id" FROM "Category" WHERE "slug" = 'decor'), '2026-11-17T13:15:53.490Z', '2026-11-17T13:15:53.490Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Gold Candle Holder', 'gold-candle-holder', 'MR-GOLD-CANDLE-HO-022', 'A compact gold candle holder with a clean, rounded base. It is made for a single taper candle and looks best in pairs, or scattered along a long table.

Fits standard taper candles. Wipe clean only.', 'A small gold holder for taper candles and quiet evenings.', 2150000, NULL, 35, 5, 'M&R Objects', ARRAY['Candle', 'Decor', 'Gold']::text[], TRUE, FALSE, (SELECT "id" FROM "Category" WHERE "slug" = 'decor'), '2026-11-17T13:15:53.597Z', '2026-11-17T13:15:53.597Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Silver Spiral Sculpture', 'silver-spiral-sculpture', 'MR-SILVER-SPIRAL--023', 'A small abstract sculpture in a bright silver finish, formed as an open spiral. It catches the light from different angles and brings a contemporary note to a traditional shelf.

Indoor use. Dust with a soft dry cloth.', 'A fluid silver spiral that adds movement to a still surface.', 2950000, NULL, 13, 5, 'M&R Objects', ARRAY['Artifacts', 'Decor', 'Silver']::text[], TRUE, FALSE, (SELECT "id" FROM "Category" WHERE "slug" = 'decor'), '2026-11-17T13:15:53.663Z', '2026-11-17T13:15:53.663Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Gold Wire Abstract', 'gold-wire-abstract', 'MR-GOLD-WIRE-ABST-024', 'A light and graphic decorative object made from a continuous line of gold wire. It works particularly well in front of books or a plain wall, where its negative space can breathe.

Indoor use. Handle with care and dust gently.', 'An airy gold wire object with a light, graphic line.', 2650000, NULL, 16, 5, 'M&R Objects', ARRAY['Artifacts', 'Decor', 'Gold']::text[], TRUE, FALSE, (SELECT "id" FROM "Category" WHERE "slug" = 'decor'), '2026-11-17T13:15:53.728Z', '2026-11-17T13:15:53.728Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Big Ben Desk Clock', 'big-ben-desk-clock', 'MR-BIG-BEN-DESK-C-025', 'A decorative desk clock with a warm metallic finish and a classic clock face. It brings a sense of occasion to a study, console or bedside table.

Quartz movement. Requires one AA battery (not included).', 'A stately desk clock inspired by the London landmark.', 4850000, 5600000, 9, 5, 'M&R Objects', ARRAY['Clocks', 'Decor', 'Desk']::text[], TRUE, TRUE, (SELECT "id" FROM "Category" WHERE "slug" = 'decor'), '2026-11-17T13:15:53.795Z', '2026-11-17T13:15:53.795Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

INSERT INTO "Product" ("id", "name", "slug", "sku", "description", "shortDescription", "price", "compareAtPrice", "stock", "lowStockThreshold", "brand", "tags", "isActive", "isFeatured", "categoryId", "createdAt", "updatedAt")
VALUES (md5(random()::text || clock_timestamp()::text), 'Motorcycle Table Clock', 'motorcycle-table-clock', 'MR-MOTORCYCLE-TAB-026', 'A table clock built around a miniature motorcycle silhouette. It is a good gift for the person who has everything, and a nice small surprise on a desk or shelf.

Quartz movement. Requires one AA battery (not included).', 'A small motorcycle clock with a playful, vintage spirit.', 3650000, NULL, 10, 5, 'M&R Objects', ARRAY['Clocks', 'Decor', 'Vintage']::text[], TRUE, FALSE, (SELECT "id" FROM "Category" WHERE "slug" = 'decor'), '2026-11-17T13:15:53.895Z', '2026-11-17T19:28:49.301Z')
ON CONFLICT ("sku") DO UPDATE SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "shortDescription" = EXCLUDED."shortDescription", "price" = EXCLUDED."price", "compareAtPrice" = EXCLUDED."compareAtPrice", "stock" = EXCLUDED."stock", "lowStockThreshold" = EXCLUDED."lowStockThreshold", "brand" = EXCLUDED."brand", "tags" = EXCLUDED."tags", "isActive" = EXCLUDED."isActive", "isFeatured" = EXCLUDED."isFeatured", "categoryId" = EXCLUDED."categoryId", "updatedAt" = EXCLUDED."updatedAt";

DELETE FROM "ProductImage" WHERE "productId" IN (SELECT "id" FROM "Product" WHERE "sku" IN ('MR-FAUX-FIDDLE-LE-001', 'MR-ARECA-PALM-IN--002', 'MR-SNAKE-PLANT-004', 'MR-PRESERVED-OLIV-005', 'MR-MINI-POTTED-FE-006', 'MR-RIBBED-CHARCOA-007', 'MR-GOLD-FIBREGLAS-008', 'MR-CONCRETE-PEDES-009', 'MR-TALL-WHITE-PLA-010', 'MR-ROUND-WHITE-PL-011', 'MR-AMBER-GLASS-VA-012', 'MR-BLUSH-CERAMIC--013', 'MR-SCULPTURAL-VAS-014', 'MR-BLUSH-PEONY-AR-015', 'MR-WHITE-ORCHID-C-016', 'MR-CRYSTAL-DECORA-017', 'MR-SCULPTURAL-STO-018', 'MR-GOLD-LEAF-ARTI-019', 'MR-VINTAGE-CAR-SC-020', 'MR-BRASS-CANDLEST-021', 'MR-GOLD-CANDLE-HO-022', 'MR-SILVER-SPIRAL--023', 'MR-GOLD-WIRE-ABST-024', 'MR-BIG-BEN-DESK-C-025', 'MR-MOTORCYCLE-TAB-026'));

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-FAUX-FIDDLE-LE-001'), '/brand/plant-fiddle-leaf.jpg', 'Faux Fiddle Leaf Fig Tree — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-ARECA-PALM-IN--002'), '/brand/plant-areca-palm.jpg', 'Areca Palm in Stone Pot — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-SNAKE-PLANT-004'), '/brand/plant-snake.jpg', 'Snake Plant — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-PRESERVED-OLIV-005'), '/brand/plant-tree.jpg', 'Preserved Olive Tree — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-MINI-POTTED-FE-006'), '/brand/plant-white-pot.jpg', 'Mini Potted Fern — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-RIBBED-CHARCOA-007'), '/brand/planters-charcoal.jpg', 'Ribbed Charcoal Planter — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-GOLD-FIBREGLAS-008'), '/brand/planter-gold.jpg', 'Gold Fibreglass Planter — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-CONCRETE-PEDES-009'), '/brand/planter-concrete.jpg', 'Concrete Pedestal Planter — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-TALL-WHITE-PLA-010'), '/brand/planter-white-tall.jpg', 'Tall White Planter — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-ROUND-WHITE-PL-011'), '/brand/plant-white-planter.png', 'Round White Planter — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-AMBER-GLASS-VA-012'), '/brand/vases-glass.jpg', 'Amber Glass Vase Trio — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-BLUSH-CERAMIC--013'), '/brand/vase-pink-flowers.jpg', 'Blush Ceramic Vase — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-SCULPTURAL-VAS-014'), '/brand/vases-shelf.jpg', 'Sculptural Vase Set — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-BLUSH-PEONY-AR-015'), '/brand/flowers-pink.jpg', 'Blush Peony Arrangement — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-WHITE-ORCHID-C-016'), '/brand/flowers-white.jpg', 'White Orchid Centerpiece — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-CRYSTAL-DECORA-017'), '/brand/decor-crystal-bowl.jpg', 'Crystal Decorative Bowl — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-SCULPTURAL-STO-018'), '/brand/decor-grey-cone.jpg', 'Sculptural Stone Object — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-GOLD-LEAF-ARTI-019'), '/brand/decor-gold-leaves.jpg', 'Gold Leaf Artifact — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-VINTAGE-CAR-SC-020'), '/brand/decor-gold-car.jpg', 'Vintage Car Sculpture — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-BRASS-CANDLEST-021'), '/brand/decor-candlesticks.jpg', 'Brass Candlestick Pair — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-GOLD-CANDLE-HO-022'), '/brand/decor-gold-candle-holder.jpg', 'Gold Candle Holder — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-SILVER-SPIRAL--023'), '/brand/decor-silver-spiral.jpg', 'Silver Spiral Sculpture — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-GOLD-WIRE-ABST-024'), '/brand/decor-gold-wire.jpg', 'Gold Wire Abstract — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-BIG-BEN-DESK-C-025'), '/brand/decor-bigben-clock.jpg', 'Big Ben Desk Clock — image 1', 0);

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "position")
VALUES (md5(random()::text || clock_timestamp()::text), (SELECT "id" FROM "Product" WHERE "sku" = 'MR-MOTORCYCLE-TAB-026'), '/brand/decor-motorcycle-clock.jpg', 'Motorcycle Table Clock — image 1', 0);

COMMIT;
