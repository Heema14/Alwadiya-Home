-- شغّله مرة وحدة إذا كنت شغلت schema.sql القديم قبل هالتعديل
alter table public.settings add column if not exists phone_number text not null default '0599455515';
alter table public.settings alter column whatsapp_number set default '970566455515';

update public.settings
set whatsapp_number = '970566455515',
    phone_number    = '0599455515'
where id = 1;
