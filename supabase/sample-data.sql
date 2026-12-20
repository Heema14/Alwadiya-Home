-- بيانات تجريبية للفحص فقط (مش عروض حقيقية)
insert into public.listings (title, deal_type, property_type, price, price_period, area_m2, governorate, neighborhood)
values
  ('تجربة: أرض سكنية', 'sale', 'land', 90000, null, 1500, 'gaza', 'الرمال'),
  ('تجربة: شقة للإيجار', 'rent', 'apartment', 250, 'month', 140, 'middle', 'النصيرات');

-- لحذفها بعدين:
-- delete from public.listings where title like 'تجربة:%';
