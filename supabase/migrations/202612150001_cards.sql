create table public.cards (
 token text primary key,
 design int not null check(design between 0 and 59),
 sender text not null, recipient text not null,
 message text not null check(char_length(message) between 1 and 500),
 music boolean not null, cap int check(cap between 1 and 100),
 views int not null default 0,
 creator text not null,
 created_at timestamptz default now() not null,
 expires timestamptz not null check(expires > created_at and expires <= created_at + interval '24 hours')
);
create index on public.cards(creator,created_at);
create index on public.cards(expires);
create table public.opens (
 token text references public.cards on delete cascade,
 receipt text, primary key(token,receipt)
);
alter table public.cards enable row level security;
alter table public.opens enable row level security;
revoke all on public.cards,public.opens from public,anon,authenticated;
grant select,insert,update on public.cards,public.opens to service_role;

create function public.issue_card(t text,d int,s text,r text,m text,b boolean,n int,h int,a text)
returns timestamptz language plpgsql set search_path='' as $$
declare e timestamptz := now()+make_interval(hours=>h);
begin
 perform pg_advisory_xact_lock(hashtext(a));
 if (select count(*) from public.cards where creator=a and created_at>now()-interval '1 hour')>=30 then return null; end if;
 insert into public.cards(token,design,sender,recipient,message,music,cap,creator,expires)
 values(t,d,s,r,m,b,n,a,e);
 return e;
end $$;

create function public.read_card(t text,k text,opening boolean)
returns jsonb language plpgsql set search_path='' as $$
declare c public.cards; seen boolean;
begin
 select * into c from public.cards where token=t for update;
 if not found or c.expires<=clock_timestamp() then return '{"error":"expired"}'; end if;
 select exists(select from public.opens where token=t and receipt=k) into seen;
 if not seen and c.views>=c.cap then return '{"error":"spent"}'; end if;
 if opening and not seen then
   update public.cards set views=views+1 where token=t;
   if c.cap is not null then insert into public.opens values(t,k); end if;
 end if;
 return jsonb_build_object('design',c.design,'music',c.music,'remaining',c.cap-c.views,
 'recipient',c.recipient,'sender',case when opening then c.sender end,'message',case when opening then c.message end);
end $$;
revoke execute on function public.issue_card(text,int,text,text,text,boolean,int,int,text), public.read_card(text,text,boolean) from public,anon,authenticated;
grant execute on function public.issue_card(text,int,text,text,text,boolean,int,int,text), public.read_card(text,text,boolean) to service_role;
create extension if not exists pg_cron;
select cron.schedule('expire-cards','*/10 * * * *','delete from public.cards where expires<=now()');
