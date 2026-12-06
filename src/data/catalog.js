const p = (id, name, detail, price, mins) => ({ id, name, detail, price, mins });

export const CATEGORIES = [
  { id: 'cleaning', name: 'Home cleaning', icon: 'Sparkles', tone: 'violet' },
  { id: 'vehicles', name: 'Car & bike care', icon: 'Car', tone: 'sun' },
  { id: 'laundry', name: 'Laundry & ironing', icon: 'Shirt', tone: 'ink' },
  { id: 'kitchen', name: 'Cooking & kitchen', icon: 'ChefHat', tone: 'violet' },
  { id: 'beauty', name: 'Beauty at home', icon: 'Scissors', tone: 'sun' },
  { id: 'care', name: 'Care & learning', icon: 'Baby', tone: 'ink' },
  { id: 'home', name: 'Home extras', icon: 'Sprout', tone: 'violet' },
];

export const INITIAL_SERVICES = [
  { slug: 'deep-home-cleaning', name: 'Deep home cleaning', category: 'cleaning', active: true, packages: [p('2bed', '1 to 2 bedrooms', 'Up to 1,000 sq ft', 7000, 240), p('3bed', '3 bedrooms', 'Up to 1,800 sq ft', 9500, 330), p('4bed', '4+ bedrooms', 'Up to 3,000 sq ft', 13500, 450)] },
  { slug: 'hourly-help', name: 'Hourly house help', category: 'cleaning', active: true, packages: [p('2h', '2 hours', 'Quick tidy and dishes', 1100, 120), p('4h', '4 hours', 'Rooms, kitchen and mopping', 2000, 240), p('8h', 'Full day', '8 hours with a lunch break', 3600, 480)] },
  { slug: 'bathroom-cleaning', name: 'Bathroom cleaning', category: 'cleaning', active: true, packages: [p('1', '1 bathroom', 'About 45 minutes', 900, 45), p('2', '2 bathrooms', 'About 80 minutes', 1700, 80), p('3', '3 bathrooms', 'About 2 hours', 2400, 120)] },
  { slug: 'kitchen-cleaning', name: 'Kitchen cleaning', category: 'cleaning', active: true, packages: [p('basic', 'Standard clean', 'Surfaces, stove and sink', 1900, 120), p('deep', 'Deep clean', 'Includes inside of cabinets', 3600, 210)] },
  { slug: 'sofa-carpet-cleaning', name: 'Sofa & carpet cleaning', category: 'cleaning', active: true, packages: [p('sofa3', '3 seater sofa', 'Fabric or velvet', 2600, 75), p('sofa5', '5 seater sofa', 'Fabric or velvet', 3900, 110), p('carpet', 'Carpet, 6 x 9 ft', 'Per carpet', 1800, 60)] },
  { slug: 'window-balcony-cleaning', name: 'Window & balcony cleaning', category: 'cleaning', active: true, packages: [p('small', 'Up to 4 windows', 'Plus one balcony', 1800, 90), p('large', 'Up to 10 windows', 'Plus balcony and lounge door', 3400, 160)] },
  { slug: 'fridge-cleaning', name: 'Fridge cleaning', category: 'cleaning', active: true, packages: [p('single', 'Single door', 'Up to 350 L', 1200, 50), p('double', 'Double door', 'Over 350 L', 1700, 70)] },
  { slug: 'fan-cleaning', name: 'Fan & light cleaning', category: 'cleaning', active: true, packages: [p('3', '3 fans', 'Ceiling or exhaust', 800, 40), p('6', '6 fans', 'Ceiling or exhaust', 1400, 70)] },
  { slug: 'car-wash', name: 'Car wash at home', category: 'vehicles', active: true, packages: [p('ext', 'Exterior wash', 'Foam wash, dry and tyre shine', 1200, 45), p('both', 'Exterior + interior', 'Adds mats, seats and dash', 2200, 80), p('full', 'Full foam + wax', 'Adds hand wax and glass polish', 3600, 120)] },
  { slug: 'car-interior-detailing', name: 'Car interior detailing', category: 'vehicles', active: true, packages: [p('sedan', 'Sedan or hatchback', 'About 3 hours', 6500, 180), p('suv', 'SUV or van', 'About 4 hours', 8500, 240)] },
  { slug: 'bike-wash', name: 'Bike wash', category: 'vehicles', active: true, packages: [p('basic', 'Basic wash', 'Body, wheels and dry', 400, 20), p('chain', 'Wash + chain lube', 'Adds chain degrease and lube', 700, 35), p('polish', 'Wash + polish', 'Adds body polish', 1200, 50)] },
  { slug: 'vehicle-cover-and-polish', name: 'Wax & ceramic top-up', category: 'vehicles', active: true, packages: [p('bike', 'Bike', 'Wax and trim', 1500, 60), p('car', 'Car', 'Wax or spray ceramic', 4500, 150)] },
  { slug: 'laundry', name: 'Laundry wash & fold', category: 'laundry', active: true, packages: [p('5kg', 'Up to 5 kg', 'Everyday clothes', 900, 30), p('10kg', 'Up to 10 kg', 'Everyday clothes', 1600, 30), p('bed', 'Bedding set', 'Sheets, covers and pillowcases', 1100, 30)] },
  { slug: 'ironing', name: 'Ironing & folding', category: 'laundry', active: true, packages: [p('10', '10 pieces', 'Shirts, trousers, kameez', 500, 60), p('25', '25 pieces', 'Shirts, trousers, kameez', 1100, 140), p('formal', 'Formal and heavy wear', 'Suits, sherwani, abaya (5 pieces)', 1200, 90)] },
  { slug: 'curtain-bedding-wash', name: 'Curtain & quilt wash', category: 'laundry', active: true, packages: [p('curt', 'Curtains, per window set', 'Up to 3 panels', 700, 30), p('quilt', 'Quilt or razai', 'Single or double', 1300, 30)] },
  { slug: 'wardrobe-organising', name: 'Wardrobe organising', category: 'laundry', active: true, packages: [p('one', 'One wardrobe', 'About 3 hours', 2800, 180), p('two', 'Two wardrobes', 'About 5 hours', 4800, 300)] },
  { slug: 'home-cook', name: 'Home cook', category: 'kitchen', active: true, packages: [p('one', 'One meal', 'Lunch or dinner for up to 5', 1000, 90), p('two', 'Two meals', 'Lunch and dinner for up to 5', 1800, 170), p('big', 'Large family meal', 'Up to 10 people', 2400, 150)] },
  { slug: 'roti-making', name: 'Fresh roti & paratha', category: 'kitchen', active: true, packages: [p('20', '20 pieces', 'Roti or paratha', 600, 45), p('40', '40 pieces', 'Roti or paratha', 1100, 80)] },
  { slug: 'weekly-meal-prep', name: 'Weekly meal prep', category: 'kitchen', active: true, packages: [p('4', '4 dishes', 'About 8 portions each', 4500, 240), p('6', '6 dishes', 'About 8 portions each', 6500, 330)] },
  { slug: 'party-kitchen-help', name: 'Party kitchen help', category: 'kitchen', active: true, packages: [p('4h', '4 hours, one helper', 'Gatherings up to 15', 2400, 240), p('6h', '6 hours, two helpers', 'Gatherings up to 40', 6500, 360)] },
  { slug: 'utensil-washing', name: 'Utensil washing', category: 'kitchen', active: true, packages: [p('1h', 'Up to 1 hour', 'Regular household load', 600, 60), p('2h', 'Up to 2 hours', 'After a gathering', 1100, 120)] },
  { slug: 'salon-at-home', name: 'Salon at home', category: 'beauty', active: true, packages: [p('basic', 'Threading + facial', 'Eyebrows, upper lip and basic facial', 2400, 75), p('glow', 'Full glow package', 'Facial, mani-pedi and threading', 5200, 160), p('hair', 'Haircut + blow dry', 'Wash, cut and style', 2800, 75)] },
  { slug: 'party-makeup', name: 'Party & bridal makeup', category: 'beauty', active: true, packages: [p('party', 'Party makeup', 'Makeup and simple hair', 6000, 120), p('bridal', 'Bridal makeup', 'Full bridal with hair and dupatta set', 35000, 240), p('trial', 'Bridal trial', 'Look test before the day', 8000, 120)] },
  { slug: 'mehndi', name: 'Mehndi artist', category: 'beauty', active: true, packages: [p('simple', 'Simple, both hands', 'Palm or back', 1500, 45), p('full', 'Full hands and feet', 'Detailed design', 5500, 150), p('bridal', 'Bridal, hands and feet', 'Full coverage to elbows', 12000, 240)] },
  { slug: 'massage', name: 'Relaxing massage', category: 'beauty', active: true, packages: [p('60', '60 minutes', 'Back, neck and shoulders', 3500, 60), p('90', '90 minutes', 'Full body', 5000, 90)] },
  { slug: 'baby-sitter', name: 'Baby sitter', category: 'care', active: true, packages: [p('4h', '4 hours', 'One child', 1600, 240), p('8h', '8 hours', 'One child', 2900, 480), p('night', 'Overnight', 'Up to 10 hours', 4500, 600)] },
  { slug: 'elder-care', name: 'Elder care companion', category: 'care', active: true, packages: [p('4h', '4 hours', 'Companion visit', 1800, 240), p('8h', '8 hours', 'Day shift', 3200, 480)] },
  { slug: 'home-tutor', name: 'Home tutor', category: 'care', active: true, packages: [p('wk', '5 sessions', 'One week, 1 hour each', 2500, 60), p('mo', '20 sessions', 'One month, 1 hour each', 8500, 60)] },
  { slug: 'pet-grooming', name: 'Pet grooming', category: 'care', active: true, packages: [p('cat', 'Cat', 'Bath and brush', 2200, 60), p('dog-s', 'Small dog', 'Bath, brush and nails', 2800, 75), p('dog-l', 'Large dog', 'Bath, brush and nails', 4200, 120)] },
  { slug: 'plant-care', name: 'Plant care', category: 'home', active: true, packages: [p('s', 'Up to 10 plants', 'One visit', 1500, 90), p('l', 'Up to 25 plants', 'One visit', 3000, 180)] },
  { slug: 'packing-unpacking', name: 'Packing & unpacking', category: 'home', active: true, packages: [p('1', 'One room', 'Pack or unpack', 2500, 180), p('home', 'Whole home', '2 to 3 bedrooms, 2 helpers', 12000, 480)] },
  { slug: 'festive-deep-clean', name: 'Eid & Ramzan deep clean', category: 'home', active: true, packages: [p('2bed', '1 to 2 bedrooms', 'Two pros, about 4 hours', 9500, 240), p('3bed', '3 bedrooms', 'Two pros, about 6 hours', 13000, 360)] },
  { slug: 'tailoring-alteration', name: 'Stitching & alteration', category: 'home', active: true, packages: [p('alt', 'Alteration, per piece', 'Hem, take-in or zip', 600, 30), p('suit', 'Suit stitching', 'Kameez shalwar, 3 to 5 days', 2800, 30)] },
  { slug: 'party-cleanup', name: 'After-party clean up', category: 'home', active: true, packages: [p('s', 'Small gathering', 'Up to 15 guests', 2800, 150), p('l', 'Large gathering', 'Up to 50 guests, 2 helpers', 7000, 240)] },
];

export const INITIAL_CITIES = [
  { id: 'islamabad', name: 'Islamabad', status: 'Live', areas: ['F-6', 'F-7', 'F-8', 'F-10', 'F-11', 'G-9', 'G-10', 'G-11', 'G-13', 'E-11', 'I-8', 'I-10', 'PWD', 'Bahria Town', 'DHA', 'Chak Shahzad'] },
  { id: 'rawalpindi', name: 'Rawalpindi', status: 'Live', areas: ['Saddar', 'Satellite Town', 'Chaklala', 'Bahria Town', 'DHA', 'Westridge', 'Adiala Road'] },
  { id: 'lahore', name: 'Lahore', status: 'Next', areas: ['DHA', 'Gulberg', 'Johar Town', 'Model Town', 'Bahria Town', 'Askari'] },
  { id: 'karachi', name: 'Karachi', status: 'Next', areas: ['DHA', 'Clifton', 'Gulshan-e-Iqbal', 'North Nazimabad', 'PECHS', 'Gulistan-e-Jauhar'] },
  { id: 'peshawar', name: 'Peshawar', status: 'Waitlist', areas: ['University Town', 'Hayatabad', 'Saddar'] },
  { id: 'faisalabad', name: 'Faisalabad', status: 'Waitlist', areas: ['Peoples Colony', 'Madina Town', 'Satiana Road'] },
  { id: 'multan', name: 'Multan', status: 'Waitlist', areas: ['Cantt', 'Gulgasht', 'Bosan Road'] },
];

export const BOOKING_STATUSES = [
  { id: 'pending', label: 'Pending review', tone: 'sun' },
  { id: 'confirmed', label: 'Confirmed', tone: 'violet' },
  { id: 'assigned', label: 'Pro assigned', tone: 'info' },
  { id: 'in_progress', label: 'In progress', tone: 'ink' },
  { id: 'completed', label: 'Completed', tone: 'ok' },
  { id: 'cancelled', label: 'Cancelled', tone: 'coral' },
];

export const PAYMENT_METHODS = ['Cash on service', 'JazzCash', 'Easypaisa', 'Card'];
