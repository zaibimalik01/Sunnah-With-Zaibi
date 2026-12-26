# Sunnah With Zohaib — Mailing List Setup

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

## Daily email service — research aur tayyar automation (2026-12-26)
- Brevo free: 300 email/day, card nahi, lekin account approval + phone verification.
  Gmail sender (@gmail.com) Brevo/Resend dono par sender nahi ban sakta — Brevo apna
  sending address laga deta hai, Resend verified domain mangta hai (100/day, 3000/month).
  Is liye sunnahwithzaibi@gmail.com REPLY-TO hoga, sender Brevo ka verified address,
  ya baad mein apna domain le kar sender us par hoga.
- Automation tayyar: daily-email/send-daily-email.mjs (dry-run test pass).
  Supabase subscribers parh kar har ek ko ALAG email, unsubscribe link, source,
  app/YouTube/WhatsApp links. Secrets sirf environment/Secure Vault se.
- MALIK KE STEPS: 1) brevo.com par sunnahwithzaibi@gmail.com se free signup,
  phone verify. 2) Settings > SMTP & API > API key banao. 3) Key chat mein MAT bhejo —
  Secure Vault capture page par do (Jarvis link dega). 4) Supabase service_role key bhi
  usi secure tareeqe se. Phir Jarvis daily job laga kar test email bhejega.

## Update 2026-12-26
- Brevo API key Secure Vault custom.brevo mein save, test email sunnahwithzaibi@gmail.com par 201 kamyab, sender wahi email chal gaya.
- Daily job sunnah-daily-email rozana subah takreeban 7:14 PKT laga hai.
- BAQI: Supabase service_role key Secure Vault custom.supabase mein deni hai taake subscribers parhe ja sakein. Us ke baghair daily email subscribers ko nahi jayegi.

## Update 2026-12-26 (Supabase connect ke baad)
- Supabase secret key Secure Vault custom.supabase mein connect ho gayi. Subscribers read verify: HTTP 200, 1 subscriber (Urdu).
- Combined sender: daily-email/send_daily_email.py — Supabase se parh kar Brevo se har subscriber ko alag email, keys surrogates se, code mein koi key nahi.
- Test send 2026-12-26: 1 subscriber ko email gayi, Brevo 201 kamyab.
- Daily job sunnah-daily-email rozana subah takreeban 7:14 PKT (Asia/Karachi) enabled hai.
