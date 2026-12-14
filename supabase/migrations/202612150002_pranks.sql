alter table public.cards
  drop constraint cards_design_check,
  add constraint cards_design_check check (design between 0 and 64);