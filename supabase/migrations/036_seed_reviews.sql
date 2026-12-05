-- Seed the three static testimonials into the reviews table so they're managed from admin
INSERT INTO reviews (order_number, customer_name, customer_email, country, rating, review_text, is_published)
VALUES
  ('SEED-001', 'Anna Kowalska', 'anna@example.com', 'Warsaw, Poland', 5,
   'The Scandinavian chest is absolutely stunning. The ash wood grain is beautiful and the leather straps feel so premium. It''s the centerpiece of our bedroom now.',
   true),
  ('SEED-002', 'Marcus Schmidt', 'marcus@example.com', 'Munich, Germany', 5,
   'We ordered the Heritage collection in oak for our anniversary. The carved details are breathtaking — you can feel every hour of handwork. Worth every penny.',
   true),
  ('SEED-003', 'Erik Lindgren', 'erik@example.com', 'Stockholm, Sweden', 5,
   'I use the Dark Walnut chest as a wine storage in our living room. Guests always ask about it. The quality is incredible — solid, heavy, real craftsmanship.',
   true);
