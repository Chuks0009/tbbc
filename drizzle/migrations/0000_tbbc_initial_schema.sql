create type public.app_role as enum ('admin', 'moderator', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create or replace function public.assign_first_admin()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end $$;
revoke execute on function public.assign_first_admin() from public, anon, authenticated;
create trigger on_auth_user_created_assign_first_admin
  after insert on auth.users for each row execute function public.assign_first_admin();

create table public.books (
  id uuid primary key default gen_random_uuid(),
  year integer not null,
  number integer not null,
  title text not null,
  subtitle text,
  author text,
  category text,
  collection_group text,
  month text,
  cover_url text,
  description text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index books_year_number_idx on public.books (year, number);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  starts_at timestamptz,
  image_url text,
  platform text,
  registration_url text,
  status text not null default 'upcoming' check (status in ('upcoming','completed','cancelled')),
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create index events_starts_at_idx on public.events (starts_at);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text,
  quote text not null,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.media_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'video' check (kind in ('video','photo','article')),
  title text not null,
  description text,
  youtube_url text,
  image_url text,
  link_url text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null default '',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.site_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

create table public.member_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  country text not null,
  reason text not null default '',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create unique index member_applications_email_key on public.member_applications (lower(email));
create index member_applications_created_idx on public.member_applications (created_at desc);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  created_at timestamptz not null default now()
);
create unique index newsletter_subscribers_email_key on public.newsletter_subscribers (lower(email));

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);

grant select on public.books, public.events, public.testimonials, public.media_items, public.faqs, public.site_settings to anon;
grant select, insert, update, delete on public.books, public.events, public.testimonials, public.media_items, public.faqs, public.site_settings, public.member_applications, public.newsletter_subscribers, public.contact_messages to authenticated;
grant insert on public.member_applications, public.newsletter_subscribers, public.contact_messages to anon;
grant all on public.books, public.events, public.testimonials, public.media_items, public.faqs, public.site_settings, public.member_applications, public.newsletter_subscribers, public.contact_messages to service_role;

do $$
declare t text;
begin
  foreach t in array array['books','events','testimonials','media_items','faqs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Visitors read published" on public.%I for select to anon using (published)', t);
    execute format('create policy "Signed-in read published, admins read all" on public.%I for select to authenticated using (published or (select public.has_role((select auth.uid()), ''admin'')))', t);
  end loop;
  foreach t in array array['books','events','testimonials','media_items','faqs','site_settings'] loop
    execute format('create policy "Admins insert" on public.%I for insert to authenticated with check ((select public.has_role((select auth.uid()), ''admin'')))', t);
    execute format('create policy "Admins update" on public.%I for update to authenticated using ((select public.has_role((select auth.uid()), ''admin''))) with check ((select public.has_role((select auth.uid()), ''admin'')))', t);
    execute format('create policy "Admins delete" on public.%I for delete to authenticated using ((select public.has_role((select auth.uid()), ''admin'')))', t);
  end loop;
  foreach t in array array['member_applications','newsletter_subscribers','contact_messages'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Admins read" on public.%I for select to authenticated using ((select public.has_role((select auth.uid()), ''admin'')))', t);
    execute format('create policy "Admins update" on public.%I for update to authenticated using ((select public.has_role((select auth.uid()), ''admin''))) with check ((select public.has_role((select auth.uid()), ''admin'')))', t);
    execute format('create policy "Admins delete" on public.%I for delete to authenticated using ((select public.has_role((select auth.uid()), ''admin'')))', t);
  end loop;
end $$;

alter table public.site_settings enable row level security;
create policy "Anyone reads settings" on public.site_settings for select to anon, authenticated using (true);

create policy "Anyone can apply" on public.member_applications for insert to anon, authenticated with check (status = 'pending');
create policy "Anyone can subscribe" on public.newsletter_subscribers for insert to anon, authenticated with check (true);
create policy "Anyone can send a message" on public.contact_messages for insert to anon, authenticated with check (true);

insert into public.books (year, number, title, subtitle, author, category, collection_group) values
(2027, 1, 'The 12 Week Year', 'Get More Done in 12 Weeks than Others Do in 12 Months', 'Brian P. Moran and Michael Lennington', 'Business, Productivity & Goal Setting', 'Category A: Business, Leadership & Productivity'),
(2027, 2, 'Love & Respect', 'The Love She Most Desires; The Respect He Desperately Needs', 'Dr. Emerson Eggerichs', 'Relationships & Personal Development', 'Category A: Business, Leadership & Productivity'),
(2027, 3, 'The Diary of a CEO', 'The 33 Laws of Business and Life', 'Steven Bartlett', 'Business, Entrepreneurship & Leadership', 'Category A: Business, Leadership & Productivity'),
(2027, 4, 'In Charge', 'Finding the Leader Within You', 'Dr. Myles Munroe', 'Leadership & Personal Development', 'Category A: Business, Leadership & Productivity'),
(2027, 5, 'The Light We Carry', 'Overcoming in Uncertain Times', 'Michelle Obama', 'Personal Development, Inspiration & Memoir', 'Category B: Personal Development & Psychology'),
(2027, 6, 'Americanah', null, 'Chimamanda Ngozi Adichie', 'Fiction, Contemporary Literature & Social Issues', 'Category B: Personal Development & Psychology'),
(2027, 7, 'Emotional Intelligence', 'Why It Can Matter More Than IQ', 'Daniel Goleman', 'Psychology & Personal Development', 'Category B: Personal Development & Psychology'),
(2027, 8, 'Battlefield of the Mind', 'Winning the Battle in Your Mind', 'Joyce Meyer', 'Christian Living & Personal Development', 'Category B: Personal Development & Psychology'),
(2027, 9, 'Man''s Search for Meaning', null, 'Viktor E. Frankl', 'Psychology, Philosophy & Memoir', 'Category B: Personal Development & Psychology'),
(2027, 10, 'Ego Is the Enemy', null, 'Ryan Holiday', 'Personal Development, Philosophy & Self-Mastery', 'Category C: Productivity & Self-Mastery'),
(2027, 11, 'Shoe Dog', 'A Memoir by the Creator of Nike', 'Phil Knight', 'Business, Entrepreneurship & Autobiography', 'Category C: Productivity & Self-Mastery'),
(2027, 12, 'Deep Work', 'Rules for Focused Success in a Distracted World', 'Cal Newport', 'Productivity, Career Development & Self-Improvement', 'Category C: Productivity & Self-Mastery'),
(2026, 1, 'Think Like a Billionaire, Become a Billionaire', null, 'Scot Anderson', null, null),
(2026, 2, 'Outwitting the Devil', null, 'Napoleon Hill', null, null),
(2026, 3, 'Plan, Purpose & Pursuit', null, null, null, null),
(2026, 4, 'Dare to Lead', null, 'Brené Brown', null, null),
(2026, 5, 'Waiting and Dating', null, 'Dr. Myles Munroe', null, null),
(2026, 6, 'Finishing Strong', null, null, null, null),
(2026, 7, 'Think and Grow Rich', null, 'Napoleon Hill', null, null),
(2026, 8, 'The Millionaire Next Door', null, 'Thomas J. Stanley and William D. Danko', null, null),
(2026, 9, 'How to Talk to Anyone', null, 'Leil Lowndes', null, null),
(2026, 10, 'Never Eat Alone', null, 'Keith Ferrazzi', null, null),
(2026, 11, 'Talk Like TED', null, 'Carmine Gallo', null, null),
(2026, 12, 'Never Split the Difference', null, 'Chris Voss', null, null);

insert into public.faqs (sort_order, question, answer, published) values
(1, 'What is The Becoming Book Club?', 'The Becoming Book Club (TBBC) is a personal development and growth-focused reading community. We help people become better versions of themselves through intentional reading, meaningful conversations, shared experiences and the practical application of knowledge.', true),
(2, 'Who can become a member?', 'TBBC is for intentional readers and lifelong learners — anyone willing to learn, reflect, share and grow alongside others.', true),
(3, 'Is membership free?', '', false),
(4, 'Do I need to purchase every selected book?', '', false),
(5, 'How often does TBBC meet?', 'We read one book each month — twelve books across the year — and come together for a monthly book review session, alongside other discussions and community events as they are announced.', true),
(6, 'Are discussions conducted online?', 'Yes. TBBC hosts virtual reading discussions, so you can take part from wherever you are. The meeting platform for each session is shared with the event details.', true),
(7, 'Can members join from outside Nigeria?', '', false),
(8, 'How do I participate in monthly discussions?', 'Join the community, read the book of the month and register for the discussion session when it is announced on our Events page. Come ready to share what you learned and to hear from others.', true);

insert into public.site_settings (key, value) values
('announcement', ''),
('about_story', 'The Becoming Book Club began with a simple belief: every book holds the potential to transform a mind, shape a perspective and inspire a better life. What started as a commitment to read with intention has grown into a community of people who learn together, challenge one another and keep becoming.'),
('about_mission', 'To help people become better versions of themselves through intentional reading, meaningful conversations, shared experiences and the practical application of knowledge.'),
('about_vision', 'A community of lifelong learners whose growth is visible in how they think, lead, relate and live.'),
('about_values', E'Intentional Growth\nCuriosity\nMeaningful Conversation\nCommunity\nKnowledge in Action'),
('member_count', '800+'),
('join_link', ''),
('facebook_url', ''),
('instagram_url', ''),
('x_url', ''),
('contact_email', '');