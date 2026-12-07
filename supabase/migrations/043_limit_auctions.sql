-- Limit Auction tables, RLS policies, atomic bid RPC, and initial Vidzeme Canopy · III seed

CREATE TABLE IF NOT EXISTS public.auctions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  piece_id text NOT NULL,
  piece_name text NOT NULL,
  piece_subtitle text NOT NULL DEFAULT '',
  piece_image text NOT NULL DEFAULT '',
  piece_dimensions text NOT NULL DEFAULT '',
  piece_serial text NOT NULL DEFAULT '',
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'live', 'ended')),
  show_on_homepage boolean NOT NULL DEFAULT false,
  starts_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz NOT NULL DEFAULT (now() + interval '7 days'),
  starting_bid_cents integer NOT NULL DEFAULT 380000 CHECK (starting_bid_cents > 0),
  reserve_price_cents integer CHECK (reserve_price_cents IS NULL OR reserve_price_cents >= 0),
  min_increment_cents integer NOT NULL DEFAULT 20000 CHECK (min_increment_cents > 0),
  max_bids_per_bidder integer NOT NULL DEFAULT 5 CHECK (max_bids_per_bidder > 0),
  max_total_bids integer CHECK (max_total_bids IS NULL OR max_total_bids > 0),
  anti_snipe_minutes integer NOT NULL DEFAULT 5 CHECK (anti_snipe_minutes >= 0),
  require_account boolean NOT NULL DEFAULT true,
  rules_text text NOT NULL DEFAULT '',
  current_bid_cents integer NOT NULL DEFAULT 0,
  bid_count integer NOT NULL DEFAULT 0,
  winner_user_id uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enforce at most ONE featured homepage auction at a time
CREATE UNIQUE INDEX IF NOT EXISTS idx_auctions_single_homepage
  ON public.auctions (show_on_homepage)
  WHERE show_on_homepage = true;

CREATE TABLE IF NOT EXISTS public.auction_bids (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id uuid NOT NULL REFERENCES public.auctions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bidder_name text NOT NULL,
  bidder_email text NOT NULL,
  collector_code text NOT NULL,
  amount_cents integer NOT NULL CHECK (amount_cents > 0),
  status text NOT NULL DEFAULT 'accepted' CHECK (status IN ('accepted', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_auction_bids_auction_created
  ON public.auction_bids (auction_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_auction_bids_user
  ON public.auction_bids (auction_id, user_id);

-- Row Level Security
ALTER TABLE public.auctions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auction_bids ENABLE ROW LEVEL SECURITY;

-- Public can view scheduled, live, and ended auctions; admins can view and manage all
DROP POLICY IF EXISTS "Public read published auctions" ON public.auctions;
CREATE POLICY "Public read published auctions"
  ON public.auctions FOR SELECT
  USING (status IN ('scheduled', 'live', 'ended'));

DROP POLICY IF EXISTS "Admin full access auctions" ON public.auctions;
CREATE POLICY "Admin full access auctions"
  ON public.auctions FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role::text IN ('owner', 'admin', 'manager')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role::text IN ('owner', 'admin', 'manager')
    )
  );

-- Public can view accepted bids (frontend only reads collector_code, amount_cents, created_at)
DROP POLICY IF EXISTS "Public read accepted bids" ON public.auction_bids;
CREATE POLICY "Public read accepted bids"
  ON public.auction_bids FOR SELECT
  USING (status = 'accepted' OR user_id = auth.uid());

-- Only registered authenticated accounts can place bids
DROP POLICY IF EXISTS "Registered users insert own bids" ON public.auction_bids;
CREATE POLICY "Registered users insert own bids"
  ON public.auction_bids FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND user_id = auth.uid());

DROP POLICY IF EXISTS "Admin manage auction bids" ON public.auction_bids;
CREATE POLICY "Admin manage auction bids"
  ON public.auction_bids FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role::text IN ('owner', 'admin', 'manager')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role::text IN ('owner', 'admin', 'manager')
    )
  );

-- Atomic server-side Limit Auction bid enforcement
CREATE OR REPLACE FUNCTION public.place_auction_bid(
  p_auction_id uuid,
  p_amount_cents integer,
  p_bidder_name text
)
RETURNS public.auction_bids
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_email text;
  v_auction public.auctions%ROWTYPE;
  v_min_required integer;
  v_user_bids integer;
  v_total_bids integer;
  v_collector_code text;
  v_bid public.auction_bids%ROWTYPE;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Registered account required to place a bid';
  END IF;

  SELECT email INTO v_email FROM auth.users WHERE id = v_user_id;

  SELECT * INTO v_auction FROM public.auctions WHERE id = p_auction_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Auction not found';
  END IF;

  IF v_auction.status <> 'live' THEN
    RAISE EXCEPTION 'Auction is not currently live';
  END IF;

  IF now() < v_auction.starts_at THEN
    RAISE EXCEPTION 'Auction has not started yet';
  END IF;

  IF now() >= v_auction.ends_at THEN
    RAISE EXCEPTION 'Auction has ended';
  END IF;

  IF v_auction.current_bid_cents = 0 THEN
    v_min_required := v_auction.starting_bid_cents;
  ELSE
    v_min_required := v_auction.current_bid_cents + v_auction.min_increment_cents;
  END IF;

  IF p_amount_cents < v_min_required THEN
    RAISE EXCEPTION 'Bid must be at least €%', (v_min_required / 100);
  END IF;

  SELECT count(*) INTO v_user_bids
  FROM public.auction_bids
  WHERE auction_id = p_auction_id AND user_id = v_user_id AND status = 'accepted';

  IF v_user_bids >= v_auction.max_bids_per_bidder THEN
    RAISE EXCEPTION 'You have reached the limit of % bids for this auction', v_auction.max_bids_per_bidder;
  END IF;

  IF v_auction.max_total_bids IS NOT NULL THEN
    SELECT count(*) INTO v_total_bids
    FROM public.auction_bids
    WHERE auction_id = p_auction_id AND status = 'accepted';

    IF v_total_bids >= v_auction.max_total_bids THEN
      RAISE EXCEPTION 'Maximum total bids (%) reached for this Limit Auction', v_auction.max_total_bids;
    END IF;
  END IF;

  v_collector_code := 'Collector #' || upper(substr(replace(v_user_id::text, '-', ''), 1, 4));

  INSERT INTO public.auction_bids (
    auction_id, user_id, bidder_name, bidder_email, collector_code, amount_cents, status
  ) VALUES (
    p_auction_id,
    v_user_id,
    COALESCE(NULLIF(trim(p_bidder_name), ''), split_part(COALESCE(v_email, 'Collector'), '@', 1)),
    COALESCE(v_email, ''),
    v_collector_code,
    p_amount_cents,
    'accepted'
  )
  RETURNING * INTO v_bid;

  -- Update current highest bid, count, and apply anti-sniping timer extension if inside final window
  UPDATE public.auctions
  SET
    current_bid_cents = p_amount_cents,
    bid_count = bid_count + 1,
    ends_at = CASE
      WHEN anti_snipe_minutes > 0 AND (ends_at - now()) <= make_interval(mins => anti_snipe_minutes)
        THEN now() + make_interval(mins => anti_snipe_minutes)
      ELSE ends_at
    END,
    updated_at = now()
  WHERE id = p_auction_id;

  RETURN v_bid;
END;
$$;

-- Seed initial featured Limit Auction: Vidzeme Canopy · III
INSERT INTO public.auctions (
  piece_id,
  piece_name,
  piece_subtitle,
  piece_image,
  piece_dimensions,
  piece_serial,
  title,
  description,
  status,
  show_on_homepage,
  starts_at,
  ends_at,
  starting_bid_cents,
  reserve_price_cents,
  min_increment_cents,
  max_bids_per_bidder,
  max_total_bids,
  anti_snipe_minutes,
  require_account,
  rules_text
)
SELECT
  'ceiling-xl',
  'Vidzeme Canopy Hanging Light · III',
  '1-of-1 Flagship Ceiling Chandelier · 3,200-Year Bog Oak & Silver Birch',
  'images/branch-ceiling-xl-edison.jpg',
  '165 × 46 × 38 cm · 18.4 kg',
  'KB-2026-003',
  'Winter 2026 Limit Auction · Lot III',
  'A time-limited private release for our singular 165 cm flagship chandelier, complete with five mouth-blown borosilicate Edison filament bulbs, 160 cm CRI 98+ optical-silicone LED ribbon, blockchain Origin Pass, and leather-belted smoked-oak crate.',
  'live',
  true,
  now(),
  now() + interval '5 days',
  380000,
  450000,
  20000,
  5,
  40,
  5,
  true,
  'Registered collector account required. Maximum 5 bids per collector. Minimum step +€200. Bids placed in the final 5 minutes extend the closing clock by 5 minutes. Final invoice & delivery arranged privately by our Riga atelier.'
WHERE NOT EXISTS (SELECT 1 FROM public.auctions);
