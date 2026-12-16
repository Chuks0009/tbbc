drop policy "Anyone can apply" on public.member_applications;
drop policy "Anyone can subscribe" on public.newsletter_subscribers;
drop policy "Anyone can send a message" on public.contact_messages;
revoke insert on public.member_applications, public.newsletter_subscribers, public.contact_messages from anon;