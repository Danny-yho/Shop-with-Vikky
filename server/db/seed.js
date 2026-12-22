const bcrypt = require('bcryptjs');
const db = require('./index');

async function seed() {

const categories = [
  ['Dresses', 'dresses', 'Easy-to-wear dresses for everyday plans and special moments.'],
  ['Tops', 'tops', 'Polished tops to style your way.'],
  ['Skirts', 'skirts', 'Feminine skirts made for day-to-night dressing.'],
  ['Two-Piece Sets', 'two-piece-sets', 'Coordinated sets that make getting dressed easy.'],
  ['Jumpsuits', 'jumpsuits', 'One-piece statements with a confident fit.'],
  ['Bags & Accessories', 'bags-accessories', 'Finishing touches for a complete look.'],
  ['Ankara/Native Wear', 'ankara-native-wear', 'Contemporary Nigerian-inspired styles.'],
  ['Footwear', 'footwear', 'Statement shoes for every occasion.'],
  ['Perfumes', 'perfumes', 'Signature fragrances for every mood and occasion.']
];
const legacySlugs = [
  'amara-structured-tote', 'luxe-mini-crossbody', 'nia-evening-clutch', 'sculpted-hoop-earrings',
  'pearl-drop-earrings', 'celeste-layered-necklace', 'ari-signet-ring', 'zara-satin-midi-dress',
  'mira-tailored-blazer', 'lola-knit-coord-set', 'dara-pleated-skirt', 'classic-silk-scarf',
  'everyday-leather-belt', 'oversized-luxe-sunglasses', 'vikky-signature-watch', 'velvet-matte-lip-kit',
  'glow-ritual-gift-set', 'soft-touch-makeup-pouch'
];
const bestSellerSlugs = ['nia-occasion-maxi','zara-everyday-shirt-dress','amara-mini-shoulder-bag','pearl-evening-clutch'];
const products = [
  ['Amara Wrap Midi Dress', 'amara-wrap-midi-dress', 'Dresses', 'A flattering wrap-front midi with a softly defined waist.', 38500, 12, 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80', ['XS','S','M','L','XL'], ['Violet','Black'], 1, 1, 0],
  ['Lagos Day-to-Night Dress', 'lagos-day-to-night-dress', 'Dresses', 'A versatile dress that feels as good at brunch as it does at dinner.', 42000, 8, 'https://images.unsplash.com/photo-1572804013427-4d7ca7268217?auto=format&fit=crop&w=900&q=80', ['XS','S','M','L','XL'], ['Wine','Black'], 1, 1, 0],
  ['Nia Occasion Maxi', 'nia-occasion-maxi', 'Dresses', 'A graceful full-length silhouette for celebrations and evenings.', 56500, 7, 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=80', ['XS','S','M','L','XL'], ['Purple','Emerald'], 1, 0, 1],
  ['Zara Everyday Shirt Dress', 'zara-everyday-shirt-dress', 'Dresses', 'A relaxed shirt dress with an easy, polished fit.', 34500, 10, 'https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&w=900&q=80', ['XS','S','M','L','XL','XXL'], ['Cream','Blue'], 0, 0, 0],
  ['Velvet Evening Top', 'velvet-evening-top', 'Tops', 'A rich statement top that pairs beautifully with tailored bottoms.', 18500, 20, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80', ['XS','S','M','L','XL'], ['Black','Purple'], 1, 1, 0],
  ['Sade Soft Blouse', 'sade-soft-blouse', 'Tops', 'A soft, feminine blouse designed for effortless styling.', 22000, 13, 'https://images.unsplash.com/photo-1564257577-6a4c6f7a7a5f?auto=format&fit=crop&w=900&q=80', ['XS','S','M','L','XL'], ['Ivory','Lavender'], 0, 0, 0],
  ['Vikky Statement Shirt', 'vikky-statement-shirt', 'Tops', 'A relaxed statement shirt with a flattering drape.', 24500, 9, 'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=900&q=80', ['XS','S','M','L','XL'], ['White','Lilac'], 0, 0, 0],
  ['Ayo Pleated Midi Skirt', 'ayo-pleated-midi-skirt', 'Skirts', 'A fluid pleated skirt that moves beautifully from desk to dinner.', 28500, 9, 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=900&q=80', ['XS','S','M','L','XL'], ['Lavender','Black'], 1, 1, 0],
  ['Dara Classic Pencil Skirt', 'dara-classic-pencil-skirt', 'Skirts', 'A clean, comfortable pencil skirt with a refined silhouette.', 24500, 12, '/images/tiktok-yellow-look.avif', ['XS','S','M','L','XL'], ['Black','Wine'], 0, 0, 0],
  ['Lola Knit Two-Piece', 'lola-knit-two-piece', 'Two-Piece Sets', 'A coordinating knit set for an instantly put-together look.', 48500, 10, '/images/vikky-knit-set.jpg', ['XS','S','M','L','XL'], ['Cream','Purple'], 1, 1, 0],
  ['Weekend Co-ord Set', 'weekend-coord-set', 'Two-Piece Sets', 'An easy matching set for relaxed weekends and travel days.', 42500, 11, 'https://images.unsplash.com/photo-1566206091558-7f218b696731?auto=format&fit=crop&w=900&q=80', ['XS','S','M','L','XL','XXL'], ['Rose','Olive'], 0, 0, 0],
  ['Zuri Satin Jumpsuit', 'zuri-satin-jumpsuit', 'Jumpsuits', 'A sleek one-piece with a flattering waist and elegant finish.', 46500, 6, 'https://images.unsplash.com/photo-1568251188392-ae32fbee7c6d?auto=format&fit=crop&w=900&q=80', ['XS','S','M','L','XL'], ['Wine','Black'], 1, 1, 0],
  ['Chioma Tailored Jumpsuit', 'chioma-tailored-jumpsuit', 'Jumpsuits', 'A tailored jumpsuit made for confident, effortless dressing.', 52000, 5, '/images/tiktok-dress.avif', ['XS','S','M','L','XL'], ['Purple','Navy'], 0, 0, 0],
  ['Nneka Ankara Midi', 'nneka-ankara-midi', 'Ankara/Native Wear', 'A modern Ankara-inspired midi celebrating expressive prints.', 39500, 14, 'https://images.unsplash.com/photo-1589156288859-f0cb0d82b065?auto=format&fit=crop&w=900&q=80', ['XS','S','M','L','XL','XXL'], ['Mixed print'], 1, 1, 0],
  ['Adire Everyday Set', 'adire-everyday-set', 'Ankara/Native Wear', 'A relaxed native-inspired set with contemporary proportions.', 44000, 8, '/images/tiktok-two-piece.avif', ['XS','S','M','L','XL'], ['Indigo'], 0, 0, 0],
  ['Amara Mini Shoulder Bag', 'amara-mini-shoulder-bag', 'Bags & Accessories', 'A compact shoulder bag to finish your everyday look.', 28500, 15, 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80', ['One Size'], ['Purple','Black'], 0, 0, 1],
  ['Vikky Satin Head Scarf', 'vikky-satin-head-scarf', 'Bags & Accessories', 'A soft satin scarf that adds a polished finishing touch.', 12500, 22, 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=900&q=80', ['One Size'], ['Lavender','Rose'], 0, 0, 0],
  ['Pearl Evening Clutch', 'pearl-evening-clutch', 'Bags & Accessories', 'A refined clutch for celebrations and special evenings.', 32000, 7, 'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=900&q=80', ['One Size'], ['Pearl','Black'], 0, 0, 1],
  ['Red Vikky Sneaker', 'red-vikky-sneaker', 'Footwear', 'A vivid red everyday sneaker for standout casual styling.', 15000, 15, '/images/vikky-red-shoe.jpg', ['36','37','38','39','40','41','42'], ['Red'], 1, 1, 0],
  ['Floral Platform Heel', 'floral-platform-heel', 'Footwear', 'A colourful floral platform heel with a confident silhouette.', 11000, 10, '/images/vikky-platform-shoe.jpg', ['36','37','38','39','40','41'], ['Blue','Floral'], 1, 1, 0],
  ['Vikky Red Shoulder Bag', 'vikky-red-shoulder-bag', 'Bags & Accessories', 'A polished red shoulder bag that completes a statement look.', 16500, 12, '/images/vikky-red-bag.jpg', ['One Size'], ['Red'], 1, 1, 0],
  ['Classic Heeled Mule', 'classic-heeled-mule', 'Footwear', 'An elegant heeled mule for dressing up simple outfits.', 26500, 8, '/images/vikky-blue-heel.jpg', ['36','37','38','39','40','41'], ['Blue','Red'], 0, 0, 0],
  ['Vikky African Skin Top', 'vikky-african-skin-top', 'Tops', 'A relaxed statement top styled for warm, confident everyday looks.', 10500, 20, '/images/vikky-native-set.jpg', ['XS','S','M','L','XL','XXL'], ['White','Black'], 1, 1, 0]
];

  await db.initDb();
  await db.withTransaction(async (tx) => {
    for (const row of categories) {
      await tx.query('INSERT INTO categories (name, slug, description) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', row);
    }
    const categoryImages = [
      ['dresses', '/images/catalog/gown-1.jpeg'],
      ['tops', '/images/catalog/top-1.jpeg'],
      ['skirts', '/images/catalog/skirt-1.jpeg'],
      ['two-piece-sets', '/images/catalog/two-piece-1.jpeg'],
      ['jumpsuits', '/images/catalog/jumpsuit-1.jpeg'],
      ['bags-accessories', '/images/catalog/bag-1.jpeg'],
      ['ankara-native-wear', '/images/catalog/native-1.jpeg'],
      ['footwear', '/images/catalog/footwear-1.jpeg'],
      ['perfumes', '/images/catalog/perfume-1.jpg']
    ];
    for (const [slug, imageUrl] of categoryImages) {
      await tx.query("UPDATE categories SET image_url=$1 WHERE slug=$2 AND (image_url IS NULL OR image_url='')", [imageUrl, slug]);
    }
    const categorySlugByName = {
      Dresses: 'dresses',
      Tops: 'tops',
      Skirts: 'skirts',
      'Two-Piece Sets': 'two-piece-sets',
      Jumpsuits: 'jumpsuits',
      'Bags & Accessories': 'bags-accessories',
      'Ankara/Native Wear': 'ankara-native-wear',
      Footwear: 'footwear',
      Perfumes: 'perfumes'
    };
    const categoryId = async (name) => {
      let category = await tx.one('SELECT id FROM categories WHERE LOWER(name) = LOWER($1)', [name]);
      if (!category) {
        category = await tx.one(
          'INSERT INTO categories (name, slug) VALUES ($1, $2) ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name RETURNING id',
          [name, categorySlugByName[name] || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')]
        );
      }
      return category.id;
    };
    const migrationKey = 'fashion_catalog_v1';
    const migrated = await tx.one('SELECT value FROM settings WHERE key=$1', [migrationKey]);
    if (!migrated) {
      for (let index = 0; index < products.length; index += 1) {
        const [name, slug, category, description, price, stock, imageUrl, sizes, colors, featured, newArrival, bestSeller] = products[index];
        const existing = await tx.one('SELECT id FROM products WHERE slug=$1', [legacySlugs[index]]);
        const categoryRowId = await categoryId(category);
        if (existing) {
          await tx.query(`UPDATE products SET category_id=$1, name=$2, slug=$3, description=$4, price=$5,
            stock=$6, image_url=$7, sizes=$8, colors=$9, featured=$10, new_arrival=$11, best_seller=$12, updated_at=NOW()
            WHERE id=$13`, [categoryRowId, name, slug, description, price, stock, imageUrl,
            JSON.stringify(sizes), JSON.stringify(colors), featured, newArrival, bestSeller, existing.id]);
        } else {
          await tx.query(`INSERT INTO products
            (category_id, name, slug, description, price, stock, image_url, sizes, colors, featured, new_arrival, best_seller)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            ON CONFLICT (slug) DO NOTHING`, [categoryRowId, name, slug, description, price, stock, imageUrl,
            JSON.stringify(sizes), JSON.stringify(colors), featured, newArrival, bestSeller]);
        }
      }
      await tx.query('INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING', [migrationKey, 'done']);
      await tx.query(`DELETE FROM categories WHERE slug IN ('handbags','jewelry','womenswear','accessories','beauty')
        AND NOT EXISTS (SELECT 1 FROM products WHERE products.category_id=categories.id)`);
    } else {
      for (const [name, slug, category, description, price, stock, imageUrl, sizes, colors, featured, newArrival, bestSeller] of products) {
        await tx.query(`INSERT INTO products
          (category_id, name, slug, description, price, stock, image_url, sizes, colors, featured, new_arrival, best_seller)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
          ON CONFLICT (slug) DO NOTHING`, [await categoryId(category), name, slug, description, price, stock, imageUrl,
          JSON.stringify(sizes), JSON.stringify(colors), featured, newArrival, bestSeller]);
      }
    }
    const bestSellerMigration = 'fashion_catalog_v2';
    if (!(await tx.one('SELECT value FROM settings WHERE key=$1', [bestSellerMigration]))) {
      const seededSlugs = products.map((product) => product[1]);
      const params = [...bestSellerSlugs, ...seededSlugs];
      const bestPlaceholders = bestSellerSlugs.map((_, index) => `$${index + 1}`).join(',');
      const seededPlaceholders = seededSlugs.map((_, index) => `$${bestSellerSlugs.length + index + 1}`).join(',');
      await tx.query(`UPDATE products SET best_seller=CASE WHEN slug IN (${bestPlaceholders}) THEN 1 ELSE 0 END
        WHERE slug IN (${seededPlaceholders})`, params);
      await tx.query('INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING', [bestSellerMigration, 'done']);
    }
    const flagMigration = 'fashion_catalog_v3';
    if (!(await tx.one('SELECT value FROM settings WHERE key=$1', [flagMigration]))) {
      for (const product of products) {
        await tx.query('UPDATE products SET featured=$1, new_arrival=$2, best_seller=$3 WHERE slug=$4', [product[9], product[10], product[11], product[1]]);
      }
      await tx.query('INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING', [flagMigration, 'done']);
    }
    const variantMigration = 'fashion_catalog_v4';
    if (!(await tx.one('SELECT value FROM settings WHERE key=$1', [variantMigration]))) {
      for (const product of products) {
        await tx.query('UPDATE products SET sizes=$1, colors=$2 WHERE slug=$3', [JSON.stringify(product[7]), JSON.stringify(product[8]), product[1]]);
      }
      await tx.query('INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING', [variantMigration, 'done']);
    }

    const catalogImageMigration = 'vikky_catalog_images_v1';
    if (!(await tx.one('SELECT value FROM settings WHERE key=$1', [catalogImageMigration]))) {
      const catalogGroups = [
        ['Dresses', 'dresses', 'gown', [2, 3, 4, 5, 6], ['.jpeg']],
        ['Tops', 'tops', 'top', [2, 3, 4], ['.jpeg']],
        ['Skirts', 'skirts', 'skirt', [2, 3, 4, 5, 6, 7, 8], ['.jpg']],
        ['Two-Piece Sets', 'two-piece-sets', 'two-piece', [2, 3, 4, 5, 6, 7, 8], ['.jpeg']],
        ['Jumpsuits', 'jumpsuits', 'jumpsuit', [2, 3, 4, 5, 6], ['.jpg', '.jpeg']],
        ['Bags & Accessories', 'bags-accessories', 'bag', [2, 3, 4, 5, 6, 7], ['.jpeg']],
        ['Ankara/Native Wear', 'ankara-native-wear', 'native', [2, 3, 4, 5, 6, 7], ['.jpg']],
        ['Footwear', 'footwear', 'footwear', [2, 3, 4, 5, 6, 7], ['.jpeg']],
        ['Perfumes', 'perfumes', 'perfume', [2, 3, 4, 6, 7, 8, 9, 10, 11, 12], ['.jpg', '.jpeg']]
      ];
      const coverNames = {
        dresses: 'gown-1.jpeg',
        tops: 'top-1.jpeg',
        skirts: 'skirt-1.jpeg',
        'two-piece-sets': 'two-piece-1.jpeg',
        jumpsuits: 'jumpsuit-1.jpeg',
        'bags-accessories': 'bag-1.jpeg',
        'ankara-native-wear': 'native-1.jpeg',
        footwear: 'footwear-1.jpeg',
        perfumes: 'perfume-1.jpg'
      };
      for (const [name, slug, prefix, numbers, extensions] of catalogGroups) {
        const categoryId = (await tx.one('SELECT id FROM categories WHERE slug=$1', [slug]))?.id
          || (await tx.one('SELECT id FROM categories WHERE LOWER(name)=LOWER($1)', [name]))?.id;
        if (!categoryId) continue;
        await tx.query('UPDATE categories SET image_url=$1 WHERE id=$2',
          [`/images/catalog/${coverNames[slug]}`, categoryId]);
        const existing = await tx.many('SELECT id, slug FROM products WHERE category_id=$1 ORDER BY id', [categoryId]);
        for (let index = 0; index < numbers.length; index += 1) {
          const number = numbers[index];
          const extension = extensions.find((item) => item === '.jpeg' && number <= 12)
            || extensions[0];
          let imageUrl;
          if (prefix === 'jumpsuit' && number === 2) imageUrl = `/images/catalog/${prefix}-${number}.jpg`;
          else if (prefix === 'jumpsuit') imageUrl = number === 3
            ? `/images/catalog/${prefix}-3.jpeg`
            : `/images/catalog/${prefix}-${number}.jpg`;
          else if (prefix === 'perfume') imageUrl = [9, 10, 11, 12].includes(number)
            ? `/images/catalog/${prefix}-${number}.jpeg`
            : `/images/catalog/${prefix}-${number}.jpg`;
          else imageUrl = `/images/catalog/${prefix}-${number}${extension}`;

          if (existing[index]) {
            await tx.query('UPDATE products SET image_url=$1, updated_at=NOW() WHERE id=$2',
              [imageUrl, existing[index].id]);
          } else {
            const productSlug = `${prefix}-style-${number}`;
            await tx.query(`INSERT INTO products
              (category_id, name, slug, description, price, image_url, sizes, colors, stock, active, featured, new_arrival, best_seller)
              VALUES ($1, $2, $3, $4, $5, $6, '["One Size"]', '["As shown"]', 10, 1, 0, 0, 0)
              ON CONFLICT (slug) DO UPDATE SET category_id=EXCLUDED.category_id, image_url=EXCLUDED.image_url, updated_at=NOW()`,
              [categoryId, `${name} Style ${number}`, productSlug, `${name} style ${number}.`, 25000, imageUrl]);
          }
        }
      }
      await tx.query('INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING',
        [catalogImageMigration, 'done']);
    }

    for (const [, slug, , , price, , imageUrl] of products) {
      await tx.query(`UPDATE products SET
        image_url=CASE WHEN image_url LIKE '/images/catalog/%' THEN image_url ELSE $1 END,
        price=CASE WHEN image_url LIKE '/images/catalog/%' THEN price ELSE $2 END
        WHERE slug=$3`, [imageUrl, price, slug]);
    }

    const productCatalogMigration = 'vikky_catalog_products_v7';
    if (!(await tx.one('SELECT value FROM settings WHERE key=$1', [productCatalogMigration]))) {
      const catalog = {
        dresses: {
          sizes: ['S', 'M', 'L', 'XL'],
          items: [
            ['gown-1.jpeg', 'Sienna Stripe Bodycon Midi Gown', 48900, 'A sleeveless bodycon midi gown with bold vertical stripes in red, blue, green and white, finished with a simple round neckline.'],
            ['gown-2.jpeg', 'Ruby Curve Occasion Gown', 43900, 'A polished occasion silhouette shown in vivid red, black and white options, designed for confident day-to-night dressing.'],
            ['gown-3.jpeg', 'Sage and Rose Midi Gown', 46900, 'A flowing formal look pairing soft sage tones with a striking rose-red accent for celebrations and special dinners.'],
            ['gown-4.jpeg', 'Lilac Bloom Ombre Maxi Gown', 52750, 'A pastel ombre gown with a fitted bodice and sweeping lilac-pink skirt for weddings and elegant events.'],
            ['gown-5.jpeg', 'Sapphire Ruched Mini Gown', 36750, 'A short, fitted blue occasion dress with a sleeveless cut that works well for parties and nights out.'],
            ['gown-6.jpeg', 'Rose Tiered Ruffle Maxi Gown', 58900, 'A blush-pink full-length gown with cascading ruffles and a romantic, voluminous shape for formal occasions.']
          ]
        },
        tops: {
          sizes: ['S', 'M', 'L', 'XL'],
          items: [
            ['top-1.jpeg', 'Cobalt Ruffle Peplum Blouse', 28900, 'A bright cobalt blouse with a sculpted peplum hem and layered ruffle details; pair it with tailored trousers or a pencil skirt.'],
            ['top-2.jpeg', 'Lilac Fitted Long-Sleeve Top', 22750, 'A simple lilac long-sleeve top with a close, comfortable fit for easy everyday outfits.'],
            ['top-3.jpeg', 'Sky Blue Bow-Collar Peplum Blouse', 24900, 'A sky-blue button-front blouse with a statement bow collar and scalloped peplum hem for a playful polished look.'],
            ['top-4.jpeg', 'Number 23 Graphic Tee', 14500, 'A white T-shirt with pink trim and a bold Los Angeles 23 graphic, styled casually with jeans.']
          ]
        },
        skirts: {
          sizes: ['S', 'M', 'L', 'XL'],
          items: [
            ['skirt-1.jpeg', 'Bright Bloom Ankara Maxi Skirt', 27900, 'A flowing full-length skirt shown in a mix of bold floral Ankara prints, bringing colour and movement to simple tops.'],
            ['skirt-2.jpg', 'Sunburst Ankara Maxi Skirt', 23500, 'A vivid yellow-and-orange patterned maxi skirt with a lively wax-print look and an easy flowing shape.'],
            ['skirt-3.jpg', 'Silver Pleated Tiered Maxi Skirt', 26700, 'A silver-grey maxi skirt with soft vertical pleats and tiered volume for dressy occasions.'],
            ['skirt-4.jpg', 'Indigo Mosaic Wrap Skirt', 24250, 'A blue wrap-style skirt accented with orange geometric motifs and a fluid swaying hem.'],
            ['skirt-5.jpg', 'Midnight Floral Maxi Skirt', 22950, 'A dark, full-length skirt scattered with colourful floral details for understated day-to-evening outfits.'],
            ['skirt-6.jpg', 'Vibrant Ankara Circle Skirt', 25900, 'A flared skirt in a lively mix of Ankara patterns, designed to add colour and movement to a plain blouse.'],
            ['skirt-7.jpg', 'Lemon Garden High-Low Skirt', 22250, 'A sunshine-yellow skirt with green accents and a flowing high-low hem that stands out with a simple top.'],
            ['skirt-8.jpg', 'Noir Abstract Print Midi Skirt', 23750, 'A black statement skirt with an abstract multicolour print and a clean, easy-to-style silhouette.']
          ]
        },
        'two-piece-sets': {
          sizes: ['S', 'M', 'L', 'XL'],
          items: [
            ['two-piece-1.jpeg', 'Vibrant Ankara Co-ord Set', 49750, 'A coordinated Ankara look with a statement printed top and matching skirt, made for celebrations and standout weekends.'],
            ['two-piece-2.jpeg', 'Soft Pastel Shirt and Trouser Set', 45800, 'A matching set in soft blush and blue tones, pairing a relaxed shirt with easy, flowing trousers.'],
            ['two-piece-3.jpeg', 'Scarlet Relaxed Co-ord Set', 45600, 'A vivid scarlet two-piece with a relaxed top and matching wide-leg bottoms for a confident coordinated look.'],
            ['two-piece-4.jpeg', 'Ruby Wide-Leg Co-ord Set', 46400, 'A striking red matching outfit with a longline top and fluid trousers for polished statement dressing.'],
            ['two-piece-5.jpeg', 'Golden Mustard Tunic Set', 49500, 'A mustard-yellow tunic and matching bottoms with a modest, relaxed cut and a richly textured finish.'],
            ['two-piece-6.jpeg', 'Cloud Blue Wide-Leg Set', 46750, 'A light-blue matching set with a relaxed shirt and flowy wide-leg trousers for easy weekend dressing.'],
            ['two-piece-7.jpeg', 'Blue Breeze Lounge Co-ord', 44750, 'A soft sky-blue co-ord with an easy top and relaxed matching pants for comfortable everyday wear.'],
            ['two-piece-8.jpeg', 'Mocha Draped Trouser Set', 44250, 'A deep mocha outfit pairing a draped long-sleeve top with matching trousers for a sleek, comfortable look.']
          ]
        },
        jumpsuits: {
          sizes: ['S', 'M', 'L', 'XL'],
          items: [
            ['jumpsuit-1.jpeg', 'Noir and Emerald Jumpsuit Collection', 42350, 'A preview of sleek one-piece looks, from classic black silhouettes to a standout emerald style with a confident evening feel.'],
            ['jumpsuit-2.jpg', 'Noir Sleeveless Wide-Leg Jumpsuit', 38350, 'A black sleeveless jumpsuit with a fitted upper half and relaxed full-length legs for clean, versatile styling.'],
            ['jumpsuit-3.jpeg', 'Emerald One-Shoulder Jumpsuit', 46500, 'A deep-green one-shoulder jumpsuit with a defined waist and flowing trousers for evening occasions.'],
            ['jumpsuit-4.jpg', 'Black Utility Belted Jumpsuit', 42900, 'A short-sleeve black jumpsuit with a softly cinched waist and streamlined shape for a polished everyday look.'],
            ['jumpsuit-5.jpg', 'Sleek Zip-Front Jumpsuit', 44150, 'A tailored black one-piece with long sleeves and a front detail, balancing a sharp fit with easy wear.'],
            ['jumpsuit-6.jpg', 'Midnight Tailored Jumpsuit', 39750, 'A sleeveless black jumpsuit with a clean, fitted shape and full-length legs for day-to-night styling.']
          ]
        },
        'bags-accessories': {
          sizes: ['One Size'],
          items: [
            ['bag-1.jpeg', 'Vikky Mini Structured Handbag', 32900, 'A colourful edit of compact structured handbags with neat handles and shoulder straps, sized for everyday essentials.'],
            ['bag-2.jpeg', 'Marigold Mini Shoulder Bag', 28950, 'A bright yellow mini shoulder bag with a decorative front clasp and compact space for daily essentials.'],
            ['bag-3.jpeg', 'Jewel-Tone Top-Handle Bag', 35750, 'A two-tone top-handle bag in rich burgundy and golden yellow, finished with a neat flap closure.'],
            ['bag-4.jpeg', 'Cherry Quilted Chain Bag', 38900, 'A red quilted mini bag with a polished clasp and chain strap to finish evening outfits.'],
            ['bag-5.jpeg', 'Everyday Mini Crossbody Bag', 28250, 'A selection of compact shoulder and crossbody bags in bright and neutral colours for daily essentials.'],
            ['bag-6.jpeg', 'Color Pop Mini Satchel', 29750, 'A playful assortment of mini satchels with structured shapes and vivid colours for easy everyday styling.'],
            ['bag-7.jpeg', 'Luxe Gift-Ready Handbag', 34500, 'A gift-ready display of elegant handbags in soft and classic tones, with compact styles for special occasions.']
          ]
        },
        'ankara-native-wear': {
          sizes: ['S', 'M', 'L', 'XL'],
          items: [
            ['native-1.jpeg', 'Abeni Mixed-Print Native Set', 57500, 'A coordinated native look blending vivid woven-inspired prints, with a longline silhouette made for celebrations.'],
            ['native-2.jpg', 'Jade Adire Maxi Dress', 48750, 'A flowing pale-green adire-inspired maxi with subtle print accents and an easy, elegant drape.'],
            ['native-3.jpg', 'Rose-Striped Native Maxi Gown', 53250, 'A full-length rose-pink native gown with fine vertical stripes, a dark patterned front panel, and wide sleeves for a distinctive traditional look.'],
            ['native-4.jpg', 'Sunset Ankara Kimono Set', 49850, 'A vivid orange and indigo printed set with a statement longline layer and coordinated details.'],
            ['native-5.jpg', 'Indigo Regal Print Agbada', 58950, 'A blue patterned agbada-inspired look with a flowing, dramatic shape and coordinated styling.'],
            ['native-6.jpg', 'Amethyst Ankara Maxi Gown', 56500, 'A full-length purple-and-multicolour Ankara gown with bold print and a softly shaped silhouette.'],
            ['native-7.jpg', 'Multicolor Ankara Wrap Gown', 54850, 'A vibrant full-length native gown with layered multicolour prints and an easy statement-making fit.']
          ]
        },
        footwear: {
          sizes: ['36', '37', '38', '39', '40', '41'],
          items: [
            ['footwear-1.jpeg', 'Bronze Strappy Block-Heel Sandal', 31500, 'A bronze open-toe sandal with slender straps and a steady block heel for dressy occasions.'],
            ['footwear-2.jpeg', 'Classic Ankle-Strap Stiletto', 28750, 'A timeless open-toe heel with delicate ankle straps and a slim profile for evening wear.'],
            ['footwear-3.jpeg', 'Color Pop Slingback Heel', 27650, 'A playful edit of pointed and slingback heels in bright colours to bring a polished finish to outfits.'],
            ['footwear-4.jpeg', 'Crystal Accent Evening Sandal', 30950, 'An embellished evening sandal with delicate straps and sparkling accents for celebrations.'],
            ['footwear-5.jpeg', 'Everyday Comfort Clog', 18500, 'A lightweight slip-on clog with a roomy fit and easy-clean finish for casual daily wear.'],
            ['footwear-6.jpeg', 'Soft Rose Platform Slide', 16500, 'A cushioned pink slide with a raised sole for easy comfort around town or at home.'],
            ['footwear-7.jpeg', 'Everyday Platform Sandal', 24750, 'A chunky platform sandal with a supportive sole and easy slip-on style for everyday outfits.']
          ]
        },
        perfumes: {
          sizes: ['One Size'],
          items: [
            ['perfume-1.jpg', 'Amber Elixir Eau de Parfum', 35500, 'A warm amber-toned fragrance in a sculptural glass bottle, suited to evening wear and special occasions.'],
            ['perfume-2.jpg', 'Sculpted Duo Fragrance Set', 32750, 'A pair of bold, sculpted fragrances presented together for gifting or a versatile scent wardrobe.'],
            ['perfume-3.jpg', 'Rose Blush Eau de Parfum', 31950, 'A feminine pink-bottled fragrance with a soft floral impression for everyday wear.'],
            ['perfume-4.jpg', 'Noir Velvet Eau de Parfum', 39450, 'A deep-toned fragrance in an ornate bottle for a rich, evening-ready finish.'],
            ['perfume-6.jpg', 'Ruby Rose Fragrance Gift Set', 42500, 'A red-toned fragrance gift set arranged for a thoughtful present or special occasion.'],
            ['perfume-7.jpg', 'Ocean Mist Eau de Parfum', 36250, 'A fresh blue-bottled fragrance with a crisp, cool character for daily wear.'],
            ['perfume-8.jpg', '24K Gold Signature Fragrance', 44500, 'A gold-accented fragrance selection with a luxe presentation for gifting and evening use.'],
            ['perfume-9.jpeg', 'Fresh Guard Body Spray', 8500, 'A practical body-spray bundle in fresh scents for a light fragrance top-up through the day.'],
            ['perfume-10.jpeg', 'Midnight Duo Fragrance Pair', 29500, 'A pair of dark, sophisticated fragrances packaged together for sharing or alternating scents.'],
            ['perfume-11.jpeg', 'Sweet Escape Body Mist Set', 18950, 'A colourful set of lightweight body mists for refreshing, easy-to-layer everyday fragrance.'],
            ['perfume-12.jpeg', 'Mini Perfume Discovery Set', 24850, 'A compact assortment of mini fragrances that makes it easy to sample several scents or give as a gift.']
          ]
        }
      };
      for (const [slug, group] of Object.entries(catalog)) {
        const category = await tx.one('SELECT id FROM categories WHERE slug=$1', [slug]);
        if (!category) throw new Error(`Catalog category not found: ${slug}`);
        await tx.query('UPDATE categories SET image_url=$1 WHERE id=$2',
          [`/images/catalog/${group.items[0][0]}`, category.id]);
        for (let index = 0; index < group.items.length; index += 1) {
          const [filename, name, price, description] = group.items[index];
          const imageUrl = `/images/catalog/${filename}`;
          let existing = await tx.one('SELECT id FROM products WHERE image_url=$1 ORDER BY id LIMIT 1', [imageUrl]);
          if (!existing && index === 0) {
            existing = await tx.one(`SELECT id FROM products
              WHERE category_id=$1 AND image_url NOT LIKE '/images/catalog/%' ORDER BY id LIMIT 1`, [category.id]);
          }
          if (existing) {
            await tx.query(`UPDATE products SET category_id=$1, name=$2, price=$3, description=$4,
              featured=CASE WHEN $5 THEN 1 ELSE featured END,
              created_at=CASE WHEN $5 THEN NOW() ELSE created_at END, updated_at=NOW() WHERE id=$6`,
            [category.id, name, price, description, index === 0, existing.id]);
          } else {
            const productSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            await tx.query(`INSERT INTO products
              (category_id, name, slug, description, price, image_url, sizes, colors, stock, active, featured, new_arrival, best_seller)
              VALUES ($1, $2, $3, $4, $5, $6, $7, '["As shown"]', 10, 1, $8, 0, 0)`,
            [category.id, name, productSlug, description, price, imageUrl, JSON.stringify(group.sizes), Number(index === 0)]);
          }
        }
      }
      await tx.query('INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING',
        [productCatalogMigration, 'done']);
    }

    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password || password.length < 12) {
      throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) before seeding');
    }
    const adminExists = await tx.one('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [email]);
    if (!adminExists) {
      await tx.query('INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)', [
        process.env.ADMIN_NAME || 'Shop Administrator', email, bcrypt.hashSync(password, 12)
      ]);
    }
    const defaults = [
      ['store_name', 'Shop with Vikky'],
      ['currency', 'NGN'],
      ['contact_email', email],
      ['shipping_fee', '5500'],
      ['delivery_fee_default', '5500'],
      ['delivery_fee_lagos', '3500'],
      ['free_delivery_threshold', '50000'],
      ['announcement', '“Style you love, delivered quickly and reliably.”']
    ];
    for (const row of defaults) {
      await tx.query('INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING', row);
    }
  });
  const count = await db.one('SELECT COUNT(*)::int AS count FROM products');
  console.log(`Seed complete: ${count.count} products.`);
}

seed().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => db.close());
