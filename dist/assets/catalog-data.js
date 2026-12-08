const products=[
{id:'p1',name:'Smartphone 8GB RAM, 128GB - Midnight Green',cat:'electronics',seller:'Nexus Gadgets',price:18490,old:21990,rating:4.8,reviews:214,tag:'Popular pick',stock:17,img:'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=700&q=82',desc:'A bright, reliable everyday smartphone with plenty of room for the photos, apps and little moments that matter.'},
{id:'p2',name:'Wireless Headphones with Soft Cushion Ear Pads',cat:'electronics',seller:'Sound Space BD',price:1290,old:1890,rating:4.6,reviews:86,tag:'Flash deal',stock:22,img:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=82',desc:'Comfortable over-ear headphones for commutes, playlists and quiet focus time.'},
{id:'p3',name:'Everyday Running Sneakers - Cloud Red',cat:'fashion',seller:'Step & Style',price:1690,old:2290,rating:4.7,reviews:132,tag:'Up to 25% off',stock:11,img:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=82',desc:'Lightweight everyday sneakers with a cushioned sole and a bold, bright finish.'},
{id:'p4',name:'Handwoven Cotton Saree - Terracotta Bloom',cat:'fashion',seller:'Rong Ghor',price:2450,old:2990,rating:4.9,reviews:73,tag:'Local favourite',stock:8,img:'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=82',desc:'A soft cotton drape inspired by the colours and patterns of everyday Bangladesh.'},
{id:'p5',name:'Minimal Table Lamp with Warm Ambient Light',cat:'home',seller:'Dwell & Co.',price:1780,old:2200,rating:4.5,reviews:59,tag:'Good design',stock:14,img:'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=82',desc:'A calm, warm glow for a bedside table or a small reading corner.'},
{id:'p6',name:'Classic Dial Everyday Watch - Stainless Steel',cat:'fashion',seller:'Time & Tide',price:2150,old:3200,rating:4.4,reviews:107,tag:'Save ৳1,050',stock:19,img:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=82',desc:'A clean, easy-to-wear watch with a brushed steel bracelet and a simple face.'},
{id:'p7',name:'Cotton Everyday Tote Bag - Natural Canvas',cat:'fashion',seller:'Little Loom',price:690,old:950,rating:4.7,reviews:48,tag:'Local seller',stock:31,img:'https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=700&q=82',desc:'A roomy reusable canvas tote for market mornings and everyday errands.'},
{id:'p8',name:'Compact Blender for Smoothies and Quick Prep',cat:'home',seller:'Kitchen Stories BD',price:2490,old:3190,rating:4.6,reviews:91,tag:'Kitchen pick',stock:9,img:'https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=700&q=82',desc:'A compact blender for fruit smoothies, quick sauces and small-batch kitchen prep.'},
{id:'p9',name:'Classic Sports Ball - Indoor & Outdoor Play',cat:'sports',seller:'Play Field',price:780,old:1050,rating:4.3,reviews:42,tag:'Weekend ready',stock:26,img:'https://images.unsplash.com/photo-1614632537423-1e6c2e7e0f43?auto=format&fit=crop&w=700&q=82',desc:'A durable all-round ball for friendly games in the park or courtyard.'},
{id:'p10',name:'Wooden Stacking Rings - Little Hands Play Set',cat:'kids',seller:'Tiny Joys',price:590,old:790,rating:4.8,reviews:37,tag:'Thoughtful toy',stock:12,img:'https://images.unsplash.com/photo-1599623560574-39d485900c95?auto=format&fit=crop&w=700&q=82',desc:'A colourful wooden stacking toy made for gentle, screen-free play.'},
{id:'p11',name:'Ceramic Pour-Over Coffee Dripper Set',cat:'home',seller:'Brew Room',price:1180,old:1490,rating:4.5,reviews:64,tag:'Slow mornings',stock:15,img:'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=82',desc:'A ceramic pour-over set for a slower, more thoughtful start to the day.'},
{id:'p12',name:'Fresh Pantry Gift Box - Everyday Essentials',cat:'grocery',seller:'Daily Basket',price:990,old:1190,rating:4.6,reviews:28,tag:'Pantry pick',stock:20,img:'https://images.unsplash.com/photo-1543168256-418811576931?auto=format&fit=crop&w=700&q=82',desc:'A curated box of everyday pantry staples from trusted local makers.'}

];
const catalogSpecs={
 electronics:{base:890,types:['Android smartphone 8GB / 128GB','True wireless earbuds','Fast USB-C wall charger','20,000mAh power bank','Fitness smartwatch','Foldable tablet stand','Portable Bluetooth speaker','Shockproof phone case','Desk ring light with tripod','Wireless keyboard and mouse set'],variants:['Everyday edition','Travel edition','Soft sand','Midnight color','Gift set'],sellers:['Nexus Gadgets','Sound Space BD','Tech Corner','Mobile Nest'],images:['https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=700&q=82','https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=82','https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=82']},
 fashion:{base:690,types:['Handwoven cotton saree','Everyday cotton kurta','Canvas market tote','Lightweight running sneakers','Structured crossbody bag','UV-protect sunglasses','Natural skincare set','Comfort walking sandals','Printed cotton scarf','Classic dial wristwatch'],variants:['Terracotta bloom','Weekend colors','Soft cotton','City edit','Festive edit'],sellers:['Rong Ghor','Step & Style','Little Loom','Time & Tide'],images:['https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=82','https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=82','https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=700&q=82']},
 home:{base:790,types:['Minimal ambient table lamp','Ceramic pour-over coffee set','Stackable pantry organizer','Cotton bedsheet set','Textured cushion cover pair','Non-stick cookware set','Compact smoothie blender','Handwoven floor rug','Botanical wall art print','Under-sink storage caddy'],variants:['Natural finish','Warm neutral','Family size','Space saver','Signature edition'],sellers:['Dwell & Co.','Kitchen Stories BD','Brew Room','Home Harbor'],images:['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=82','https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=82','https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=700&q=82']},
 grocery:{base:190,types:['Bangladesh spice box','Loose-leaf breakfast tea','Raw sundarban honey jar','Premium dates pack','Everyday masoor lentils','Local snacks sharing box','Cold-pressed mustard oil','Farmhouse ghee jar','Roasted nut and dry fruit mix','Weekend breakfast pantry pack'],variants:['Small pack','Family pack','Value bundle','Premium pick','Gift box'],sellers:['Daily Basket','Shonar Bangla Foods','Deshi Pantry','Morning Market'],images:['https://images.unsplash.com/photo-1543168256-418811576931?auto=format&fit=crop&w=700&q=82','https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=82','https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=700&q=82']},
 sports:{base:590,types:['Match-ready football','Non-slip yoga mat','Adjustable dumbbell pair','Cushioned running shoes','Resistance band set','Insulated sports water bottle','Lightweight gym duffel','Speed skipping rope','Badminton racket pair','Rechargeable cycling safety light'],variants:['Starter kit','Training edition','Weekend set','Pro series','Outdoor edition'],sellers:['Play Field','Active Days BD','Run Club','Court & Trail'],images:['https://images.unsplash.com/photo-1614632537423-1e6c2e7e0f43?auto=format&fit=crop&w=700&q=82','https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=700&q=82','https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=82']},
 kids:{base:390,types:['Wooden stacking rings toy','Colorful building blocks set','Bangla bedtime storybook','Soft plush animal friend','Kids school lunch box','Screen-free puzzle set','Cotton baby blanket','Washable jumbo crayons','Ride-on balance toy','Little explorer backpack'],variants:['Little learner','Playtime colors','Gift edition','Family favorite','Travel set'],sellers:['Tiny Joys','Little Learners','Play Patch','Kindred Kids'],images:['https://images.unsplash.com/photo-1599623560574-39d485900c95?auto=format&fit=crop&w=700&q=82','https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=700&q=82','https://images.unsplash.com/photo-1560961911-ba7ef651a56c?auto=format&fit=crop&w=700&q=82']}
};
let nextProductId=13;
for(const [cat,spec] of Object.entries(catalogSpecs)){
 const existing=products.filter(p=>p.cat===cat);let n=0;
 while(existing.length<50){const ti=n%spec.types.length,vi=Math.floor(n/spec.types.length),price=Math.round((spec.base+((n*137+ti*59)%(spec.base*2||1000)))/10)*10;
  const seller=spec.sellers[(n+ti)%spec.sellers.length],item={id:`p${nextProductId++}`,name:`${spec.types[ti]} - ${spec.variants[vi]}`,cat,seller,price,old:Math.ceil(price*1.24/10)*10,rating:Number((4.2+((n*7+ti)%8)/10).toFixed(1)),reviews:18+((n*19+ti*13)%284),tag:['Local pick','Good value','Popular pick','New find','Seller favourite'][n%5],stock:5+((n*11+ti)%47),img:spec.images[(n+ti)%spec.images.length],desc:`A customer favourite from ${seller}. Selected for quality, everyday usefulness and reliable delivery across Bangladesh.`};
  products.push(item);existing.push(item);n++;
 }
}
// Real, online product and lifestyle photography, grouped to match the
// catalog's ten core product types. The five listing variants share their
// base product photo, as they represent editions or bundles of that item.
const realProductPhotos={
 electronics:[
  'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=700&q=82',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=82',
  'https://images.unsplash.com/photo-1639521234037-8160317e81d9?auto=format&fit=crop&w=700&q=82',
  'https://images.unsplash.com/photo-1686165862794-3c2500e4db01?auto=format&fit=crop&w=700&q=82',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=82',
  'https://images.unsplash.com/photo-1589433379200-445f47abff1c?auto=format&fit=crop&w=700&q=82',
  'https://images.unsplash.com/photo-1621570549610-79caf7636afa?auto=format&fit=crop&w=700&q=82',
  'https://images.unsplash.com/photo-1740591526503-54ae91793a1a?auto=format&fit=crop&w=700&q=82',
  'https://images.unsplash.com/photo-1717839671154-77720d0aab5a?auto=format&fit=crop&w=700&q=82',
  'https://images.unsplash.com/photo-1691452194257-57e0f170c32e?auto=format&fit=crop&w=700&q=82'
 ],
 fashion:[
  'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=82',
  'https://suta.in/cdn/shop/files/WhichPhool_2.jpg?v=1697535833&width=900',
  'https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=700&q=82',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=82',
  'https://cdnp2.stackassets.com/99c386089b3117fa49646257e2f7cafa5ce25f67/store/c483e17cd9c68f90a167fc648f82812cfdedb9c2b8fdeee364f037a8d412/product_344721_product_shots5.jpg',
  'https://storage.googleapis.com/curateur-cms/media/2024/09/ae1346d9-shot-1-11016.jpg',
  'https://images.unsplash.com/photo-1695073621086-aa692bc32a3d?auto=format&fit=crop&w=700&q=82',
  'https://images.unsplash.com/photo-1706550630964-5e7bda0d7740?auto=format&fit=crop&w=700&q=82',
  'https://images.unsplash.com/photo-1728724794795-681832a6afd0?auto=format&fit=crop&w=700&q=82',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=82'
 ],
 home:[
  'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=82',
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=82',
  'https://www.ikea.com.hk/dairyfarm/hk/images/069/1406963_PE971319_S4.jpg',
  'https://cdn.mos.cms.futurecdn.net/3jMVZ2dmGDRwe4mNhnZeaZ.jpg',
  'https://www.ikea.com/images/a-collage-of-cushions-textiles-a-basket-and-a-lamp-on-a-wood-a1ce3c70aa62a495871f669814430547.jpg?f=xxxl',
  'https://workshopcoffee.com/cdn/shop/articles/Workshop_Coffee_x_Meyer_Key_Visual_16_9.jpg?v=1645009140&width=1200',
  'https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=700&q=82',
  'https://image-ikea.mncdn.com/urunler/2000_2000/PE971319.jpg',
  'https://shop.annam-gourmet.com/pub/media/wysiwyg/kitchen-utensils-annam-gourmet-1.jpg',
  'https://the-cozy-home.com/cdn/shop/collections/Tools_Accessories_1.jpg?v=1774593977'
 ],
 grocery:[
  'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=700&q=82',
  'https://nooreast.co.uk/collections/eastern-pantry.webp?v=1777883979',
  'https://www.kadts.com/cdn/shop/collections/EB94F379-92D4-45C0-A2FF-B84C2E8B4C1B.png?v=1780711594',
  'https://static.wixstatic.com/media/331804_b1897638f0504a82bf0c259d4fa18040~mv2.jpeg/v1/fill/w_980%2Ch_735%2Cal_c%2Cq_85%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/331804_b1897638f0504a82bf0c259d4fa18040~mv2.jpeg',
  'https://www.scoopwholefoods.ae/cdn/shop/files/a49adf4adfc52b988eb31e6dd2af7768_bea86378-c934-4046-9f56-113153735435.jpg?v=12218664883933525121',
  'https://gulforiginfoods.com/assets/1%20%2810%29-6iBZ5pFp.png',
  'https://assets.flowerstore.ph/public/tenantSG/app/assets/images/variant/600_mO3RhSHsTjMF0tzetORRJqRaq.webp',
  'https://cdn.shopify.com/s/files/1/0812/1378/4356/files/3_year_old_set_vehicles_backpack_result.webp?crop=center&height=1024&v=1776377153&width=1024',
  'https://kashmirorganicnuts.com/cdn/shop/files/newporductimagescombo04.jpg?v=1764591806',
  'https://images.unsplash.com/photo-1543168256-418811576931?auto=format&fit=crop&w=700&q=82'
 ],
 sports:[
  'https://wbsports.com.pk/cdn/shop/products/WBS0011-Black-and-White-Soccer-Ball-scaled-1.jpg?v=1697037249',
  'https://rightasrain.uwmedicine.org/sites/rar/files/styles/landscape_16x9_030000_1200x675_100/public/images/2022/2400x1360-Running-Nutrition.jpg?itok=DEbeaMy9',
  'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=700&q=82',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=82',
  'https://eshop.lrdist.com/cdn/shop/collections/weights-resistance-bands-weights-resistance-bands-lr-eshop.jpg?v=1782436504&width=1296',
  'https://rightasrain.uwmedicine.org/sites/rar/files/styles/landscape_16x9_030000_1200x675_100/public/images/2022/2400x1360-Running-Nutrition.jpg?itok=DEbeaMy9',
  'https://cdn.mos.cms.futurecdn.net/yACVdozo9oVybFf6AVGgV8-1986-80.jpg',
  'https://rightasrain.uwmedicine.org/sites/rar/files/styles/landscape_16x9_030000_1200x675_100/public/images/2022/2400x1360-Running-Nutrition.jpg?itok=DEbeaMy9',
  'https://images.squarespace-cdn.com/content/v1/670576e95986ba3d8c78567e/3639dd74-b0ca-4643-8b24-c53b579db9dd/Sunshadow%2BStudios%2B%7C%2BNutrition%2BCoach%2C%2BDiet%2BCoach%2C%2BCalifornia',
  'https://v.cdn.ww.com/media/system/cms/ch/sport_und_diabetes_desktop.jpg'
 ],
 kids:[
  'https://images.unsplash.com/photo-1599623560574-39d485900c95?auto=format&fit=crop&w=700&q=82',
  'https://cdn.shopify.com/s/files/1/0812/1378/4356/files/best_toys_for_2_year_old_girl.webp?v=1770869558',
  'https://www.damanwoo.com/shop/files/field_product_source/hoppi_mid_2.jpg',
  'https://cdn.shopify.com/s/files/1/0812/1378/4356/files/best_toys_for_1_year_old_girl.webp?crop=center&height=1024&v=1770869558&width=1024',
  'https://images.journeys.ca/images/products/1_890538_FS_ALT1.JPG',
  'https://www.dondersteenco.com/cdn/shop/files/3_year_old_set_vehicles_backpack_result.webp?crop=center&height=1024&v=1776377153&width=1024',
  'https://www.familidoo.com/cdn/shop/articles/4.png?v=1727171843',
  'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=700&q=82',
  'https://images.unsplash.com/photo-1560961911-ba7ef651a56c?auto=format&fit=crop&w=700&q=82',
  'https://images.squarespace-cdn.com/content/v1/5a5dbe4632601eb31977f947/1516107421133-MGGQGHCIW4PRIFLKHNBP/20171128_210958.jpg'
 ]
};
const seedPhotoTypes={p1:0,p2:1,p3:3,p4:0,p5:0,p6:9,p7:2,p8:6,p9:0,p10:0,p11:1,p12:9};
products.forEach(p=>{
 const spec=catalogSpecs[p.cat],baseName=p.name.toLowerCase().split(' - ')[0];
 let typeIndex=spec?.types.findIndex(type=>baseName.startsWith(type.toLowerCase()))??-1;
 if(typeIndex<0){
  const cues={electronics:[/smartphone|phone/,/headphone|earbud/,/charger/,/power bank/,/watch|fitness/,/tablet stand/,/speaker/,/phone case/,/ring light/,/keyboard/],fashion:[/saree/,/kurta/,/tote|canvas/,/sneaker|shoe/,/crossbody|bag/,/sunglass/,/skincare/,/sandal/,/scarf/,/watch/],home:[/lamp/,/coffee|dripper/,/organizer|storage/,/bedsheet/,/cushion/,/cookware/,/blender/,/rug/,/art/,/caddy/],grocery:[/spice/,/tea/,/honey/,/date/,/lentil/,/snack/,/oil/,/ghee/,/nut|fruit/,/pantry/],sports:[/ball|football/,/yoga/,/dumbbell/,/shoe/,/band/,/bottle/,/duffel/,/rope/,/badminton|racket/,/cycling|light/],kids:[/ring|toy/,/block/,/storybook|book/,/lunch box/,/puzzle/,/blanket/,/crayon/,/ride-on|balance/,/backpack/]};
  typeIndex=(cues[p.cat]||[]).findIndex(re=>re.test(baseName));
 }
 p.img=realProductPhotos[p.cat]?.[seedPhotoTypes[p.id]??Math.max(0,typeIndex)]||p.img;
});
window.haatlyAssignProductPhotos?.(products);
window.haatlyProducts=products;
