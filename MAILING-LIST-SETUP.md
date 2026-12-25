# Sunnah With Zaibi — Mailing List Setup

## Malik ka aik step (Supabase SQL Editor mein chalana hai)
Supabase project `shared-upload` kholein > SQL Editor > ye SQL chala dein:

```sql
create table if not exists public.mailing_subscribers (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 2 and 80),
  email text not null unique check (email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  language text,
  source text default 'sunnah-with-zaibi-app',
  subscribed boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.mailing_subscribers enable row level security;
revoke all on public.mailing_subscribers from anon, authenticated;
grant insert on public.mailing_subscribers to anon;
drop policy if exists "sirf subscribe insert" on public.mailing_subscribers;
create policy "sirf subscribe insert" on public.mailing_subscribers
  for insert to anon with check (true);
-- Koi select/update/delete policy NAHI: public koi subscriber parh nahi sakta.
```

Is ke baad footer form live subscribe karega. Naam/email sirf Malik ko Supabase
dashboard (Table Editor > mailing_subscribers) mein nazar aayega, kisi dusre
subscriber ya visitor ko show nahi hoga.

## Daily email plan (agla marhala)
- Sender: sunnahwithzaibi@gmail.com
- Rozana: Aaj ki Ayat + Aaj ki Hadees (source ke saath) + nayi video link jab ho.
- Har subscriber ko alag email (BCC / individual send), taake kisi ko dusre ka
  email nazar na aaye. Har email mein unsubscribe ka tareeqa lazmi.
- Automation ke liye email service (masalan Resend/Brevo free tier) ki API key
  aur sunnahwithzaibi@gmail.com ki verification chahiye hogi — key kabhi app
  code/GitHub mein nahi rakhi jayegi, sirf server-side secret mein hogi.
  Jab tak ye setup na ho, daily email automated nahi hai; subscribers mehfooz
  jama hote rahenge.
